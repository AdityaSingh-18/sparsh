import { NextRequest, NextResponse } from "next/server";

import { requirePermissionApi } from "@/lib/auth/requirePermission";
import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    itemId: string;
  }>;
};

const INVENTORY_CATEGORIES = [
  "Housekeeping & Cleaning",
  "Guest Amenities",
  "Linen & Laundry",
  "Kitchen & Service Supplies",
  "Machines & Appliances",
  "Maintenance & General Supplies",
  "Others",
] as const;

const INVENTORY_UNITS = ["kg", "gram", "ltr", "pack", "piece", "box"] as const;

const getItemId = async (context: RouteContext) => {
  const { itemId: rawItemId } = await context.params;
  return Number(rawItemId);
};

const cleanOptionalText = (value: unknown) => {
  const text = String(value ?? "").trim();
  return text || null;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  const authorization = await requirePermissionApi("inventory", "view");

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const itemId = await getItemId(context);

    if (!Number.isInteger(itemId) || itemId <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid item ID.",
        },
        { status: 400 },
      );
    }

    const [itemRows]: any = await pool.query(
      `
        SELECT
          i.id,
          i.item_code,
          i.name,
          i.category,
          i.unit,
          i.brand,
          i.barcode,
          i.current_stock,
          i.min_stock_level,
          i.created_at,
          i.updated_at,

          CASE
            WHEN COALESCE(i.current_stock, 0) <= 0
              THEN 'Out of Stock'
            WHEN COALESCE(i.current_stock, 0) <=
                 COALESCE(i.min_stock_level, 0)
              THEN 'Low Stock'
            ELSE 'In Stock'
          END AS stock_status,

          COALESCE(
            (
              SELECT se.unit_price
              FROM stock_entries se
              WHERE se.item_id = i.id
                AND se.entry_type = 'IN'
              ORDER BY se.transaction_date DESC, se.id DESC
              LIMIT 1
            ),
            0
          ) AS latest_unit_price

        FROM items i
        WHERE i.id = ?
        LIMIT 1
      `,
      [itemId],
    );

    if (itemRows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Inventory item not found.",
        },
        { status: 404 },
      );
    }

    const [summaryRows]: any = await pool.query(
      `
        SELECT
          COALESCE(
            SUM(
              CASE
                WHEN entry_type = 'IN'
                THEN quantity
                ELSE 0
              END
            ),
            0
          ) AS total_received,

          COALESCE(
            SUM(
              CASE
                WHEN entry_type = 'OUT'
                THEN quantity
                ELSE 0
              END
            ),
            0
          ) AS total_issued,

          COUNT(*) AS transaction_count,

          COALESCE(
            SUM(
              CASE
                WHEN entry_type = 'IN'
                THEN total_amount
                ELSE 0
              END
            ),
            0
          ) AS total_stocked_value

        FROM stock_entries
        WHERE item_id = ?
      `,
      [itemId],
    );

    const transactionSelect = `
      SELECT
        se.id,
        se.entry_type,
        se.quantity,
        se.unit_price,
        se.discount_amount,
        se.total_amount,
        se.invoice_no,
        DATE_FORMAT(
          se.transaction_date,
          '%Y-%m-%d'
        ) AS transaction_date,
        se.created_by,
        se.notes,
        se.created_at,
        se.supplier_name

      FROM stock_entries se

      WHERE se.item_id = ?
    `;

    const [latestTransactionRows]: any = await pool.query(
      `
          ${transactionSelect}
          ORDER BY
            se.transaction_date DESC,
            se.id DESC
          LIMIT 1
        `,
      [itemId],
    );

    const [latestPurchaseRows]: any = await pool.query(
      `
          ${transactionSelect}
            AND se.entry_type = 'IN'
          ORDER BY
            se.transaction_date DESC,
            se.id DESC
          LIMIT 1
        `,
      [itemId],
    );

    const [transactionRows]: any = await pool.query(
      `
          ${transactionSelect}
          ORDER BY
            se.transaction_date DESC,
            se.id DESC
          LIMIT 50
        `,
      [itemId],
    );

    const item = itemRows[0];
    const summary = summaryRows[0] || {};
    const latestTransaction = latestTransactionRows[0] || null;
    const latestPurchase = latestPurchaseRows[0] || null;

    const mapTransaction = (row: any, isLatest: boolean) => ({
      id: Number(row.id),
      entryType: row.entry_type,
      quantity: Number(row.quantity || 0),
      unitPrice: Number(row.unit_price || 0),
      discountAmount: Number(row.discount_amount || 0),
      totalAmount:
        row.entry_type === "IN" ? Number(row.total_amount || 0) : null,
      invoiceNo: row.invoice_no || "—",
      transactionDate: row.transaction_date,
      createdAt: row.created_at,
      createdBy: row.created_by || "—",
      notes: row.notes || "",
      supplierName: row.supplier_name || "—",
      isLatest,
    });

    return NextResponse.json({
      success: true,

      item: {
        id: Number(item.id),
        itemCode: item.item_code,
        name: item.name,
        category: item.category,
        unit: item.unit,
        brand: item.brand || "—",
        barcode: item.barcode || "—",
        currentStock: Number(item.current_stock || 0),
        minStockLevel: Number(item.min_stock_level || 0),
        latestUnitPrice: Number(item.latest_unit_price || 0),
        totalValue: Number(summary.total_stocked_value || 0),
        status: item.stock_status,
        createdAt: item.created_at,
        updatedAt: item.updated_at,
      },

      summary: {
        totalReceived: Number(summary.total_received || 0),
        totalIssued: Number(summary.total_issued || 0),
        transactionCount: Number(summary.transaction_count || 0),
        totalStockedValue: Number(summary.total_stocked_value || 0),
      },

      latestTransaction: latestTransaction
        ? mapTransaction(latestTransaction, true)
        : null,

      latestPurchase: latestPurchase
        ? mapTransaction(
            latestPurchase,
            Number(latestPurchase.id) === Number(latestTransaction?.id),
          )
        : null,

      transactions: transactionRows.map((row: any) =>
        mapTransaction(row, Number(row.id) === Number(latestTransaction?.id)),
      ),
    });
  } catch (error: any) {
    console.error("GET Inventory Item Details Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to fetch item details.",
      },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const authorization = await requirePermissionApi("inventory", "edit");

  if (!authorization.authorized) {
    return authorization.response;
  }

  let connection;

  try {
    const itemId = await getItemId(context);

    if (!Number.isInteger(itemId) || itemId <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid item ID.",
        },
        { status: 400 },
      );
    }

    const data = await request.json();

    const name = String(data.itemName || "").trim();
    const itemCode = String(data.itemCode || "").trim();
    const category = String(data.category || "").trim();
    const unit = String(data.unit || "").trim();
    const brand = cleanOptionalText(data.brand);
    const barcode = cleanOptionalText(data.barcode);
    const minStockLevel = Number(data.minStockLevel);

    if (!name || !itemCode || !category || !unit) {
      return NextResponse.json(
        {
          success: false,
          error: "Item name, item code, category and unit are required.",
        },
        { status: 400 },
      );
    }

    if (
      !INVENTORY_CATEGORIES.includes(
        category as (typeof INVENTORY_CATEGORIES)[number],
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Please select a valid inventory category.",
        },
        { status: 400 },
      );
    }

    if (!INVENTORY_UNITS.includes(unit as (typeof INVENTORY_UNITS)[number])) {
      return NextResponse.json(
        {
          success: false,
          error: "Please select a valid inventory unit.",
        },
        { status: 400 },
      );
    }

    if (!Number.isFinite(minStockLevel) || minStockLevel < 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Minimum stock must be zero or greater.",
        },
        { status: 400 },
      );
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [itemRows]: any = await connection.execute(
      `
          SELECT id, current_stock
          FROM items
          WHERE id = ?
          LIMIT 1
          FOR UPDATE
        `,
      [itemId],
    );

    if (itemRows.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: "Inventory item not found.",
        },
        { status: 404 },
      );
    }

    const [codeRows]: any = await connection.execute(
      `
          SELECT id
          FROM items
          WHERE item_code = ?
            AND id != ?
          LIMIT 1
        `,
      [itemCode, itemId],
    );

    if (codeRows.length > 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: "Another item already uses this item code.",
        },
        { status: 409 },
      );
    }

    if (barcode) {
      const [barcodeRows]: any = await connection.execute(
        `
            SELECT id
            FROM items
            WHERE barcode = ?
              AND id != ?
            LIMIT 1
          `,
        [barcode, itemId],
      );

      if (barcodeRows.length > 0) {
        await connection.rollback();

        return NextResponse.json(
          {
            success: false,
            error: "Another item already uses this barcode.",
          },
          { status: 409 },
        );
      }
    }

    await connection.execute(
      `
        UPDATE items
        SET
          item_code = ?,
          name = ?,
          category = ?,
          unit = ?,
          brand = ?,
          barcode = ?,
          min_stock_level = ?,
          updated_at = NOW()
        WHERE id = ?
      `,
      [itemCode, name, category, unit, brand, barcode, minStockLevel, itemId],
    );

    await connection.commit();

    const currentStock = Number(itemRows[0].current_stock || 0);

    return NextResponse.json({
      success: true,
      message: "Inventory item details updated successfully.",
      currentStock,
      status:
        currentStock <= 0
          ? "Out of Stock"
          : currentStock <= minStockLevel
            ? "Low Stock"
            : "In Stock",
    });
  } catch (error: any) {
    if (connection) {
      try {
        await connection.rollback();
      } catch {
        // Preserve the original error.
      }
    }

    console.error("PUT Inventory Item Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to update inventory item.",
      },
      { status: 500 },
    );
  } finally {
    connection?.release();
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const authorization = await requirePermissionApi("inventory", "delete");

  if (!authorization.authorized) {
    return authorization.response;
  }

  let connection;

  try {
    const itemId = await getItemId(context);

    if (!Number.isInteger(itemId) || itemId <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid item ID.",
        },
        { status: 400 },
      );
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [itemRows]: any = await connection.execute(
      `
          SELECT id, name, item_code
          FROM items
          WHERE id = ?
          LIMIT 1
          FOR UPDATE
        `,
      [itemId],
    );

    if (itemRows.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: "Inventory item not found.",
        },
        { status: 404 },
      );
    }

    await connection.execute(
      `
        DELETE FROM stock_entries
        WHERE item_id = ?
      `,
      [itemId],
    );

    await connection.execute(
      `
        DELETE FROM items
        WHERE id = ?
      `,
      [itemId],
    );

    await connection.commit();

    return NextResponse.json({
      success: true,
      message: "Inventory item and stock history deleted successfully.",
      deletedItem: {
        id: itemId,
        name: itemRows[0].name,
        itemCode: itemRows[0].item_code,
      },
    });
  } catch (error: any) {
    if (connection) {
      try {
        await connection.rollback();
      } catch {
        // Preserve the original error.
      }
    }

    console.error("DELETE Inventory Item Error:", error);

    const isReferenced =
      error?.code === "ER_ROW_IS_REFERENCED_2" ||
      error?.code === "ER_ROW_IS_REFERENCED";

    return NextResponse.json(
      {
        success: false,
        error: isReferenced
          ? "This item is referenced by another inventory record and cannot be deleted."
          : error.message || "Failed to delete inventory item.",
      },
      { status: isReferenced ? 409 : 500 },
    );
  } finally {
    connection?.release();
  }
}