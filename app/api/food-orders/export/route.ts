import { NextRequest, NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";

import { pool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const SORT_COLUMNS = {
  latestOrder: "o.created_at DESC, o.id DESC",
  oldestOrder: "o.created_at ASC, o.id ASC",
  highestAmount: "o.grand_total DESC, o.id DESC",
  lowestAmount: "o.grand_total ASC, o.id DESC",
} as const;

const ORDER_STATUSES = [
  "requested",
  "approved",
  "rejected",
  "processing",
  "delivering",
  "delivered",
];

const PAYMENT_STATUSES = ["Pending", "Paid", "Refunded", "Cancelled"];
const isValidDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const search = String(searchParams.get("search") || "").trim();
    const status = String(searchParams.get("status") || "All").trim();

    const paymentStatus = String(
      searchParams.get("paymentStatus") || "All",
    ).trim();

    const fromDate = String(searchParams.get("fromDate") || "").trim();
    const toDate = String(searchParams.get("toDate") || "").trim();

    const requestedSortBy = String(
      searchParams.get("sortBy") || "latestOrder",
    ).trim();

    const sortBy =
      requestedSortBy in SORT_COLUMNS
        ? (requestedSortBy as keyof typeof SORT_COLUMNS)
        : "latestOrder";

    if (
      (fromDate && !isValidDate(fromDate)) ||
      (toDate && !isValidDate(toDate))
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid date range.",
        },
        { status: 400 },
      );
    }

    if (fromDate && toDate && toDate < fromDate) {
      return NextResponse.json(
        {
          success: false,
          error: "End date cannot be before start date.",
        },
        { status: 400 },
      );
    }

    const conditions: string[] = [];
    const values: Array<string | number> = [];

    if (search) {
      const searchValue = `%${search}%`;

      conditions.push(`
        (
          o.order_number LIKE ?
          OR o.guest_name LIKE ?
          OR o.email LIKE ?
          OR o.phone_number LIKE ?
          OR EXISTS (
            SELECT 1
            FROM food_order_items search_items
            WHERE search_items.order_id = o.id
              AND (
                search_items.item_name LIKE ?
                OR search_items.variant_label LIKE ?
              )
          )
        )
      `);

      values.push(
        searchValue,
        searchValue,
        searchValue,
        searchValue,
        searchValue,
        searchValue,
      );
    }

    if (status !== "All" && ORDER_STATUSES.includes(status)) {
      conditions.push("o.status = ?");
      values.push(status);
    }

    if (paymentStatus !== "All" && PAYMENT_STATUSES.includes(paymentStatus)) {
      conditions.push("o.payment_status = ?");

      values.push(paymentStatus);
    }

    if (fromDate) {
      conditions.push("DATE(o.created_at) >= ?");

      values.push(fromDate);
    }

    if (toDate) {
      conditions.push("DATE(o.created_at) <= ?");

      values.push(toDate);
    }

    const whereSql =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const [rows] = await pool.execute<RowDataPacket[]>(
      `
        SELECT
          o.id,
          o.order_number,
          o.guest_name,
          o.email,
          o.phone_code,
          o.phone_number,
          o.address,
          o.status,
          o.payment_method,
          o.payment_status,
          o.transaction_id,
          o.subtotal,
          o.discount,
          o.taxable_amount,
          o.tax_percentage,
          o.cgst_amount,
          o.sgst_amount,
          o.total_tax_amount,
          o.grand_total,
          o.special_instructions,
          o.rejection_reason,
          o.created_at,
          o.approved_at,
          o.processing_at,
          o.delivering_at,
          o.delivered_at,
          (
            SELECT GROUP_CONCAT(
              CONCAT(
                item_name,
                ' - ',
                variant_label,
                ' x',
                quantity,
                ' @ ',
                unit_price
              )
              ORDER BY id ASC
              SEPARATOR ' | '
            )
            FROM food_order_items export_items
            WHERE export_items.order_id = o.id
          ) AS items
        FROM food_orders o
        ${whereSql}
        ORDER BY ${SORT_COLUMNS[sortBy]}
      `,
      values,
    );

    return NextResponse.json(
      {
        success: true,

        data: rows.map((row) => ({
          orderNumber: String(row.order_number),
          guestName: String(row.guest_name),
          email: String(row.email),
          phone: `${row.phone_code || ""} ${row.phone_number || ""}`.trim(),
          address: String(row.address || ""),
          status: String(row.status),
          paymentMethod: String(row.payment_method || ""),
          paymentStatus: String(row.payment_status || ""),
          transactionId: String(row.transaction_id || ""),
          items: String(row.items || ""),
          subtotal: Number(row.subtotal || 0),
          discount: Number(row.discount || 0),
          taxableAmount: Number(row.taxable_amount || 0),
          taxPercentage: Number(row.tax_percentage || 0),
          cgstAmount: Number(row.cgst_amount || 0),
          sgstAmount: Number(row.sgst_amount || 0),
          totalTaxAmount: Number(row.total_tax_amount || 0),
          grandTotal: Number(row.grand_total || 0),
          specialInstructions: String(row.special_instructions || ""),
          rejectionReason: String(row.rejection_reason || ""),
          createdAt: row.created_at,
          approvedAt: row.approved_at,
          processingAt: row.processing_at,
          deliveringAt: row.delivering_at,
          deliveredAt: row.delivered_at,
        })),

        totalItems: rows.length,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error: unknown) {
    console.error("GET Food Orders Export Error:", error);

    return NextResponse.json(
      {
        success: false,

        error:
          error instanceof Error
            ? error.message
            : "Failed to export food orders.",
      },
      { status: 500 },
    );
  }
}