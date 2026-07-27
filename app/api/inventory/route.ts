import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const PAGE_SIZE = 20;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const requestedPage = Math.max(
      Number.parseInt(searchParams.get("page") || "1", 10) || 1,
      1,
    );

    const search = (searchParams.get("search") || "").trim();
    const category = searchParams.get("category") || "All";
    const status = searchParams.get("status") || "All";
    const fromDate = searchParams.get("fromDate") || "";
    const requestedToDate = searchParams.get("toDate") || "";
    const today = new Date().toISOString().split("T")[0];
    const toDate =
      requestedToDate && requestedToDate > today ? today : requestedToDate;

    if (fromDate && fromDate > today) {
      return NextResponse.json(
        { success: false, error: "From date cannot be in the future." },
        { status: 400 },
      );
    }

    if (fromDate && toDate && fromDate > toDate) {
      return NextResponse.json(
        { success: false, error: "From date cannot be after to date." },
        { status: 400 },
      );
    }

    const conditions: string[] = ["se.entry_type = 'IN'"];
    const filterValues: Array<string | number> = [];

    if (search) {
      const searchValue = `%${search}%`;

      conditions.push(`
        (
          i.name LIKE ?
          OR i.item_code LIKE ?
          OR i.category LIKE ?
          OR COALESCE(i.brand, '') LIKE ?
          OR COALESCE(se.invoice_no, '') LIKE ?
          OR COALESCE(s.name, '') LIKE ?
        )
      `);

      filterValues.push(
        searchValue,
        searchValue,
        searchValue,
        searchValue,
        searchValue,
        searchValue,
      );
    }

    if (category !== "All") {
      conditions.push("i.category = ?");
      filterValues.push(category);
    }

    if (status === "In Stock") {
      conditions.push(
        "COALESCE(i.current_stock, 0) > COALESCE(i.min_stock_level, 0)",
      );
    } else if (status === "Low Stock") {
      conditions.push(`
        COALESCE(i.current_stock, 0) > 0
        AND COALESCE(i.current_stock, 0) <= COALESCE(i.min_stock_level, 0)
      `);
    } else if (status === "Out of Stock") {
      conditions.push("COALESCE(i.current_stock, 0) <= 0");
    }

    if (fromDate) {
      conditions.push("se.transaction_date >= ?");
      filterValues.push(fromDate);
    }

    if (toDate) {
      conditions.push("se.transaction_date <= ?");
      filterValues.push(toDate);
    }

    const whereSql = `WHERE ${conditions.join(" AND ")}`;

    const [statsRows]: any = await pool.query(`
      SELECT
        COUNT(*) AS totalItems,

        SUM(
          CASE
            WHEN COALESCE(i.current_stock, 0) >
                 COALESCE(i.min_stock_level, 0)
            THEN 1
            ELSE 0
          END
        ) AS inStock,

        SUM(
          CASE
            WHEN COALESCE(i.current_stock, 0) > 0
              AND COALESCE(i.current_stock, 0) <=
                  COALESCE(i.min_stock_level, 0)
            THEN 1
            ELSE 0
          END
        ) AS lowStock,

        SUM(
          CASE
            WHEN COALESCE(i.current_stock, 0) <= 0
            THEN 1
            ELSE 0
          END
        ) AS outOfStock,

        COALESCE(
          SUM(
            COALESCE(i.current_stock, 0) *
            COALESCE(
              (
                SELECT se2.unit_price
                FROM stock_entries se2
                WHERE se2.item_id = i.id
                  AND se2.entry_type = 'IN'
                ORDER BY se2.transaction_date DESC, se2.id DESC
                LIMIT 1
              ),
              0
            )
          ),
          0
        ) AS totalValue
      FROM items i
    `);

    const [countRows]: any = await pool.query(
      `
        SELECT COUNT(*) AS totalItems
        FROM stock_entries se
        INNER JOIN items i ON i.id = se.item_id
        LEFT JOIN suppliers s ON s.id = se.supplier_id
        ${whereSql}
      `,
      filterValues,
    );

    const totalItems = Number(countRows[0]?.totalItems || 0);
    const totalPages = Math.ceil(totalItems / PAGE_SIZE);
    const currentPage =
      totalPages > 0 ? Math.min(requestedPage, totalPages) : 1;
    const offset = (currentPage - 1) * PAGE_SIZE;

    const [rows]: any = await pool.query(
      `
        SELECT
          se.id AS entry_id,
          se.item_id,
          DATE_FORMAT(se.transaction_date, '%Y-%m-%d') AS transaction_date,
          se.entry_type,
          se.quantity,
          se.unit_price,
          se.discount_amount,
          se.total_amount,
          se.invoice_no,
          se.created_by,
          se.notes,

          i.name AS item_name,
          i.category,
          i.unit,
          i.item_code,
          i.brand,
          i.barcode,
          i.current_stock,
          i.min_stock_level,

          s.id AS supplier_id,
          s.name AS supplier_name,

          CASE
            WHEN COALESCE(i.current_stock, 0) <= 0
              THEN 'Out of Stock'
            WHEN COALESCE(i.current_stock, 0) <=
                 COALESCE(i.min_stock_level, 0)
              THEN 'Low Stock'
            ELSE 'In Stock'
          END AS stock_status

        FROM stock_entries se
        INNER JOIN items i ON i.id = se.item_id
        LEFT JOIN suppliers s ON s.id = se.supplier_id

        ${whereSql}

        ORDER BY se.transaction_date DESC, se.id DESC
        LIMIT ? OFFSET ?
      `,
      [...filterValues, PAGE_SIZE, offset],
    );

    const [categoryRows]: any = await pool.query(`
      SELECT DISTINCT category
      FROM items
      WHERE category IS NOT NULL
        AND TRIM(category) != ''
      ORDER BY category ASC
    `);

    const statsRow = statsRows[0] || {};

    return NextResponse.json(
      {
        success: true,
        data: rows.map((row: any) => ({
          entryId: Number(row.entry_id),
          itemId: Number(row.item_id),
          transactionDate: row.transaction_date,
          entryType: row.entry_type,
          itemName: row.item_name,
          category: row.category || "Uncategorized",
          itemCode: row.item_code || "—",
          brand: row.brand || "—",
          barcode: row.barcode || "—",
          quantity: Number(row.quantity || 0),
          unit: row.unit || "",
          unitPrice: Number(row.unit_price || 0),
          discountAmount: Number(row.discount_amount || 0),
          totalAmount: Number(row.total_amount || 0),
          invoiceNo: row.invoice_no || "—",
          supplierId: row.supplier_id ? Number(row.supplier_id) : null,
          supplierName: row.supplier_name || "No supplier",
          createdBy: row.created_by || "—",
          notes: row.notes || "",
          currentStock: Number(row.current_stock || 0),
          minStockLevel: Number(row.min_stock_level || 0),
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
          categories: categoryRows.map((row: any) => row.category),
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