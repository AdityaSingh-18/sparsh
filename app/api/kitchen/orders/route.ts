import {
  NextRequest,
  NextResponse,
} from "next/server";
import type {
  RowDataPacket,
} from "mysql2";

import { pool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const PAGE_SIZE = 20;

const SORT_COLUMNS = {
  latestOrder:
    "o.created_at DESC, o.id DESC",
  oldestOrder:
    "o.created_at ASC, o.id ASC",
} as const;

const ORDER_STATUSES = [
  "requested",
  "approved",
  "rejected",
  "processing",
  "delivering",
  "delivered",
] as const;

type OrderStatus =
  (typeof ORDER_STATUSES)[number];

type StatsRow =
  RowDataPacket & {
    total_orders:
      | number
      | string;
    total_approved:
      | number
      | string;
    total_rejected:
      | number
      | string;
    pending_orders:
      | number
      | string;
  };

type CountRow =
  RowDataPacket & {
    total_items:
      | number
      | string;
  };

type OrderRow =
  RowDataPacket & {
    id: number | string;
    order_number: string;
    status: OrderStatus;
    special_instructions:
      | string
      | null;
    rejection_reason:
      | string
      | null;
    item_count:
      | number
      | string;
    total_quantity:
      | number
      | string;
    item_summary:
      | string
      | null;
    created_at: Date | string;
  };

const getIndiaDate = () => {
  const parts =
    new Intl.DateTimeFormat(
      "en-CA",
      {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      },
    ).formatToParts(new Date());

  const values =
    Object.fromEntries(
      parts.map((part) => [
        part.type,
        part.value,
      ]),
    );

  return `${values.year}-${values.month}-${values.day}`;
};

const isValidDate = (
  value: string,
) => {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(
      value,
    )
  ) {
    return false;
  }

  const [
    year,
    month,
    day,
  ] = value
    .split("-")
    .map(Number);

  const date = new Date(
    Date.UTC(
      year,
      month - 1,
      day,
    ),
  );

  return (
    date.getUTCFullYear() ===
      year &&
    date.getUTCMonth() ===
      month - 1 &&
    date.getUTCDate() ===
      day
  );
};

const isOrderStatus = (
  value: string,
): value is OrderStatus =>
  ORDER_STATUSES.includes(
    value as OrderStatus,
  );

export async function GET(
  request: NextRequest,
) {
  let connection:
    | Awaited<
        ReturnType<
          typeof pool.getConnection
        >
      >
    | undefined;

  try {
    const { searchParams } =
      new URL(request.url);

    const requestedPage =
      Math.max(
        Number.parseInt(
          searchParams.get(
            "page",
          ) || "1",
          10,
        ) || 1,
        1,
      );

    const search = String(
      searchParams.get(
        "search",
      ) || "",
    ).trim();

    const status = String(
      searchParams.get(
        "status",
      ) || "All",
    ).trim();

    const selectedDate =
      String(
        searchParams.get(
          "date",
        ) ||
          getIndiaDate(),
      ).trim();

    const requestedSortBy =
      String(
        searchParams.get(
          "sortBy",
        ) ||
          "latestOrder",
      ).trim();

    const sortBy =
      requestedSortBy in
      SORT_COLUMNS
        ? (requestedSortBy as keyof typeof SORT_COLUMNS)
        : "latestOrder";

    const today =
      getIndiaDate();

    if (
      !isValidDate(
        selectedDate,
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Invalid kitchen order date.",
        },
        { status: 400 },
      );
    }

    if (
      selectedDate > today
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Future dates cannot be selected.",
        },
        { status: 400 },
      );
    }

    const conditions = [
      `o.created_at >= CAST(? AS DATE)`,
      `o.created_at < DATE_ADD(CAST(? AS DATE), INTERVAL 1 DAY)`,
    ];

    const values: Array<
      string | number
    > = [
      selectedDate,
      selectedDate,
    ];

    if (search) {
      const searchValue =
        `%${search}%`;

      conditions.push(`
        (
          o.order_number LIKE ?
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
      );
    }

    if (
      status !== "All" &&
      isOrderStatus(status)
    ) {
      conditions.push(
        "o.status = ?",
      );

      values.push(status);
    }

    const whereSql =
      `WHERE ${conditions.join(
        " AND ",
      )}`;

    connection =
      await pool.getConnection();

    await connection.query(
      "SET time_zone = '+05:30'",
    );

    const [statsRows] =
      await connection.execute<
        StatsRow[]
      >(
        `
          SELECT
            COUNT(*) AS total_orders,

            COALESCE(
              SUM(
                CASE
                  WHEN status IN (
                    'approved',
                    'processing',
                    'delivering',
                    'delivered'
                  )
                  THEN 1
                  ELSE 0
                END
              ),
              0
            ) AS total_approved,

            COALESCE(
              SUM(
                CASE
                  WHEN status = 'rejected'
                  THEN 1
                  ELSE 0
                END
              ),
              0
            ) AS total_rejected,

            COALESCE(
              SUM(
                CASE
                  WHEN status = 'requested'
                  THEN 1
                  ELSE 0
                END
              ),
              0
            ) AS pending_orders

          FROM food_orders
          WHERE
            created_at >=
              CAST(? AS DATE)
            AND created_at <
              DATE_ADD(
                CAST(? AS DATE),
                INTERVAL 1 DAY
              )
        `,
        [
          selectedDate,
          selectedDate,
        ],
      );

    const [countRows] =
      await connection.execute<
        CountRow[]
      >(
        `
          SELECT
            COUNT(*) AS total_items
          FROM food_orders o
          ${whereSql}
        `,
        values,
      );

    const totalItems =
      Number(
        countRows[0]
          ?.total_items || 0,
      );

    const totalPages =
      Math.ceil(
        totalItems /
          PAGE_SIZE,
      );

    const currentPage =
      totalPages === 0
        ? 1
        : Math.min(
            requestedPage,
            totalPages,
          );

    const offset =
      (currentPage - 1) *
      PAGE_SIZE;

    const [rows] =
      await connection.execute<
        OrderRow[]
      >(
        `
          SELECT
            o.id,
            o.order_number,
            o.status,
            o.special_instructions,
            o.rejection_reason,
            o.created_at,

            (
              SELECT COUNT(*)
              FROM food_order_items count_items
              WHERE count_items.order_id = o.id
            ) AS item_count,

            (
              SELECT COALESCE(
                SUM(quantity),
                0
              )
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
                SEPARATOR ' | '
              )
              FROM food_order_items summary_items
              WHERE summary_items.order_id = o.id
            ) AS item_summary

          FROM food_orders o
          ${whereSql}
          ORDER BY
            ${SORT_COLUMNS[sortBy]}
          LIMIT ?
          OFFSET ?
        `,
        [
          ...values,
          PAGE_SIZE,
          offset,
        ],
      );

    const stats =
      statsRows[0];

    return NextResponse.json(
      {
        success: true,
        data: rows.map(
          (row) => ({
            id: Number(
              row.id,
            ),
            orderNumber:
              String(
                row.order_number ||
                  "",
              ),
            status:
              row.status,
            specialInstructions:
              String(
                row.special_instructions ||
                  "",
              ),
            rejectionReason:
              String(
                row.rejection_reason ||
                  "",
              ),
            itemCount:
              Number(
                row.item_count ||
                  0,
              ),
            totalQuantity:
              Number(
                row.total_quantity ||
                  0,
              ),
            itemSummary:
              String(
                row.item_summary ||
                  "",
              ),
            createdAt:
              row.created_at,
          }),
        ),
        stats: {
          totalOrders:
            Number(
              stats?.total_orders ||
                0,
            ),
          totalApproved:
            Number(
              stats?.total_approved ||
                0,
            ),
          totalRejected:
            Number(
              stats?.total_rejected ||
                0,
            ),
          pendingOrders:
            Number(
              stats?.pending_orders ||
                0,
            ),
        },
        pagination: {
          currentPage,
          pageSize:
            PAGE_SIZE,
          totalItems,
          totalPages,
        },
      },
      {
        headers: {
          "Cache-Control":
            "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (
    error: unknown
  ) {
    console.error(
      "GET Kitchen Orders Error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch kitchen orders.",
      },
      { status: 500 },
    );
  } finally {
    connection?.release();
  }
}