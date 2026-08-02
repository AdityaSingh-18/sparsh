import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";

import { pool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type SchemaColumnRow = RowDataPacket & {
  tableName: string;
  columnName: string;
};

type StatsRow = RowDataPacket & {
  totalBookings?: number | string;
  eventBookings?: number | string;
  totalRevenue?: number | string;
};

type OccupiedRow = RowDataPacket & {
  occupiedRooms?: number | string;
};

type DailyStatsRow = RowDataPacket & {
  trendDate: string | null;
  totalBookings: number | string;
};

type TypeRow = RowDataPacket & {
  bookingType: string | null;
  bookings: number | string;
};

type RecentRow = RowDataPacket & {
  id: number | string;
  booking_id: string | null;
  guest_name: string | null;
  booking_type: string | null;
  total_amount: number | string | null;
  grand_total: number | string | null;
  created_at: string | Date | null;
  payment_status: string | null;
  room_details: string | null;
  room_type: string | null;
  event_name: string | null;
  venue_hall: string | null;
  dining_occasion: string | null;
  pool_slot: string | null;
};

type DashboardStats = {
  totalBookings: number;
  occupiedRooms: number;
  eventBookings: number;
  totalRevenue: number;
};

const getDateValue = () => {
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

const addDays = (dateValue: string, days: number) => {
  const [year, month, day] = dateValue.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));

  return date.toISOString().slice(0, 10);
};

const getMonthStart = (year: number, month: number, offset = 0) =>
  new Date(Date.UTC(year, month - 1 + offset, 1)).toISOString().slice(0, 10);

const getMonthLabel = (dateValue: string) => {
  const [year, month] = dateValue.split("-").map(Number);

  return new Date(year, month - 1, 1).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
};

const normalizeDate = (value: unknown) => {
  if (!value) return "";

  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }

  const stringValue = String(value);
  const directMatch = stringValue.match(/^\d{4}-\d{2}-\d{2}/);

  if (directMatch) {
    return directMatch[0];
  }

  const date = new Date(stringValue);

  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
};

const getBookingDetails = (row: RecentRow) => {
  switch (row.booking_type) {
    case "Room Booking":
      return row.room_details || row.room_type || "Room booking";

    case "Wedding & Event Booking":
      return row.venue_hall || row.event_name || "Event booking";

    case "Dining Reservation":
      return row.dining_occasion || "Dining reservation";

    case "Pool Booking":
      return row.pool_slot || "Pool booking";

    default:
      return row.booking_type || "Booking";
  }
};

const loadSchema = async () => {
  const [rows] = await pool.query<SchemaColumnRow[]>(`
    SELECT
      TABLE_NAME AS tableName,
      COLUMN_NAME AS columnName
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME IN (
        'bookings',
        'payments',
        'room_bookings',
        'event_bookings',
        'dining_bookings',
        'pool_bookings'
      )
  `);

  const schema = new Map<string, Set<string>>();

  rows.forEach((row) => {
    const tableName = String(row.tableName);
    const columnName = String(row.columnName);

    if (!schema.has(tableName)) {
      schema.set(tableName, new Set());
    }

    schema.get(tableName)?.add(columnName);
  });

  return {
    hasTable: (tableName: string) => schema.has(tableName),
    hasColumn: (tableName: string, columnName: string) =>
      schema.get(tableName)?.has(columnName) ?? false,
  };
};

export async function GET() {
  try {
    const today = getDateValue();
    const [year, month] = today.split("-").map(Number);

    const monthStart = getMonthStart(year, month);
    const nextMonthStart = getMonthStart(year, month, 1);
    const monthLabel = getMonthLabel(monthStart);

    // Both dashboard charts use a rolling 30-day window, including today.
    const chartStart = addDays(today, -29);
    const chartEnd = addDays(today, 1);

    const schema = await loadSchema();

    if (!schema.hasTable("bookings")) {
      throw new Error("The bookings table does not exist.");
    }

    const hasBookingPaymentStatus = schema.hasColumn(
      "bookings",
      "payment_status",
    );

    const hasPaymentsTable =
      schema.hasTable("payments") &&
      schema.hasColumn("payments", "id") &&
      schema.hasColumn("payments", "booking_id") &&
      schema.hasColumn("payments", "payment_status");

    const paymentJoin = hasBookingPaymentStatus
      ? ""
      : hasPaymentsTable
        ? `
          LEFT JOIN payments p
            ON p.id = (
              SELECT p2.id
              FROM payments p2
              WHERE p2.booking_id = b.id
              ORDER BY p2.id DESC
              LIMIT 1
            )
        `
        : "";

    const paymentStatusExpression = hasBookingPaymentStatus
      ? "COALESCE(b.payment_status, 'Pending')"
      : hasPaymentsTable
        ? "COALESCE(p.payment_status, 'Pending')"
        : "'Pending'";

    const hasGrandTotal = schema.hasColumn("bookings", "grand_total");
    const hasTotalAmount = schema.hasColumn("bookings", "total_amount");

    const amountExpression =
      hasGrandTotal && hasTotalAmount
        ? `
          CASE
            WHEN COALESCE(b.grand_total, 0) > 0
            THEN b.grand_total
            ELSE COALESCE(b.total_amount, 0)
          END
        `
        : hasGrandTotal
          ? "COALESCE(b.grand_total, 0)"
          : hasTotalAmount
            ? "COALESCE(b.total_amount, 0)"
            : "0";

    const activePaymentCondition = `
      LOWER(${paymentStatusExpression}) NOT IN ('cancelled', 'refunded')
    `;

    const fetchOverallStats = async (): Promise<
      Omit<DashboardStats, "occupiedRooms">
    > => {
      const [rows] = await pool.query<StatsRow[]>(
        `
          SELECT
            COUNT(DISTINCT b.id) AS totalBookings,

            COUNT(
              DISTINCT CASE
                WHEN b.booking_type = 'Wedding & Event Booking'
                THEN b.id
              END
            ) AS eventBookings,

            COALESCE(
              SUM(
                CASE
                  WHEN LOWER(${paymentStatusExpression}) = 'paid'
                  THEN ${amountExpression}
                  ELSE 0
                END
              ),
              0
            ) AS totalRevenue

          FROM bookings b
          ${paymentJoin}
        `,
      );

      const row = rows[0] || {};

      return {
        totalBookings: Number(row.totalBookings || 0),
        eventBookings: Number(row.eventBookings || 0),
        totalRevenue: Number(row.totalRevenue || 0),
      };
    };

    const canCalculateOccupiedRooms =
      schema.hasTable("room_bookings") &&
      schema.hasColumn("room_bookings", "id") &&
      schema.hasColumn("room_bookings", "booking_id") &&
      schema.hasColumn("room_bookings", "check_in_date") &&
      schema.hasColumn("room_bookings", "check_out_date");

    const roomIdentityExpression = schema.hasColumn(
      "room_bookings",
      "room_id",
    )
      ? "COALESCE(rb.room_id, rb.id)"
      : "rb.id";

    const fetchOccupiedRooms = async (dateValue: string) => {
      if (!canCalculateOccupiedRooms) return 0;

      const checkoutCondition = schema.hasColumn(
        "room_bookings",
        "is_checked_out",
      )
        ? "AND COALESCE(rb.is_checked_out, 0) = 0"
        : "";

      const [rows] = await pool.query<OccupiedRow[]>(
        `
          SELECT
            COUNT(DISTINCT ${roomIdentityExpression}) AS occupiedRooms

          FROM room_bookings rb
          INNER JOIN bookings b
            ON b.id = rb.booking_id
          ${paymentJoin}

          WHERE DATE(rb.check_in_date) <= ?
            AND DATE(rb.check_out_date) > ?
            ${checkoutCondition}
            AND ${activePaymentCondition}
        `,
        [dateValue, dateValue],
      );

      return Number(rows[0]?.occupiedRooms || 0);
    };

    const [overallStats, occupiedRooms] = await Promise.all([
      fetchOverallStats(),
      fetchOccupiedRooms(today),
    ]);

    const currentStats: DashboardStats = {
      ...overallStats,
      occupiedRooms,
    };

    const [dailyRows] = await pool.query<DailyStatsRow[]>(
      `
        SELECT
          DATE_FORMAT(b.created_at, '%Y-%m-%d') AS trendDate,
          COUNT(DISTINCT b.id) AS totalBookings

        FROM bookings b

        WHERE b.created_at >= ?
          AND b.created_at < ?

        GROUP BY DATE_FORMAT(b.created_at, '%Y-%m-%d')
        ORDER BY trendDate ASC
      `,
      [chartStart, chartEnd],
    );

    const dailyBookingsMap = new Map<string, number>(
      dailyRows.map((row) => [
        String(row.trendDate || ""),
        Number(row.totalBookings || 0),
      ]),
    );

    const bookingTrend: Array<{
      date: string;
      label: string;
      bookings: number;
    }> = [];

    let cursor = chartStart;

    while (cursor < chartEnd) {
      const day = Number(cursor.slice(8, 10));
      const cursorYear = Number(cursor.slice(0, 4));
      const cursorMonth = Number(cursor.slice(5, 7));

      bookingTrend.push({
        date: cursor,
        label: `${day} ${new Date(
          cursorYear,
          cursorMonth - 1,
          day,
        ).toLocaleDateString("en-GB", {
          month: "short",
        })}`,
        bookings: dailyBookingsMap.get(cursor) || 0,
      });

      cursor = addDays(cursor, 1);
    }

    const [typeRows] = await pool.query<TypeRow[]>(
      `
        SELECT
          COALESCE(
            NULLIF(TRIM(b.booking_type), ''),
            'Other'
          ) AS bookingType,
          COUNT(DISTINCT b.id) AS bookings

        FROM bookings b
        ${paymentJoin}

        WHERE b.created_at >= ?
          AND b.created_at < ?
          AND ${activePaymentCondition}

        GROUP BY b.booking_type
        ORDER BY bookings DESC, bookingType ASC
      `,
      [chartStart, chartEnd],
    );

    const roomNumberExpression = schema.hasColumn(
      "room_bookings",
      "room_name",
    )
      ? schema.hasColumn("room_bookings", "room_no")
        ? "COALESCE(rb.room_name, rb.room_no)"
        : "rb.room_name"
      : schema.hasColumn("room_bookings", "room_no")
        ? "rb.room_no"
        : null;

    const roomDetailsSubquery =
      canCalculateOccupiedRooms && roomNumberExpression
        ? `
          (
            SELECT GROUP_CONCAT(
              DISTINCT ${roomNumberExpression}
              ORDER BY rb.id
              SEPARATOR ', '
            )
            FROM room_bookings rb
            WHERE rb.booking_id = b.id
          )
        `
        : "NULL";

    const roomTypeSubquery =
      schema.hasTable("room_bookings") &&
      schema.hasColumn("room_bookings", "booking_id") &&
      schema.hasColumn("room_bookings", "room_type")
        ? `
          (
            SELECT rb.room_type
            FROM room_bookings rb
            WHERE rb.booking_id = b.id
            ORDER BY rb.id ASC
            LIMIT 1
          )
        `
        : "NULL";

    const eventNameSubquery =
      schema.hasTable("event_bookings") &&
      schema.hasColumn("event_bookings", "booking_id") &&
      schema.hasColumn("event_bookings", "event_name")
        ? `
          (
            SELECT eb.event_name
            FROM event_bookings eb
            WHERE eb.booking_id = b.id
            ORDER BY eb.id DESC
            LIMIT 1
          )
        `
        : "NULL";

    const venueSubquery =
      schema.hasTable("event_bookings") &&
      schema.hasColumn("event_bookings", "booking_id") &&
      schema.hasColumn("event_bookings", "venue_hall")
        ? `
          (
            SELECT eb.venue_hall
            FROM event_bookings eb
            WHERE eb.booking_id = b.id
            ORDER BY eb.id DESC
            LIMIT 1
          )
        `
        : "NULL";

    const diningSubquery =
      schema.hasTable("dining_bookings") &&
      schema.hasColumn("dining_bookings", "booking_id") &&
      schema.hasColumn("dining_bookings", "occasion")
        ? `
          (
            SELECT db.occasion
            FROM dining_bookings db
            WHERE db.booking_id = b.id
            ORDER BY db.id DESC
            LIMIT 1
          )
        `
        : "NULL";

    const poolSubquery =
      schema.hasTable("pool_bookings") &&
      schema.hasColumn("pool_bookings", "booking_id") &&
      schema.hasColumn("pool_bookings", "pool_slot")
        ? `
          (
            SELECT pb.pool_slot
            FROM pool_bookings pb
            WHERE pb.booking_id = b.id
            ORDER BY pb.id DESC
            LIMIT 1
          )
        `
        : "NULL";

    const grandTotalSelect = hasGrandTotal
      ? "b.grand_total"
      : "NULL AS grand_total";

    const totalAmountSelect = hasTotalAmount
      ? "b.total_amount"
      : "NULL AS total_amount";

    const [recentRows] = await pool.query<RecentRow[]>(`
      SELECT
        b.id,
        b.booking_id,
        b.guest_name,
        b.booking_type,
        ${totalAmountSelect},
        ${grandTotalSelect},
        b.created_at,

        ${paymentStatusExpression} AS payment_status,

        ${roomDetailsSubquery} AS room_details,
        ${roomTypeSubquery} AS room_type,
        ${eventNameSubquery} AS event_name,
        ${venueSubquery} AS venue_hall,
        ${diningSubquery} AS dining_occasion,
        ${poolSubquery} AS pool_slot

      FROM bookings b
      ${paymentJoin}

      ORDER BY b.created_at DESC, b.id DESC
      LIMIT 6
    `);

    return NextResponse.json(
      {
        success: true,

        period: {
          monthLabel,
          monthStart,
          nextMonthStart,
          today,
        },

        stats: currentStats,
        bookingTrend,

        bookingsByType: typeRows.map((row) => ({
          name: String(row.bookingType || "Other"),
          value: Number(row.bookings || 0),
        })),

        recentBookings: recentRows.map((row) => ({
          id: Number(row.id),
          bookingId: row.booking_id || `Booking #${row.id}`,
          guestName: row.guest_name || "Unnamed Guest",
          bookingType: row.booking_type || "Booking",
          details: getBookingDetails(row),
          bookingDate: normalizeDate(row.created_at),
          paymentStatus: row.payment_status || "Pending",
          grandTotal: Number(
            Number(row.grand_total || 0) > 0
              ? row.grand_total
              : row.total_amount || 0,
          ),
        })),
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error: unknown) {
    console.error("GET Dashboard Error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to load dashboard data.",
      },
      { status: 500 },
    );
  }
}