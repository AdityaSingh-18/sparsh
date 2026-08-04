import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

import {
  requirePermissionApi,
} from "@/lib/auth/requirePermission";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    itemId: string;
  }>;
};

const getItemId = async (context: RouteContext) => {
  const { itemId: rawItemId } = await context.params;
  return Number(rawItemId);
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

const INVENTORY_UNITS = [
  "kg",
  "gram",
  "ltr",
  "pack",
  "piece",
  "box",
] as const;

const getToday = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const cleanOptionalText = (value: unknown) => {
  const text = String(value ?? "").trim();
  return text || null;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  const authorization =
    await requirePermissionApi(
      "inventory",
      "view",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const itemId = await getItemId(context);

    if (!Number.isInteger(itemId) || itemId <= 0) {
      return NextResponse.json(
        { success: false, error: "Invalid item ID." },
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
        { success: false, error: "Inventory item not found." },
        { status: 404 },
      );
    }

    const [summaryRows]: any = await pool.query(
      `
        SELECT
          COALESCE(
            SUM(CASE WHEN entry_type = 'IN' THEN quantity ELSE 0 END),
            0
          ) AS total_received,

          COALESCE(
            SUM(CASE WHEN entry_type = 'OUT' THEN quantity ELSE 0 END),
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

    const [latestPurchaseRows]: any = await pool.query(
      `
        SELECT
          se.id,
          DATE_FORMAT(se.transaction_date, '%Y-%m-%d') AS transaction_date,
          se.quantity,
          se.unit_price,
          se.discount_amount,
          se.total_amount,
          se.invoice_no,
          se.created_by,
          se.notes,
          s.id AS supplier_id,
          s.name AS supplier_name,
          s.supplier_code,
          s.contact_person,
          s.phone AS supplier_phone,
          s.email AS supplier_email

        FROM stock_entries se
        LEFT JOIN suppliers s ON s.id = se.supplier_id

        WHERE se.item_id = ?
          AND se.entry_type = 'IN'

        ORDER BY se.transaction_date DESC, se.id DESC
        LIMIT 1
      `,
      [itemId],
    );

    const [transactionRows]: any = await pool.query(
      `
        SELECT
          se.id,
          se.entry_type,
          se.quantity,
          se.unit_price,
          se.discount_amount,
          se.total_amount,
          se.invoice_no,
          DATE_FORMAT(se.transaction_date, '%Y-%m-%d') AS transaction_date,
          se.created_by,
          se.notes,
          se.created_at,
          s.name AS supplier_name

        FROM stock_entries se
        LEFT JOIN suppliers s ON s.id = se.supplier_id

        WHERE se.item_id = ?

        ORDER BY se.transaction_date DESC, se.id DESC
        LIMIT 50
      `,
      [itemId],
    );

    const item = itemRows[0];
    const summary = summaryRows[0] || {};
    const latestPurchase = latestPurchaseRows[0] || null;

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

      latestPurchase: latestPurchase
        ? {
            id: Number(latestPurchase.id),
            transactionDate: latestPurchase.transaction_date,
            quantity: Number(latestPurchase.quantity || 0),
            unitPrice: Number(latestPurchase.unit_price || 0),
            discountAmount: Number(latestPurchase.discount_amount || 0),
            totalAmount: Number(latestPurchase.total_amount || 0),
            invoiceNo: latestPurchase.invoice_no || "—",
            createdBy: latestPurchase.created_by || "—",
            notes: latestPurchase.notes || "",
            supplier: latestPurchase.supplier_id
              ? {
                  id: Number(latestPurchase.supplier_id),
                  name: latestPurchase.supplier_name,
                  supplierCode: latestPurchase.supplier_code,
                  contactPerson: latestPurchase.contact_person,
                  phone: latestPurchase.supplier_phone,
                  email: latestPurchase.supplier_email,
                }
              : null,
          }
        : null,

      transactions: transactionRows.map((row: any) => ({
        id: Number(row.id),
        entryType: row.entry_type,
        quantity: Number(row.quantity || 0),
        unitPrice: Number(row.unit_price || 0),
        discountAmount: Number(row.discount_amount || 0),
        totalAmount:
          row.entry_type === "IN"
            ? Number(row.total_amount || 0)
            : null,
        invoiceNo: row.invoice_no || "—",
        transactionDate: row.transaction_date,
        createdAt: row.created_at,
        createdBy: row.created_by || "—",
        notes: row.notes || "",
        supplierName: row.supplier_name || "—",
      })),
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
  const authorization =
    await requirePermissionApi(
      "inventory",
      "edit",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  let connection;
  try {
    const itemId = await getItemId(context);

    if (!Number.isInteger(itemId) || itemId <= 0) {
      return NextResponse.json(
        { success: false, error: "Invalid item ID." },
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
    const changedBy = cleanOptionalText(data.changedBy);
    const currentStock = Number(data.currentStock);
    const minStockLevel = Number(data.minStockLevel);

    const latestTransactionId = Number(data.latestTransactionId || 0);
    const supplierId = data.supplierId ? Number(data.supplierId) : null;
    const invoiceNo = cleanOptionalText(data.invoiceNo);
    const transactionDate = String(data.transactionDate || "").trim();
    const transactionQuantity = Number(data.quantity);
    const unitPrice = Number(data.unitPrice);
    const discountAmount = Number(data.discount || 0);
    const transactionCreatedBy = cleanOptionalText(data.createdBy);
    const notes = cleanOptionalText(data.notes);
    const today = getToday();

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

    if (
      !INVENTORY_UNITS.includes(
        unit as (typeof INVENTORY_UNITS)[number],
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Please select a valid inventory unit.",
        },
        { status: 400 },
      );
    }

    if (!Number.isFinite(currentStock) || currentStock < 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Current stock must be zero or greater.",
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

    const hasLatestTransaction =
      Number.isInteger(latestTransactionId) && latestTransactionId > 0;

    if (hasLatestTransaction) {
      if (!transactionDate) {
        return NextResponse.json(
          {
            success: false,
            error: "Latest stock-up transaction date is required.",
          },
          { status: 400 },
        );
      }

      if (transactionDate > today) {
        return NextResponse.json(
          {
            success: false,
            error: "Transaction date cannot be in the future.",
          },
          { status: 400 },
        );
      }

      if (
        !Number.isFinite(transactionQuantity) ||
        transactionQuantity <= 0
      ) {
        return NextResponse.json(
          {
            success: false,
            error: "Transaction quantity must be greater than zero.",
          },
          { status: 400 },
        );
      }

      if (!Number.isFinite(unitPrice) || unitPrice < 0) {
        return NextResponse.json(
          {
            success: false,
            error: "Unit price cannot be negative.",
          },
          { status: 400 },
        );
      }

      if (!Number.isFinite(discountAmount) || discountAmount < 0) {
        return NextResponse.json(
          {
            success: false,
            error: "Discount cannot be negative.",
          },
          { status: 400 },
        );
      }

      if (discountAmount > transactionQuantity * unitPrice) {
        return NextResponse.json(
          {
            success: false,
            error: "Discount cannot exceed the transaction gross amount.",
          },
          { status: 400 },
        );
      }
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [currentRows]: any = await connection.execute(
      `
        SELECT id, current_stock
        FROM items
        WHERE id = ?
        LIMIT 1
        FOR UPDATE
      `,
      [itemId],
    );

    if (currentRows.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        { success: false, error: "Inventory item not found." },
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

    if (supplierId !== null) {
      const [supplierRows]: any = await connection.execute(
        `
          SELECT id
          FROM suppliers
          WHERE id = ?
            AND is_active = 1
          LIMIT 1
        `,
        [supplierId],
      );

      if (supplierRows.length === 0) {
        await connection.rollback();

        return NextResponse.json(
          {
            success: false,
            error: "Selected supplier does not exist.",
          },
          { status: 400 },
        );
      }
    }

    const previousStock = Number(currentRows[0].current_stock || 0);
    let transactionQuantityDifference = 0;

    if (hasLatestTransaction) {
      const [transactionRows]: any = await connection.execute(
        `
          SELECT id, quantity
          FROM stock_entries
          WHERE id = ?
            AND item_id = ?
            AND entry_type = 'IN'
          LIMIT 1
          FOR UPDATE
        `,
        [latestTransactionId, itemId],
      );

      if (transactionRows.length === 0) {
        await connection.rollback();

        return NextResponse.json(
          {
            success: false,
            error: "Latest stock-up transaction was not found.",
          },
          { status: 404 },
        );
      }

      const previousTransactionQuantity = Number(
        transactionRows[0].quantity || 0,
      );

      transactionQuantityDifference =
        transactionQuantity - previousTransactionQuantity;

      const totalAmount =
        transactionQuantity * unitPrice - discountAmount;

      await connection.execute(
        `
          UPDATE stock_entries
          SET
            supplier_id = ?,
            quantity = ?,
            unit_price = ?,
            discount_amount = ?,
            total_amount = ?,
            invoice_no = ?,
            transaction_date = ?,
            created_by = ?,
            notes = ?
          WHERE id = ?
            AND item_id = ?
        `,
        [
          supplierId,
          transactionQuantity,
          unitPrice,
          discountAmount,
          totalAmount,
          invoiceNo,
          transactionDate,
          transactionCreatedBy,
          notes,
          latestTransactionId,
          itemId,
        ],
      );
    }

    const stockAfterTransactionEdit =
      previousStock + transactionQuantityDifference;

    if (stockAfterTransactionEdit < -0.000001) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error:
            "The latest transaction quantity cannot be reduced this far because current stock would become negative.",
        },
        { status: 409 },
      );
    }

    const manualStockDifference =
      currentStock - stockAfterTransactionEdit;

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
          current_stock = ?,
          min_stock_level = ?,
          updated_at = NOW()
        WHERE id = ?
      `,
      [
        itemCode,
        name,
        category,
        unit,
        brand,
        barcode,
        currentStock,
        minStockLevel,
        itemId,
      ],
    );

    if (Math.abs(manualStockDifference) > 0.000001) {
      const [priceRows]: any = await connection.execute(
        `
          SELECT unit_price
          FROM stock_entries
          WHERE item_id = ?
            AND entry_type = 'IN'
          ORDER BY transaction_date DESC, id DESC
          LIMIT 1
        `,
        [itemId],
      );

      const latestUnitPrice = Number(priceRows[0]?.unit_price || 0);
      const adjustmentQuantity = Math.abs(manualStockDifference);
      const entryType = manualStockDifference > 0 ? "IN" : "OUT";
      const adjustmentTotal =
        entryType === "IN"
          ? adjustmentQuantity * latestUnitPrice
          : 0;

      await connection.execute(
        `
          INSERT INTO stock_entries
          (
            item_id,
            supplier_id,
            entry_type,
            quantity,
            unit_price,
            discount_amount,
            total_amount,
            invoice_no,
            transaction_date,
            created_by,
            notes
          )
          VALUES (?, NULL, ?, ?, ?, 0, ?, NULL, ?, ?, ?)
        `,
        [
          itemId,
          entryType,
          adjustmentQuantity,
          latestUnitPrice,
          adjustmentTotal,
          today,
          changedBy,
          `Manual stock adjustment from ${stockAfterTransactionEdit} to ${currentStock}.`,
        ],
      );
    }

    await connection.commit();

    const status =
      currentStock <= 0
        ? "Out of Stock"
        : currentStock <= minStockLevel
          ? "Low Stock"
          : "In Stock";

    return NextResponse.json({
      success: true,
      message: "Inventory item and latest stock-up transaction updated.",
      status,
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
    if (connection) {
      connection.release();
    }
  }
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext,
) {
  const authorization =
    await requirePermissionApi(
      "inventory",
      "delete",
    );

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

    const [deleteResult]: any = await connection.execute(
      `
        DELETE FROM items
        WHERE id = ?
      `,
      [itemId],
    );

    if (deleteResult.affectedRows === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: "Inventory item not found.",
        },
        { status: 404 },
      );
    }

    await connection.commit();

    return NextResponse.json({
      success: true,
      message:
        "Inventory item and stock history deleted successfully.",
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
        // Preserve the original database error.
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
    if (connection) {
      connection.release();
    }
  }
}