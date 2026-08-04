import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

import {
  requirePermissionApi,
} from "@/lib/auth/requirePermission";

export const dynamic = "force-dynamic";

const cleanOptionalText = (value: unknown) => {
  const text = String(value ?? "").trim();
  return text || null;
};

const getToday = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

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

export async function POST(request: NextRequest) {
  const authorization =
    await requirePermissionApi(
      "inventory",
      "add",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  let connection;
  try {
    const data = await request.json();

    const itemName = String(data.itemName || "").trim();
    const itemCode = String(data.itemCode || "").trim();
    const category = String(data.category || "").trim();
    const unit = String(data.unit || "").trim();
    const brand = cleanOptionalText(data.brand);
    const barcode = cleanOptionalText(data.barcode);
    const supplierId = data.supplierId ? Number(data.supplierId) : null;
    const invoiceNo = cleanOptionalText(data.invoiceNo);
    const transactionDate = String(data.transactionDate || "").trim();
    const createdBy = cleanOptionalText(data.createdBy);
    const notes = cleanOptionalText(data.notes);

    const quantity = Number(data.quantity);
    const unitPrice = Number(data.unitPrice);
    const discountAmount = Number(data.discount || 0);
    const minStockLevel = Number(data.minStockLevel || 0);
    const today = getToday();

    if (!itemName || !itemCode || !category || !unit) {
      return NextResponse.json(
        {
          success: false,
          message: "Item name, item code, category and unit are required.",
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
          message: "Please select a valid inventory category.",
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
          message: "Please select a valid inventory unit.",
        },
        { status: 400 },
      );
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Quantity must be greater than zero.",
        },
        { status: 400 },
      );
    }

    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Unit price cannot be negative.",
        },
        { status: 400 },
      );
    }

    if (!Number.isFinite(discountAmount) || discountAmount < 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Discount cannot be negative.",
        },
        { status: 400 },
      );
    }

    if (!Number.isFinite(minStockLevel) || minStockLevel < 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Minimum stock cannot be negative.",
        },
        { status: 400 },
      );
    }

    if (!transactionDate) {
      return NextResponse.json(
        {
          success: false,
          message: "Transaction date is required.",
        },
        { status: 400 },
      );
    }

    if (transactionDate > today) {
      return NextResponse.json(
        {
          success: false,
          message: "Transaction date cannot be in the future.",
        },
        { status: 400 },
      );
    }

    const grossAmount = quantity * unitPrice;

    if (discountAmount > grossAmount) {
      return NextResponse.json(
        {
          success: false,
          message: "Discount cannot be greater than the gross amount.",
        },
        { status: 400 },
      );
    }

    const totalAmount = grossAmount - discountAmount;

    connection = await pool.getConnection();
    await connection.beginTransaction();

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
            message: "Selected supplier does not exist.",
          },
          { status: 400 },
        );
      }
    }

    const [itemRows]: any = await connection.execute(
      `
        SELECT id, current_stock
        FROM items
        WHERE item_code = ?
        LIMIT 1
        FOR UPDATE
      `,
      [itemCode],
    );

    let itemId: number;
    const isExistingItem = itemRows.length > 0;

    if (isExistingItem) {
      itemId = Number(itemRows[0].id);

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
              message: "This barcode is already assigned to another item.",
            },
            { status: 409 },
          );
        }
      }

      await connection.execute(
        `
          UPDATE items
          SET
            name = ?,
            category = ?,
            unit = ?,
            brand = ?,
            barcode = ?,
            min_stock_level = ?,
            current_stock = COALESCE(current_stock, 0) + ?,
            updated_at = NOW()
          WHERE id = ?
        `,
        [
          itemName,
          category,
          unit,
          brand,
          barcode,
          minStockLevel,
          quantity,
          itemId,
        ],
      );
    } else {
      if (barcode) {
        const [barcodeRows]: any = await connection.execute(
          `
            SELECT id
            FROM items
            WHERE barcode = ?
            LIMIT 1
          `,
          [barcode],
        );

        if (barcodeRows.length > 0) {
          await connection.rollback();

          return NextResponse.json(
            {
              success: false,
              message: "This barcode is already assigned to another item.",
            },
            { status: 409 },
          );
        }
      }

      const [insertItem]: any = await connection.execute(
        `
          INSERT INTO items
          (
            item_code,
            name,
            category,
            unit,
            brand,
            barcode,
            current_stock,
            min_stock_level,
            created_at,
            updated_at
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
        `,
        [
          itemCode,
          itemName,
          category,
          unit,
          brand,
          barcode,
          quantity,
          minStockLevel,
        ],
      );

      itemId = Number(insertItem.insertId);
    }

    /*
     * Keep each stock-up as its own transaction.
     * The inventory list still returns one row per item because the
     * list API aggregates stock_entries by item_id.
     */
    const [insertEntry]: any = await connection.execute(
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
        VALUES (?, ?, 'IN', ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        itemId,
        supplierId,
        quantity,
        unitPrice,
        discountAmount,
        totalAmount,
        invoiceNo,
        transactionDate,
        createdBy,
        notes,
      ],
    );

    await connection.commit();

    return NextResponse.json(
      {
        success: true,
        message: isExistingItem
          ? "Stock-up transaction added and item stock updated."
          : "Inventory item and first stock-up transaction created.",
        itemId,
        entryId: Number(insertEntry.insertId),
        updatedExistingItem: isExistingItem,
      },
      { status: isExistingItem ? 200 : 201 },
    );
  } catch (error: any) {
    if (connection) {
      try {
        await connection.rollback();
      } catch {
        // Preserve the original database error.
      }
    }

    console.error("POST Add Stock Error:", error);

    const duplicateEntry =
      error?.code === "ER_DUP_ENTRY" ||
      String(error?.message || "").includes("Duplicate entry");

    return NextResponse.json(
      {
        success: false,
        message: duplicateEntry
          ? "Item code or barcode already exists."
          : error.message || "Failed to add stock.",
      },
      { status: duplicateEntry ? 409 : 500 },
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}