import { NextRequest, NextResponse } from "next/server";
import type { PoolConnection, RowDataPacket } from "mysql2/promise";

import { pool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type DashboardStatsRow = RowDataPacket & {
  total_orders: number | string;
  total_approved: number | string;
  total_rejected: number | string;
  pending_orders: number | string;
};

type OrderQueueRow = RowDataPacket & {
  id: number | string;
  order_number: string;
  guest_name: string;
  phone_code: string | null;
  phone_number: string | null;
  status: string;
  grand_total: number | string | null;
  special_instructions: string | null;
  created_at: Date | string;
  item_count: number | string;
  total_quantity: number | string;
  item_summary: string | null;
};

type ChartRow = RowDataPacket & {
  order_date: string;
  total: number | string;
  approved: number | string;
  rejected: number | string;
  pending: number | string;
};

const getIndiaDateKey = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
};

const isValidDateKey = (value: string) => {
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

const createSevenDayChart = (chartRows: ChartRow[], selectedDate: string) => {
  const chartMap = new Map(
    chartRows.map((row) => [
      String(row.order_date),
      {
        total: Number(row.total || 0),
        approved: Number(row.approved || 0),
        rejected: Number(row.rejected || 0),
        pending: Number(row.pending || 0),
      },
    ]),
  );

  const [year, month, day] = selectedDate.split("-").map(Number);

  /*
   * Noon UTC prevents the date from
   * shifting while formatting labels.
   */
  const endDate = new Date(Date.UTC(year, month - 1, day, 12));

  const labelFormatter = new Intl.DateTimeFormat("en-IN", {
    timeZone: "UTC",
    day: "2-digit",
    month: "short",
  });

  return Array.from(
    {
      length: 7,
    },
    (_, index) => {
      const date = new Date(endDate);

      date.setUTCDate(endDate.getUTCDate() - (6 - index));
      const dateKey = date.toISOString().slice(0, 10);

      const values = chartMap.get(dateKey) || {
        total: 0,
        approved: 0,
        rejected: 0,
        pending: 0,
      };

      return {
        date: dateKey,
        label: labelFormatter.format(date),
        ...values,
      };
    },
  );
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const today = getIndiaDateKey();

  const selectedDate = searchParams.get("date") || today;

  if (!isValidDateKey(selectedDate)) {
    return NextResponse.json(
      {
        success: false,
        error: "Invalid dashboard date.",
      },
      {
        status: 400,
      },
    );
  }

  if (selectedDate > today) {
    return NextResponse.json(
      {
        success: false,
        error: "Future dates cannot be selected.",
      },
      {
        status: 400,
      },
    );
  }

  let connection: PoolConnection | undefined;

  try {
    connection = await pool.getConnection();
    await connection.query("SET time_zone = '+05:30'");

    /*
     * These statistics are only for
     * the selected date.
     */
    const [statsRows] = await connection.execute<DashboardStatsRow[]>(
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
      [selectedDate, selectedDate],
    );

    /*
     * Latest active kitchen orders for
     * the selected date only.
     */
    const [latestOrderRows] = await connection.execute<OrderQueueRow[]>(
      `
        SELECT
          o.id,
          o.order_number,
          o.guest_name,
          o.phone_code,
          o.phone_number,
          o.status,
          o.grand_total,
          o.special_instructions,
          o.created_at,

          (
            SELECT
              COUNT(*)
            FROM food_order_items
              count_items
            WHERE
              count_items.order_id =
                o.id
          ) AS item_count,

          (
            SELECT
              COALESCE(
                SUM(
                  quantity
                ),
                0
              )
            FROM food_order_items
              quantity_items
            WHERE
              quantity_items.order_id =
                o.id
          ) AS total_quantity,

          (
            SELECT
              GROUP_CONCAT(
                CONCAT(
                  summary_items.item_name,

                  CASE
                    WHEN
                      summary_items.variant_label
                        IS NOT NULL
                      AND
                      summary_items.variant_label
                        <> ''
                    THEN CONCAT(
                      ' (',
                      summary_items.variant_label,
                      ')'
                    )
                    ELSE ''
                  END,

                  ' x',
                  summary_items.quantity
                )
                ORDER BY
                  summary_items.id ASC
                SEPARATOR ', '
              )

            FROM food_order_items
              summary_items

            WHERE
              summary_items.order_id =
                o.id
          ) AS item_summary

        FROM food_orders o

        WHERE
          o.created_at >=
            CAST(? AS DATE)

          AND o.created_at <
            DATE_ADD(
              CAST(? AS DATE),
              INTERVAL 1 DAY
            )

          AND o.status IN (
            'requested',
            'approved',
            'processing',
            'delivering'
          )

        ORDER BY
          o.created_at DESC,
          o.id DESC

        LIMIT 5
      `,
      [selectedDate, selectedDate],
    );

    /*
     * Seven days ending on the
     * selected dashboard date.
     */
    const [chartRows] = await connection.execute<ChartRow[]>(
      `
        SELECT
          DATE_FORMAT(
            created_at,
            '%Y-%m-%d'
          ) AS order_date,

          COUNT(*) AS total,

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
          ) AS approved,

          COALESCE(
            SUM(
              CASE
                WHEN status = 'rejected'
                THEN 1
                ELSE 0
              END
            ),
            0
          ) AS rejected,

          COALESCE(
            SUM(
              CASE
                WHEN status = 'requested'
                THEN 1
                ELSE 0
              END
            ),
            0
          ) AS pending

        FROM food_orders

        WHERE
          created_at >=
            DATE_SUB(
              CAST(? AS DATE),
              INTERVAL 6 DAY
            )

          AND created_at <
            DATE_ADD(
              CAST(? AS DATE),
              INTERVAL 1 DAY
            )

        GROUP BY
          DATE(created_at)

        ORDER BY
          DATE(created_at) ASC
      `,
      [selectedDate, selectedDate],
    );

    const stats = statsRows[0];

    const latestOrders = latestOrderRows.map((row) => ({
      id: Number(row.id),

      orderNumber: String(row.order_number || ""),
      guestName: String(row.guest_name || ""),

      phone: [row.phone_code, row.phone_number]
        .filter(Boolean)
        .join(" ")
        .trim(),

      status: String(row.status || "requested"),
      grandTotal: Number(row.grand_total || 0),
      itemCount: Number(row.item_count || 0),
      totalQuantity: Number(row.total_quantity || 0),
      itemSummary: String(row.item_summary || ""),
      specialInstructions: String(row.special_instructions || ""),
      createdAt: row.created_at,
    }));

    return NextResponse.json(
      {
        success: true,

        data: {
          selectedDate,

          stats: {
            totalOrders: Number(stats?.total_orders || 0),
            totalApproved: Number(stats?.total_approved || 0),
            totalRejected: Number(stats?.total_rejected || 0),
            pendingOrders: Number(stats?.pending_orders || 0),
          },

          latestOrders,

          chartData: createSevenDayChart(chartRows, selectedDate),
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error: unknown) {
    console.error("GET Kitchen Dashboard Error:", error);

    return NextResponse.json(
      {
        success: false,

        error:
          error instanceof Error
            ? error.message
            : "Failed to load kitchen dashboard.",
      },
      {
        status: 500,
      },
    );
  } finally {
    connection?.release();
  }
}