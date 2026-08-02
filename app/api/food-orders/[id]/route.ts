import { NextRequest, NextResponse } from "next/server";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

import { pool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

type VariantKey =
  | "full_plate"
  | "half_plate"
  | "large"
  | "medium"
  | "small"
  | "piece";

type OrderItemInput = {
  foodItemId?: unknown;
  variantKey?: unknown;
  quantity?: unknown;
};

type FoodItemRow = RowDataPacket & {
  id: number;
  item_name: string;
  category: string;
  full_plate_price: number | string | null;
  half_plate_price: number | string | null;
  large_price: number | string | null;
  medium_price: number | string | null;
  small_price: number | string | null;
  piece_price: number | string | null;
};

type PaymentStatus = "Pending" | "Paid" | "Refunded" | "Cancelled";

const PAYMENT_STATUSES: PaymentStatus[] = [
  "Pending",
  "Paid",
  "Refunded",
  "Cancelled",
];

const VARIANT_DEFINITIONS: Record<
  VariantKey,
  {
    column: keyof FoodItemRow;
    label: string;
  }
> = {
  full_plate: {
    column: "full_plate_price",
    label: "Full Plate",
  },
  half_plate: {
    column: "half_plate_price",
    label: "Half Plate",
  },
  large: {
    column: "large_price",
    label: "Large",
  },
  medium: {
    column: "medium_price",
    label: "Medium",
  },
  small: {
    column: "small_price",
    label: "Small",
  },
  piece: {
    column: "piece_price",
    label: "Piece",
  },
};

const isVariantKey = (value: unknown): value is VariantKey =>
  typeof value === "string" && value in VARIANT_DEFINITIONS;

const isPaymentStatus = (value: unknown): value is PaymentStatus =>
  PAYMENT_STATUSES.includes(value as PaymentStatus);

const isValidEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const toNullableString = (value: unknown) => {
  const normalized = String(value ?? "").trim();

  return normalized || null;
};

const toMoney = (value: unknown) => {
  const amount = Number(value);

  return Number.isFinite(amount) ? Number(amount.toFixed(2)) : 0;
};

const calculateFinancials = (subtotal: number, discountValue: unknown) => {
  const discount = Math.max(toMoney(discountValue), 0);

  const taxableAmount = Math.max(subtotal - discount, 0);

  const taxPercentage = taxableAmount <= 0 ? 0 : taxableAmount > 5500 ? 12 : 5;

  const totalTaxAmount = toMoney((taxableAmount * taxPercentage) / 100);

  return {
    subtotal: toMoney(subtotal),
    discount: toMoney(discount),
    taxableAmount: toMoney(taxableAmount),
    taxPercentage,
    cgstAmount: toMoney(totalTaxAmount / 2),
    sgstAmount: toMoney(totalTaxAmount / 2),
    totalTaxAmount,
    grandTotal: toMoney(taxableAmount + totalTaxAmount),
  };
};

const getOrderId = async (context: RouteContext) => {
  const { id } = await context.params;
  const orderId = Number(id);

  return Number.isInteger(orderId) && orderId > 0 ? orderId : null;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const orderId = await getOrderId(context);

    if (!orderId) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid food order ID.",
        },
        { status: 400 },
      );
    }

    const [orderRows] = await pool.execute<RowDataPacket[]>(
      `
          SELECT
            o.*,
            requester.name AS requested_by_name,
            approver.name AS approved_by_name,
            rejecter.name AS rejected_by_name,
            processor.name AS processing_by_name,
            deliverer.name AS delivering_by_name,
            completer.name AS delivered_by_name
          FROM food_orders o
          LEFT JOIN users requester
            ON requester.id = o.requested_by
          LEFT JOIN users approver
            ON approver.id = o.approved_by
          LEFT JOIN users rejecter
            ON rejecter.id = o.rejected_by
          LEFT JOIN users processor
            ON processor.id = o.processing_by
          LEFT JOIN users deliverer
            ON deliverer.id = o.delivering_by
          LEFT JOIN users completer
            ON completer.id = o.delivered_by
          WHERE o.id = ?
          LIMIT 1
        `,
      [orderId],
    );

    if (orderRows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Food order not found.",
        },
        { status: 404 },
      );
    }

    const [itemRows] = await pool.execute<RowDataPacket[]>(
      `
          SELECT
            id,
            food_item_id,
            item_name,
            category,
            variant_key,
            variant_label,
            unit_price,
            quantity,
            line_total
          FROM food_order_items
          WHERE order_id = ?
          ORDER BY id ASC
        `,
      [orderId],
    );

    const [historyRows] = await pool.execute<RowDataPacket[]>(
      `
          SELECT
            h.id,
            h.from_status,
            h.to_status,
            h.changed_by,
            h.changed_by_role,
            h.note,
            h.created_at,
            u.name AS changed_by_name
          FROM food_order_status_history h
          LEFT JOIN users u
            ON u.id = h.changed_by
          WHERE h.order_id = ?
          ORDER BY h.created_at ASC, h.id ASC
        `,
      [orderId],
    );

    const row = orderRows[0];

    return NextResponse.json(
      {
        success: true,
        order: {
          id: Number(row.id),
          orderNumber: String(row.order_number),
          guestName: String(row.guest_name),
          email: String(row.email),
          phoneCode: String(row.phone_code || "+91"),
          phoneNumber: String(row.phone_number),
          address: String(row.address || ""),
          specialInstructions: String(row.special_instructions || ""),
          status: String(row.status),
          subtotal: Number(row.subtotal || 0),
          discount: Number(row.discount || 0),
          taxableAmount: Number(row.taxable_amount || 0),
          taxPercentage: Number(row.tax_percentage || 0),
          cgstAmount: Number(row.cgst_amount || 0),
          sgstAmount: Number(row.sgst_amount || 0),
          totalTaxAmount: Number(row.total_tax_amount || 0),
          grandTotal: Number(row.grand_total || 0),
          paymentMethod: String(row.payment_method || ""),
          paymentStatus: String(row.payment_status || "Pending"),
          transactionId: String(row.transaction_id || ""),
          rejectionReason: String(row.rejection_reason || ""),
          requestedAt: row.requested_at,
          approvedAt: row.approved_at,
          rejectedAt: row.rejected_at,
          processingAt: row.processing_at,
          deliveringAt: row.delivering_at,
          deliveredAt: row.delivered_at,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
          requestedByName: String(row.requested_by_name || ""),
          approvedByName: String(row.approved_by_name || ""),
          rejectedByName: String(row.rejected_by_name || ""),
          processingByName: String(row.processing_by_name || ""),
          deliveringByName: String(row.delivering_by_name || ""),
          deliveredByName: String(row.delivered_by_name || ""),
          items: itemRows.map((item) => ({
            id: Number(item.id),
            foodItemId: Number(item.food_item_id),
            itemName: String(item.item_name),
            category: String(item.category),
            variantKey: String(item.variant_key),
            variantLabel: String(item.variant_label),
            unitPrice: Number(item.unit_price || 0),
            quantity: Number(item.quantity || 0),
            lineTotal: Number(item.line_total || 0),
          })),
          history: historyRows.map((history) => ({
            id: Number(history.id),
            fromStatus: String(history.from_status || ""),
            toStatus: String(history.to_status),
            changedBy: Number(history.changed_by || 0),
            changedByName: String(history.changed_by_name || ""),
            changedByRole: String(history.changed_by_role || ""),
            note: String(history.note || ""),
            createdAt: history.created_at,
          })),
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error) {
    console.error("GET Food Order Details Error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to load food order.",
      },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const orderId = await getOrderId(context);

  if (!orderId) {
    return NextResponse.json(
      {
        success: false,
        error: "Invalid food order ID.",
      },
      { status: 400 },
    );
  }

  let connection: Awaited<ReturnType<typeof pool.getConnection>> | undefined;

  try {
    const data = (await request.json()) as Record<string, unknown>;

    const guestName = String(data.guestName || "").trim();

    const email = String(data.email || "")
      .trim()
      .toLowerCase();

    const phoneCode = String(data.phoneCode || "+91").trim();

    const phoneNumber = String(data.phoneNumber || "").trim();

    const address = toNullableString(data.address);

    const specialInstructions = toNullableString(data.specialInstructions);

    const items = Array.isArray(data.items)
      ? (data.items as OrderItemInput[])
      : [];

    const paymentMethod = toNullableString(data.paymentMethod);

    const paymentStatus = isPaymentStatus(data.paymentStatus)
      ? data.paymentStatus
      : "Pending";

    const transactionId = toNullableString(data.transactionId);

    if (!guestName || !email || !phoneNumber) {
      return NextResponse.json(
        {
          success: false,
          error: "Guest name, email and phone number are required.",
        },
        { status: 400 },
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        {
          success: false,
          error: "Enter a valid guest email address.",
        },
        { status: 400 },
      );
    }

    if (items.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Add at least one food item to the order.",
        },
        { status: 400 },
      );
    }

    const normalizedInputs = items.map((item, index) => {
      const foodItemId = Number(item.foodItemId);
      const quantity = Number(item.quantity);
      const variantKey = item.variantKey;

      if (!Number.isInteger(foodItemId) || foodItemId <= 0) {
        throw new Error(`Order item ${index + 1} has an invalid food item.`);
      }

      if (!Number.isInteger(quantity) || quantity <= 0 || quantity > 100) {
        throw new Error(
          `Order item ${index + 1} must have a quantity between 1 and 100.`,
        );
      }

      if (!isVariantKey(variantKey)) {
        throw new Error(
          `Order item ${index + 1} has an invalid price variant.`,
        );
      }

      return {
        foodItemId,
        quantity,
        variantKey,
      };
    });

    const uniqueFoodItemIds = [
      ...new Set(normalizedInputs.map((item) => item.foodItemId)),
    ];

    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [existingRows] = await connection.execute<RowDataPacket[]>(
      `
          SELECT id, status
          FROM food_orders
          WHERE id = ?
          FOR UPDATE
        `,
      [orderId],
    );

    if (existingRows.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: "Food order not found.",
        },
        { status: 404 },
      );
    }

    if (String(existingRows[0].status) !== "requested") {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error:
            "Only requested orders can be edited. The kitchen has already acted on this order.",
        },
        { status: 409 },
      );
    }

    const placeholders = uniqueFoodItemIds.map(() => "?").join(", ");

    const [foodRows] = await connection.execute<FoodItemRow[]>(
      `
          SELECT
            id,
            item_name,
            category,
            full_plate_price,
            half_plate_price,
            large_price,
            medium_price,
            small_price,
            piece_price
          FROM food_items
          WHERE id IN (${placeholders})
          FOR UPDATE
        `,
      uniqueFoodItemIds,
    );

    if (foodRows.length !== uniqueFoodItemIds.length) {
      throw new Error("One or more selected food items no longer exist.");
    }

    const foodItemMap = new Map(foodRows.map((row) => [Number(row.id), row]));

    const normalizedItems = normalizedInputs.map((item) => {
      const foodItem = foodItemMap.get(item.foodItemId);

      if (!foodItem) {
        throw new Error("A selected food item could not be loaded.");
      }

      const definition = VARIANT_DEFINITIONS[item.variantKey];

      const unitPrice = toMoney(foodItem[definition.column]);

      if (unitPrice <= 0) {
        throw new Error(
          `${foodItem.item_name} does not have a ${definition.label} price.`,
        );
      }

      return {
        foodItemId: item.foodItemId,
        itemName: String(foodItem.item_name),
        category: String(foodItem.category),
        variantKey: item.variantKey,
        variantLabel: definition.label,
        unitPrice,
        quantity: item.quantity,
        lineTotal: toMoney(unitPrice * item.quantity),
      };
    });

    const subtotal = toMoney(
      normalizedItems.reduce((total, item) => total + item.lineTotal, 0),
    );

    const financials = calculateFinancials(subtotal, data.discount);

    await connection.execute(
      `
        UPDATE food_orders
        SET
          guest_name = ?,
          email = ?,
          phone_code = ?,
          phone_number = ?,
          address = ?,
          special_instructions = ?,
          subtotal = ?,
          discount = ?,
          taxable_amount = ?,
          tax_percentage = ?,
          cgst_amount = ?,
          sgst_amount = ?,
          total_tax_amount = ?,
          grand_total = ?,
          payment_method = ?,
          payment_status = ?,
          transaction_id = ?
        WHERE id = ?
      `,
      [
        guestName,
        email,
        phoneCode || "+91",
        phoneNumber,
        address,
        specialInstructions,
        financials.subtotal,
        financials.discount,
        financials.taxableAmount,
        financials.taxPercentage,
        financials.cgstAmount,
        financials.sgstAmount,
        financials.totalTaxAmount,
        financials.grandTotal,
        paymentMethod,
        paymentStatus,
        transactionId,
        orderId,
      ],
    );

    await connection.execute(
      `
        DELETE FROM food_order_items
        WHERE order_id = ?
      `,
      [orderId],
    );

    for (const item of normalizedItems) {
      await connection.execute(
        `
          INSERT INTO food_order_items (
            order_id,
            food_item_id,
            item_name,
            category,
            variant_key,
            variant_label,
            unit_price,
            quantity,
            line_total
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          orderId,
          item.foodItemId,
          item.itemName,
          item.category,
          item.variantKey,
          item.variantLabel,
          item.unitPrice,
          item.quantity,
          item.lineTotal,
        ],
      );
    }

    await connection.execute(
      `
        INSERT INTO food_order_status_history (
          order_id,
          from_status,
          to_status,
          changed_by,
          changed_by_role,
          note
        )
        VALUES (?, 'requested', 'requested', NULL, 'system', ?)
      `,
      [orderId, "Requested order details updated."],
    );

    await connection.commit();

    return NextResponse.json({
      success: true,
      message: "Food order updated successfully.",
      financials,
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (err: any) {
        console.log(err);
      }
    }

    console.error("PUT Food Order Error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to update food order.",
      },
      { status: 500 },
    );
  } finally {
    connection?.release();
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const orderId = await getOrderId(context);

    if (!orderId) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid food order ID.",
        },
        { status: 400 },
      );
    }

    const [rows] = await pool.execute<RowDataPacket[]>(
      `
          SELECT status
          FROM food_orders
          WHERE id = ?
          LIMIT 1
        `,
      [orderId],
    );

    if (rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Food order not found.",
        },
        { status: 404 },
      );
    }

    const [result] = await pool.execute<ResultSetHeader>(
      `
          DELETE FROM food_orders
          WHERE id = ?
        `,
      [orderId],
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Food order not found.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Food order deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE Food Order Error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to delete food order.",
      },
      { status: 500 },
    );
  }
}