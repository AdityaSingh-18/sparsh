import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

import {
  requirePermissionApi,
} from "@/lib/auth/requirePermission";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const PAGE_SIZE = 10;

const HOTEL_INVENTORY_CATEGORIES = [
  "Housekeeping & Cleaning",
  "Guest Amenities",
  "Linen & Laundry",
  "Kitchen & Service Supplies",
  "Machines & Appliances",
  "Maintenance & General Supplies",
  "Others",
] as const;

const getToday = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

export async function GET(request: NextRequest) {
  const authorization =
    await requirePermissionApi(
      "inventory",
      "view",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }
  
  try {
    const { searchParams } = new URL(request.url);

    const requestedPage = Math.max(
      Number.parseInt(searchParams.get("page") || "1", 10) || 1,
      1,
    );

    const search = (searchParams.get("search") || "").trim();
    const requestedCategory = searchParams.get("category") || "All";
    const category =
      requestedCategory === "All" ||
      HOTEL_INVENTORY_CATEGORIES.includes(
        requestedCategory as (typeof HOTEL_INVENTORY_CATEGORIES)[number],
      )
        ? requestedCategory
        : "All";
    const status = searchParams.get("status") || "All";
    const fromDate = searchParams.get("fromDate") || "";
    const requestedToDate = searchParams.get("toDate") || "";
    const today = getToday();
    const toDate =
      requestedToDate && requestedToDate > today
        ? today
        : requestedToDate;

    if (fromDate && fromDate > today) {
      return NextResponse.json(
        {
          success: false,
          error: "From date cannot be in the future.",
        },
        { status: 400 },
      );
    }

    if (fromDate && toDate && fromDate > toDate) {
      return NextResponse.json(
        {
          success: false,
          error: "From date cannot be after to date.",
        },
        { status: 400 },
      );
    }

    const stockConditions = ["se.entry_type = 'IN'"];
    const stockValues: string[] = [];

    if (fromDate) {
      stockConditions.push("se.transaction_date >= ?");
      stockValues.push(fromDate);
    }

    if (toDate) {
      stockConditions.push("se.transaction_date <= ?");
      stockValues.push(toDate);
    }

    const stockSummarySql = `
      SELECT
        se.item_id,
        MAX(se.transaction_date) AS last_transaction_date,
        SUM(COALESCE(se.quantity, 0)) AS total_received_quantity,
        SUM(COALESCE(se.discount_amount, 0)) AS total_discount_amount,
        SUM(COALESCE(se.total_amount, 0)) AS total_stocked_value
      FROM stock_entries se
      WHERE ${stockConditions.join(" AND ")}
      GROUP BY se.item_id
    `;

    const itemConditions: string[] = [];
    const itemValues: Array<string | number> = [];

    if (search) {
      const searchValue = `%${search}%`;

      itemConditions.push(`
        (
          i.name LIKE ?
          OR i.item_code LIKE ?
          OR i.category LIKE ?
          OR COALESCE(i.brand, '') LIKE ?
          OR COALESCE(i.barcode, '') LIKE ?
        )
      `);

      itemValues.push(
        searchValue,
        searchValue,
        searchValue,
        searchValue,
        searchValue,
      );
    }

    if (category !== "All") {
      itemConditions.push("i.category = ?");
      itemValues.push(category);
    }

    if (status === "In Stock") {
      itemConditions.push(
        "COALESCE(i.current_stock, 0) > COALESCE(i.min_stock_level, 0)",
      );
    } else if (status === "Low Stock") {
      itemConditions.push(`
        COALESCE(i.current_stock, 0) > 0
        AND COALESCE(i.current_stock, 0) <=
            COALESCE(i.min_stock_level, 0)
      `);
    } else if (status === "Out of Stock") {
      itemConditions.push("COALESCE(i.current_stock, 0) <= 0");
    }

    const whereSql =
      itemConditions.length > 0
        ? `WHERE ${itemConditions.join(" AND ")}`
        : "";

    const queryValues = [...stockValues, ...itemValues];

    const [statsRows]: any = await pool.query(
      `
        SELECT
          COUNT(i.id) AS totalItems,

          COALESCE(
            SUM(
              CASE
                WHEN COALESCE(i.current_stock, 0) >
                     COALESCE(i.min_stock_level, 0)
                THEN 1
                ELSE 0
              END
            ),
            0
          ) AS inStock,

          COALESCE(
            SUM(
              CASE
                WHEN COALESCE(i.current_stock, 0) > 0
                  AND COALESCE(i.current_stock, 0) <=
                      COALESCE(i.min_stock_level, 0)
                THEN 1
                ELSE 0
              END
            ),
            0
          ) AS lowStock,

          COALESCE(
            SUM(
              CASE
                WHEN COALESCE(i.current_stock, 0) <= 0
                THEN 1
                ELSE 0
              END
            ),
            0
          ) AS outOfStock,

          COALESCE(
            SUM(stock_summary.total_stocked_value),
            0
          ) AS totalValue

        FROM items i
        INNER JOIN (
          ${stockSummarySql}
        ) stock_summary
          ON stock_summary.item_id = i.id

        ${whereSql}
      `,
      queryValues,
    );

    const [countRows]: any = await pool.query(
      `
        SELECT COUNT(i.id) AS totalItems
        FROM items i
        INNER JOIN (
          ${stockSummarySql}
        ) stock_summary
          ON stock_summary.item_id = i.id
        ${whereSql}
      `,
      queryValues,
    );

    const totalItems = Number(countRows[0]?.totalItems || 0);
    const totalPages = Math.ceil(totalItems / PAGE_SIZE);
    const currentPage =
      totalPages > 0
        ? Math.min(requestedPage, totalPages)
        : 1;
    const offset = (currentPage - 1) * PAGE_SIZE;

    const [rows]: any = await pool.query(
      `
        SELECT
          i.id AS item_id,
          i.name AS item_name,
          i.item_code,
          i.category,
          i.unit,
          i.brand,
          i.barcode,
          i.current_stock,
          i.min_stock_level,

          DATE_FORMAT(
            COALESCE(
              stock_summary.last_transaction_date,
              DATE(i.updated_at),
              DATE(i.created_at)
            ),
            '%Y-%m-%d'
          ) AS last_updated,

          stock_summary.total_received_quantity,
          stock_summary.total_discount_amount,
          stock_summary.total_stocked_value,

          CASE
            WHEN COALESCE(i.current_stock, 0) <= 0
              THEN 'Out of Stock'
            WHEN COALESCE(i.current_stock, 0) <=
                 COALESCE(i.min_stock_level, 0)
              THEN 'Low Stock'
            ELSE 'In Stock'
          END AS stock_status

        FROM items i
        INNER JOIN (
          ${stockSummarySql}
        ) stock_summary
          ON stock_summary.item_id = i.id

        ${whereSql}

        ORDER BY
          stock_summary.last_transaction_date DESC,
          i.updated_at DESC,
          i.id DESC

        LIMIT ? OFFSET ?
      `,
      [...queryValues, PAGE_SIZE, offset],
    );

    const categories = [...HOTEL_INVENTORY_CATEGORIES];

    const statsRow = statsRows[0] || {};

    return NextResponse.json(
      {
        success: true,

        data: rows.map((row: any) => ({
          itemId: Number(row.item_id),
          itemName: row.item_name,
          itemCode: row.item_code || "—",
          category: row.category || "Uncategorized",
          unit: row.unit || "",
          brand: row.brand || "—",
          barcode: row.barcode || "—",
          currentStock: Number(row.current_stock || 0),
          minStockLevel: Number(row.min_stock_level || 0),
          lastUpdated: row.last_updated,
          totalReceivedQuantity: Number(
            row.total_received_quantity || 0,
          ),
          totalDiscountAmount: Number(
            row.total_discount_amount || 0,
          ),
          totalStockedValue: Number(
            row.total_stocked_value || 0,
          ),
          status: row.stock_status,
        })),

        stats: {
          totalItems: Number(statsRow.totalItems || 0),
          inStock: Number(statsRow.inStock || 0),
          lowStock: Number(statsRow.lowStock || 0),
          outOfStock: Number(statsRow.outOfStock || 0),
          totalValue: Number(statsRow.totalValue || 0),
        },

        pagination: {
          currentPage,
          pageSize: PAGE_SIZE,
          totalItems,
          totalPages,
        },

        filters: {
          categories,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error: any) {
    console.error("GET Inventory Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to fetch inventory.",
      },
      { status: 500 },
    );
  }
}