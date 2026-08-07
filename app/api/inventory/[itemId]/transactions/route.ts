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

type EntryType = "IN" | "OUT";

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

const isValidDateValue = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

export async function POST(request: NextRequest, context: RouteContext) {
  const authorization = await requirePermissionApi("inventory", "edit");

  if (!authorization.authorized) {
    return authorization.response;
  }

  let connection;

  try {
    const { itemId: rawItemId } = await context.params;
    const itemId = Number(rawItemId);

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

    const entryType = String(data.entryType || "").toUpperCase() as EntryType;
    const quantity = Number(data.quantity);
    const transactionDate = String(data.transactionDate || "").trim();
    const createdBy = cleanOptionalText(data.createdBy);
    const notes = cleanOptionalText(data.notes);

    const supplierName = cleanOptionalText(data.supplierName);
    const invoiceNo = cleanOptionalText(data.invoiceNo);
    const unitPrice = Number(data.unitPrice || 0);
    const discountAmount = Number(data.discount || 0);

    if (entryType !== "IN" && entryType !== "OUT") {
      return NextResponse.json(
        {
          success: false,
          error: "Transaction type must be Stock In or Stock Out.",
        },
        { status: 400 },
      );
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Transaction quantity must be greater than zero.",
        },
        { status: 400 },
      );
    }

    if (!isValidDateValue(transactionDate)) {
      return NextResponse.json(
        {
          success: false,
          error: "Transaction date must use YYYY-MM-DD.",
        },
        { status: 400 },
      );
    }

    if (transactionDate > getToday()) {
      return NextResponse.json(
        {
          success: false,
          error: "Transaction date cannot be in the future.",
        },
        { status: 400 },
      );
    }

    if (entryType === "IN") {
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

      if (discountAmount > quantity * unitPrice) {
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

    const currentStock = Number(itemRows[0].current_stock || 0);
    const nextStock =
      entryType === "IN" ? currentStock + quantity : currentStock - quantity;

    if (nextStock < -0.000001) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: "Stock Out quantity cannot exceed the available stock.",
        },
        { status: 409 },
      );
    }

    const normalizedSupplierName = entryType === "IN" ? supplierName : null;
    const normalizedUnitPrice = entryType === "IN" ? unitPrice : 0;
    const normalizedDiscount = entryType === "IN" ? discountAmount : 0;
    const normalizedTotal =
      entryType === "IN" ? quantity * unitPrice - discountAmount : 0;
    const normalizedInvoice = entryType === "IN" ? invoiceNo : null;

    const [insertResult]: any = await connection.execute(
      `
          INSERT INTO stock_entries
          (
            item_id,
            supplier_name,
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
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
      [
        itemId,
        normalizedSupplierName,
        entryType,
        quantity,
        normalizedUnitPrice,
        normalizedDiscount,
        normalizedTotal,
        normalizedInvoice,
        transactionDate,
        createdBy,
        notes,
      ],
    );

    await connection.execute(
      `
        UPDATE items
        SET
          current_stock = ?,
          updated_at = NOW()
        WHERE id = ?
      `,
      [Math.max(nextStock, 0), itemId],
    );

    await connection.commit();

    return NextResponse.json(
      {
        success: true,
        message: `${entryType === "IN" ? "Stock In" : "Stock Out"} transaction added successfully.`,
        transactionId: Number(insertResult.insertId),
        currentStock: Math.max(nextStock, 0),
      },
      { status: 201 },
    );
  } catch (error: any) {
    if (connection) {
      try {
        await connection.rollback();
      } catch {
        // Preserve the original error.
      }
    }

    console.error("POST Inventory Transaction Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to create inventory transaction.",
      },
      { status: 500 },
    );
  } finally {
    connection?.release();
  }
}