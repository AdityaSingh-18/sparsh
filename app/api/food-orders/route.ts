import { NextRequest, NextResponse } from "next/server";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

import { pool } from "@/lib/db";
export const runtime = "nodejs";

import {
  requirePermissionApi,
} from "@/lib/auth/requirePermission";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const PAGE_SIZE = 20;

const ORDER_STATUSES = [
  "requested",
  "approved",
  "rejected",
  "processing",
  "delivering",
  "delivered",
] as const;

type OrderStatus = (typeof ORDER_STATUSES)[number];
const PAYMENT_STATUSES = ["Pending", "Paid", "Refunded", "Cancelled"] as const;
type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

const SORT_COLUMNS = {
  latestOrder: "o.created_at DESC, o.id DESC",
  oldestOrder: "o.created_at ASC, o.id ASC",
  highestAmount: "o.grand_total DESC, o.id DESC",
  lowestAmount: "o.grand_total ASC, o.id DESC",
} as const;

type SortBy = keyof typeof SORT_COLUMNS;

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

type StatsRow = RowDataPacket & {
  totalOrders: number | string;
  requestedOrders: number | string;
  pendingOrders: number | string;
  totalRevenue: number | string;
};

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

const isOrderStatus = (value: unknown): value is OrderStatus =>
  ORDER_STATUSES.includes(value as OrderStatus);

const isPaymentStatus = (value: unknown): value is PaymentStatus =>
  PAYMENT_STATUSES.includes(value as PaymentStatus);

const isValidDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);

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

const createOrderNumber = () => {
  const now = new Date();

  const datePart = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");

  const uniquePart = `${Date.now().toString().slice(-6)}${Math.floor(
    100 + Math.random() * 900,
  )}`;

  return `FO-${datePart}-${uniquePart}`;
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

const buildFilters = (searchParams: URLSearchParams) => {
  const search = String(searchParams.get("search") || "").trim();
  const requestedStatus = String(searchParams.get("status") || "All").trim();

  const requestedPaymentStatus = String(
    searchParams.get("paymentStatus") || "All",
  ).trim();

  const fromDate = String(searchParams.get("fromDate") || "").trim();
  const toDate = String(searchParams.get("toDate") || "").trim();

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

  if (requestedStatus !== "All" && isOrderStatus(requestedStatus)) {
    conditions.push("o.status = ?");
    values.push(requestedStatus);
  }

  if (
    requestedPaymentStatus !== "All" &&
    isPaymentStatus(requestedPaymentStatus)
  ) {
    conditions.push("o.payment_status = ?");
    values.push(requestedPaymentStatus);
  }

  if (fromDate) {
    conditions.push("DATE(o.created_at) >= ?");
    values.push(fromDate);
  }

  if (toDate) {
    conditions.push("DATE(o.created_at) <= ?");
    values.push(toDate);
  }

  return {
    search,
    requestedStatus,
    requestedPaymentStatus,
    fromDate,
    toDate,
    conditions,
    values,
    whereSql: conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
  };
};

export async function GET(request: NextRequest) {
  const authorization =
    await requirePermissionApi(
      "inventory",
      "view",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const { searchParams } = new URL(request.url);

    const requestedPage = Math.max(
      Number.parseInt(searchParams.get("page") || "1", 10) || 1,
      1,
    );

    const requestedSortBy = String(
      searchParams.get("sortBy") || "latestOrder",
    ).trim();

    const sortBy: SortBy =
      requestedSortBy in SORT_COLUMNS
        ? (requestedSortBy as SortBy)
        : "latestOrder";

    const filters = buildFilters(searchParams);

    if (
      (filters.fromDate && !isValidDate(filters.fromDate)) ||
      (filters.toDate && !isValidDate(filters.toDate))
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid date range.",
        },
        { status: 400 },
      );
    }

    if (
      filters.fromDate &&
      filters.toDate &&
      filters.toDate < filters.fromDate
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "End date cannot be before start date.",
        },
        { status: 400 },
      );
    }

    const [statsRows] = await pool.execute<StatsRow[]>(
      `
        SELECT
          COUNT(*) AS totalOrders,
          COALESCE(
            SUM(o.status = 'requested'),
            0
          ) AS requestedOrders,
          COALESCE(
            SUM(
              o.status IN (
                'approved',
                'processing',
                'delivering'
              )
            ),
            0
          ) AS pendingOrders,
          COALESCE(
            SUM(
              CASE
                WHEN o.status = 'delivered'
                  AND o.payment_status = 'Paid'
                THEN o.grand_total
                ELSE 0
              END
            ),
            0
          ) AS totalRevenue
        FROM food_orders o
        ${filters.whereSql}
      `,
      filters.values,
    );

    const stats = statsRows[0];
    const totalItems = Number(stats?.totalOrders || 0);

    const totalPages = Math.ceil(totalItems / PAGE_SIZE);
    const currentPage =
      totalPages > 0 ? Math.min(requestedPage, totalPages) : 1;

    const offset = (currentPage - 1) * PAGE_SIZE;

    const [rows] = await pool.execute<RowDataPacket[]>(
      `
        SELECT
          o.*,
          (
            SELECT COUNT(*)
            FROM food_order_items count_items
            WHERE count_items.order_id = o.id
          ) AS item_count,
          (
            SELECT COALESCE(SUM(quantity), 0)
            FROM food_order_items quantity_items
            WHERE quantity_items.order_id = o.id
          ) AS total_quantity,
          (
            SELECT GROUP_CONCAT(
              CONCAT(
                item_name,
                ' (',
                variant_label,
                ') x',
                quantity
              )
              ORDER BY id ASC
              SEPARATOR ', '
            )
            FROM food_order_items summary_items
            WHERE summary_items.order_id = o.id
          ) AS item_summary
        FROM food_orders o
        ${filters.whereSql}
        ORDER BY ${SORT_COLUMNS[sortBy]}
        LIMIT ${PAGE_SIZE}
        OFFSET ${offset}
      `,
      filters.values,
    );

    return NextResponse.json(
      {
        success: true,
        data: rows.map((row) => ({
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
          itemCount: Number(row.item_count || 0),
          totalQuantity: Number(row.total_quantity || 0),
          itemSummary: String(row.item_summary || ""),
          createdAt: row.created_at,
          updatedAt: row.updated_at,
          requestedAt: row.requested_at,
          approvedAt: row.approved_at,
          rejectedAt: row.rejected_at,
          processingAt: row.processing_at,
          deliveringAt: row.delivering_at,
          deliveredAt: row.delivered_at,
        })),
        stats: {
          totalOrders: Number(stats?.totalOrders || 0),
          requestedOrders: Number(stats?.requestedOrders || 0),
          pendingOrders: Number(stats?.pendingOrders || 0),
          totalRevenue: Number(stats?.totalRevenue || 0),
        },
        pagination: {
          currentPage,
          pageSize: PAGE_SIZE,
          totalItems,
          totalPages,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error) {
    console.error("GET Food Orders Error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch food orders.",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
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
    const orderNumber = createOrderNumber();

    const [orderResult] = await connection.execute<ResultSetHeader>(
      `
        INSERT INTO food_orders (
          order_number,
          guest_name,
          email,
          phone_code,
          phone_number,
          address,
          special_instructions,
          status,
          subtotal,
          discount,
          taxable_amount,
          tax_percentage,
          cgst_amount,
          sgst_amount,
          total_tax_amount,
          grand_total,
          payment_method,
          payment_status,
          transaction_id,
          requested_by,
          requested_at
        )
        VALUES (
          ?, ?, ?, ?, ?, ?, ?,
          'requested',
          ?, ?, ?, ?, ?, ?, ?, ?,
          ?, ?, ?, NULL, NOW()
        )
      `,
      [
        orderNumber,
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
      ],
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
          orderResult.insertId,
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
        VALUES (?, NULL, 'requested', NULL, 'system', ?)
      `,
      [orderResult.insertId, "Order requested."],
    );

    await connection.commit();

    return NextResponse.json(
      {
        success: true,
        message: "Food order requested successfully.",
        orderId: orderResult.insertId,
        orderNumber,
        status: "requested",
        financials,
      },
      { status: 201 },
    );
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (err: any) {
        console.error(err);
      }
    }

    console.error("POST Food Order Error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to request food order.",
      },
      { status: 500 },
    );
  } finally {
    connection?.release();
  }
}