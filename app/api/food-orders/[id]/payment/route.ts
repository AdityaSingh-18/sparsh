import type { RowDataPacket } from "mysql2";
import { NextRequest, NextResponse } from "next/server";

import { requirePermissionApi } from "@/lib/auth/requirePermission";
import { pool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

type PaymentStatus = "Pending" | "Paid" | "Refunded" | "Cancelled";

type PaymentMethod = "UPI" | "Card" | "Cash" | "Bank Transfer" | "Pay Later";

type ExistingPaymentRow = RowDataPacket & {
  id: number;
  subtotal: number | string | null;
  payment_method: string | null;
  payment_status: string | null;
  transaction_id: string | null;
};

const PAYMENT_STATUSES: PaymentStatus[] = [
  "Pending",
  "Paid",
  "Refunded",
  "Cancelled",
];

const PAYMENT_METHODS: PaymentMethod[] = [
  "UPI",
  "Card",
  "Cash",
  "Bank Transfer",
  "Pay Later",
];

const ONLINE_PAYMENT_METHODS = new Set<PaymentMethod>([
  "UPI",
  "Card",
  "Bank Transfer",
]);

const ALLOWED_TRANSITIONS: Record<PaymentStatus, PaymentStatus[]> = {
  Pending: ["Pending", "Paid", "Cancelled"],
  Paid: ["Paid", "Refunded"],
  Cancelled: ["Cancelled", "Pending"],
  Refunded: ["Refunded"],
};

const isPaymentStatus = (value: unknown): value is PaymentStatus =>
  PAYMENT_STATUSES.includes(value as PaymentStatus);

const isPaymentMethod = (value: unknown): value is PaymentMethod =>
  PAYMENT_METHODS.includes(value as PaymentMethod);

const normalizeStoredStatus = (value: unknown): PaymentStatus =>
  isPaymentStatus(value) ? value : "Pending";

const toMoney = (value: unknown) => {
  const amount = Number(value);

  return Number.isFinite(amount) ? Number(amount.toFixed(2)) : 0;
};

const calculateFinancials = (
  subtotalValue: unknown,
  discountValue: unknown,
) => {
  const subtotal = Math.max(toMoney(subtotalValue), 0);

  const discount = Math.max(toMoney(discountValue), 0);

  const taxableAmount = Math.max(subtotal - discount, 0);

  const taxPercentage = taxableAmount <= 0 ? 0 : taxableAmount > 5500 ? 12 : 5;

  const totalTaxAmount = toMoney((taxableAmount * taxPercentage) / 100);

  return {
    discount,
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

export async function PATCH(request: NextRequest, context: RouteContext) {
  const authorization = 
    await requirePermissionApi(
      "food_orders",
      "add"
  );

  if (!authorization.authorized) {
    return authorization.response;
  }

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
    let body: Record<string, unknown>;

    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid JSON request body.",
        },
        { status: 400 },
      );
    }

    const rawDiscount = body.discount;

    const discount = Number(rawDiscount);

    const paymentMethod = String(body.paymentMethod || "").trim();

    const paymentStatus = body.paymentStatus;

    const transactionId = String(body.transactionId || "").trim();

    if (
      rawDiscount === "" ||
      rawDiscount === null ||
      rawDiscount === undefined ||
      !Number.isFinite(discount) ||
      discount < 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Enter a valid approved discount.",
        },
        { status: 400 },
      );
    }

    if (!isPaymentMethod(paymentMethod)) {
      return NextResponse.json(
        {
          success: false,
          error: "Select a valid payment method.",
        },
        { status: 400 },
      );
    }

    if (!isPaymentStatus(paymentStatus)) {
      return NextResponse.json(
        {
          success: false,
          error: "Select a valid payment status.",
        },
        { status: 400 },
      );
    }

    if (paymentMethod === "Pay Later" && paymentStatus !== "Pending") {
      return NextResponse.json(
        {
          success: false,
          error:
            "Pay Later orders must remain Pending until payment is collected.",
        },
        { status: 400 },
      );
    }

    if (paymentStatus === "Paid" && paymentMethod === "Pay Later") {
      return NextResponse.json(
        {
          success: false,
          error:
            "Choose the actual payment method before marking the payment as Paid.",
        },
        { status: 400 },
      );
    }

    if (
      paymentStatus === "Paid" &&
      ONLINE_PAYMENT_METHODS.has(paymentMethod) &&
      !transactionId
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "A transaction or reference number is required for UPI, Card and Bank Transfer payments.",
        },
        { status: 400 },
      );
    }

    connection = await pool.getConnection();

    await connection.beginTransaction();

    const [rows] = await connection.execute<ExistingPaymentRow[]>(
      `
          SELECT
            id,
            subtotal,
            payment_method,
            payment_status,
            transaction_id
          FROM food_orders
          WHERE id = ?
          FOR UPDATE
        `,
      [orderId],
    );

    if (rows.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: "Food order not found.",
        },
        { status: 404 },
      );
    }

    const currentStatus = normalizeStoredStatus(rows[0].payment_status);

    if (!ALLOWED_TRANSITIONS[currentStatus].includes(paymentStatus)) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: `Payment status cannot be changed from ${currentStatus} to ${paymentStatus}.`,
        },
        { status: 409 },
      );
    }

    if (
      paymentStatus === "Refunded" &&
      currentStatus !== "Paid" &&
      currentStatus !== "Refunded"
    ) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: "Only a paid payment can be refunded.",
        },
        { status: 409 },
      );
    }

    if (
      paymentStatus === "Cancelled" &&
      (currentStatus === "Paid" || currentStatus === "Refunded")
    ) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: "A collected payment must be refunded instead of cancelled.",
        },
        { status: 409 },
      );
    }

    const financials = calculateFinancials(rows[0].subtotal, discount);

    const normalizedTransactionId =
      paymentMethod === "Pay Later" ? null : transactionId || null;

    await connection.execute(
      `
        UPDATE food_orders
        SET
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
        financials.discount,
        financials.taxableAmount,
        financials.taxPercentage,
        financials.cgstAmount,
        financials.sgstAmount,
        financials.totalTaxAmount,
        financials.grandTotal,
        paymentMethod,
        paymentStatus,
        normalizedTransactionId,
        orderId,
      ],
    );

    await connection.commit();

    return NextResponse.json({
      success: true,
      message: "Food-order payment updated successfully.",
      payment: {
        ...financials,
        paymentMethod,
        paymentStatus,
        transactionId: normalizedTransactionId || "",
      },
    });
  } catch (error: unknown) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError: unknown) {
        console.error("Payment rollback error:", rollbackError);
      }
    }

    console.error("PATCH Food Order Payment Error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to update the food-order payment.",
      },
      { status: 500 },
    );
  } finally {
    connection?.release();
  }
}
