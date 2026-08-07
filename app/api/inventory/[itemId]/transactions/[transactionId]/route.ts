import { NextRequest, NextResponse } from "next/server";

import { requirePermissionApi } from "@/lib/auth/requirePermission";
import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    itemId: string;
    transactionId: string;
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

const getIds = async (context: RouteContext) => {
  const { itemId: rawItemId, transactionId: rawTransactionId } =
    await context.params;

  return {
    itemId: Number(rawItemId),
    transactionId: Number(rawTransactionId),
  };
};

const validateIds = (itemId: number, transactionId: number) =>
  Number.isInteger(itemId) &&
  itemId > 0 &&
  Number.isInteger(transactionId) &&
  transactionId > 0;

export async function PUT(request: NextRequest, context: RouteContext) {
  const authorization = await requirePermissionApi("inventory", "edit");

  if (!authorization.authorized) {
    return authorization.response;
  }

  let connection;

  try {
    const { itemId, transactionId } = await getIds(context);

    if (!validateIds(itemId, transactionId)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid item or transaction ID.",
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

    const [latestRows]: any = await connection.execute(
      `
          SELECT
            id,
            entry_type,
            quantity
          FROM stock_entries
          WHERE item_id = ?
          ORDER BY
            transaction_date DESC,
            id DESC
          LIMIT 1
          FOR UPDATE
        `,
      [itemId],
    );

    if (latestRows.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: "No inventory transaction exists to correct.",
        },
        { status: 404 },
      );
    }

    const latest = latestRows[0];

    if (Number(latest.id) !== transactionId) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: "Only the latest inventory transaction can be corrected.",
        },
        { status: 409 },
      );
    }

    const currentStock = Number(itemRows[0].current_stock || 0);
    const oldQuantity = Number(latest.quantity || 0);
    const oldEffect = latest.entry_type === "IN" ? oldQuantity : -oldQuantity;
    const stockBeforeLatest = currentStock - oldEffect;
    const newEffect = entryType === "IN" ? quantity : -quantity;
    const nextStock = stockBeforeLatest + newEffect;

    if (nextStock < -0.000001) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error:
            "The corrected Stock Out quantity would make current stock negative.",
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

    await connection.execute(
      `
        UPDATE stock_entries
        SET
          supplier_name = ?,
          entry_type = ?,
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
        transactionId,
        itemId,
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

    return NextResponse.json({
      success: true,
      message: "Latest inventory transaction corrected successfully.",
      currentStock: Math.max(nextStock, 0),
    });
  } catch (error: any) {
    if (connection) {
      try {
        await connection.rollback();
      } catch {
        // Preserve the original error.
      }
    }

    console.error("PUT Inventory Transaction Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to correct inventory transaction.",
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
    const { itemId, transactionId } = await getIds(context);

    if (!validateIds(itemId, transactionId)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid item or transaction ID.",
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

    const [latestRows]: any = await connection.execute(
      `
          SELECT
            id,
            entry_type,
            quantity
          FROM stock_entries
          WHERE item_id = ?
          ORDER BY
            transaction_date DESC,
            id DESC
          LIMIT 1
          FOR UPDATE
        `,
      [itemId],
    );

    if (latestRows.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: "Inventory transaction not found.",
        },
        { status: 404 },
      );
    }

    const latest = latestRows[0];

    if (Number(latest.id) !== transactionId) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: "Only the latest inventory transaction can be deleted.",
        },
        { status: 409 },
      );
    }

    const currentStock = Number(itemRows[0].current_stock || 0);
    const quantity = Number(latest.quantity || 0);
    const nextStock =
      latest.entry_type === "IN"
        ? currentStock - quantity
        : currentStock + quantity;

    if (nextStock < -0.000001) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error:
            "The latest Stock In transaction cannot be deleted because later stock usage has already consumed part of it.",
        },
        { status: 409 },
      );
    }

    await connection.execute(
      `
        DELETE FROM stock_entries
        WHERE id = ?
          AND item_id = ?
      `,
      [transactionId, itemId],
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

    return NextResponse.json({
      success: true,
      message: "Latest transaction deleted and its stock effect reversed.",
      currentStock: Math.max(nextStock, 0),
    });
  } catch (error: any) {
    if (connection) {
      try {
        await connection.rollback();
      } catch {
        // Preserve the original error.
      }
    }

    console.error("DELETE Inventory Transaction Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to delete inventory transaction.",
      },
      { status: 500 },
    );
  } finally {
    connection?.release();
  }
}