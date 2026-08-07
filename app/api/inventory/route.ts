import { NextRequest, NextResponse } from "next/server";

import { requirePermissionApi } from "@/lib/auth/requirePermission";
import { pool } from "@/lib/db";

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
  const authorization = await requirePermissionApi("inventory", "view");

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
      requestedToDate && requestedToDate > today ? today : requestedToDate;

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

    const transactionConditions = ["1 = 1"];
    const transactionValues: string[] = [];

    if (fromDate) {
      transactionConditions.push("se.transaction_date >= ?");
      transactionValues.push(fromDate);
    }

    if (toDate) {
      transactionConditions.push("se.transaction_date <= ?");
      transactionValues.push(toDate);
    }

    const transactionSummarySql = `
      SELECT
        se.item_id,
        MAX(se.transaction_date) AS last_transaction_date,

        SUM(
          CASE
            WHEN se.entry_type = 'IN'
            THEN COALESCE(se.quantity, 0)
            ELSE 0
          END
        ) AS total_received_quantity,

        SUM(
          CASE
            WHEN se.entry_type = 'OUT'
            THEN COALESCE(se.quantity, 0)
            ELSE 0
          END
        ) AS total_issued_quantity,

        SUM(
          CASE
            WHEN se.entry_type = 'IN'
            THEN COALESCE(se.discount_amount, 0)
            ELSE 0
          END
        ) AS total_discount_amount,

        SUM(
          CASE
            WHEN se.entry_type = 'IN'
            THEN COALESCE(se.total_amount, 0)
            ELSE 0
          END
        ) AS total_stocked_value

      FROM stock_entries se
      WHERE ${transactionConditions.join(" AND ")}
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
      itemConditions.length > 0 ? `WHERE ${itemConditions.join(" AND ")}` : "";

    const queryValues = [...transactionValues, ...itemValues];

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
              SUM(
                transaction_summary.total_stocked_value
              ),
              0
            ) AS totalValue

          FROM items i
          INNER JOIN (
            ${transactionSummarySql}
          ) transaction_summary
            ON transaction_summary.item_id = i.id

          ${whereSql}
        `,
      queryValues,
    );

    const [countRows]: any = await pool.query(
      `
          SELECT COUNT(i.id) AS totalItems
          FROM items i
          INNER JOIN (
            ${transactionSummarySql}
          ) transaction_summary
            ON transaction_summary.item_id = i.id
          ${whereSql}
        `,
      queryValues,
    );

    const totalItems = Number(countRows[0]?.totalItems || 0);
    const totalPages = Math.ceil(totalItems / PAGE_SIZE);
    const currentPage =
      totalPages > 0 ? Math.min(requestedPage, totalPages) : 1;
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
              transaction_summary.last_transaction_date,
              DATE(i.updated_at),
              DATE(i.created_at)
            ),
            '%Y-%m-%d'
          ) AS last_updated,

          transaction_summary.total_received_quantity,
          transaction_summary.total_issued_quantity,
          transaction_summary.total_discount_amount,
          transaction_summary.total_stocked_value,

          COALESCE(
            (
              SELECT se.unit_price
              FROM stock_entries se
              WHERE se.item_id = i.id
                AND se.entry_type = 'IN'
              ORDER BY
                se.transaction_date DESC,
                se.id DESC
              LIMIT 1
            ),
            0
          ) AS latest_unit_price,

          COALESCE(
            (
              SELECT NULLIF(TRIM(se.supplier_name), '')
              FROM stock_entries se
              WHERE se.item_id = i.id
                AND se.entry_type = 'IN'
              ORDER BY
                se.transaction_date DESC,
                se.id DESC
              LIMIT 1
            ),
            '—'
          ) AS latest_supplier_name,

          COALESCE(
            (
              SELECT se.entry_type
              FROM stock_entries se
              WHERE se.item_id = i.id
              ORDER BY
                se.transaction_date DESC,
                se.id DESC
              LIMIT 1
            ),
            '—'
          ) AS last_transaction_type,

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
          ${transactionSummarySql}
        ) transaction_summary
          ON transaction_summary.item_id = i.id

        ${whereSql}

        ORDER BY
          transaction_summary.last_transaction_date DESC,
          i.updated_at DESC,
          i.id DESC

        LIMIT ? OFFSET ?
      `,
      [...queryValues, PAGE_SIZE, offset],
    );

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
          totalReceivedQuantity: Number(row.total_received_quantity || 0),
          totalIssuedQuantity: Number(row.total_issued_quantity || 0),
          totalDiscountAmount: Number(row.total_discount_amount || 0),
          totalStockedValue: Number(row.total_stocked_value || 0),
          latestUnitPrice: Number(row.latest_unit_price || 0),
          latestSupplierName: row.latest_supplier_name || "—",
          lastTransactionType: row.last_transaction_type || "—",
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
          categories: [...HOTEL_INVENTORY_CATEGORIES],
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