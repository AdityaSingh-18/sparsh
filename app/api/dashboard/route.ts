import { NextResponse } from "next/server";

import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const padNumber = (value: number) => String(value).padStart(2, "0");

const getIndiaDateValue = () => {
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

const getNextMonthStart = (year: number, month: number) => {
  const date = new Date(Date.UTC(year, month, 1));

  return date.toISOString().slice(0, 10);
};

const getMonthLabel = (year: number, month: number) =>
  new Date(year, month - 1, 1).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });

const normalizeDate = (value: unknown) => {
  if (!value) return "";

  if (typeof value === "string") {
    return value.slice(0, 10);
  }

  const date = new Date(value as Date);

  if (Number.isNaN(date.getTime())) return "";

  return date.toISOString().slice(0, 10);
};

const getBookingDetails = (row: any) => {
  switch (row.booking_type) {
    case "Room Booking":
      return row.room_details || row.room_type || "Room booking";
    case "Dining Reservation":
      return row.dining_occasion || "Dining reservation";
    case "Pool Booking":
      return row.pool_slot || "Pool booking";
    case "Wedding & Event Booking":
      return row.venue_hall || row.event_name || "Event booking";
    default:
      return row.booking_type || "Booking";
  }
};

const latestPaymentJoin = `
  LEFT JOIN payments p
    ON p.id = (
      SELECT p2.id
      FROM payments p2
      WHERE p2.booking_id = b.id
      ORDER BY p2.id DESC
      LIMIT 1
    )
`;

export async function GET() {
  try {
    const today = getIndiaDateValue();
    const [year, month] = today.split("-").map(Number);

    const monthStart = `${year}-${padNumber(month)}-01`;
    const nextMonthStart = getNextMonthStart(year, month);
    const monthLabel = getMonthLabel(year, month);

    // The dashboard reports bookings created during the current month.
    // Payment information comes from the separate payments table.
    const [statsRows]: any = await pool.query(
      `
        SELECT
          COUNT(DISTINCT b.id) AS totalBookings,

          COUNT(
            DISTINCT CASE
              WHEN b.booking_type = 'Dining Reservation'
              THEN b.id
            END
          ) AS diningReservations,

          COUNT(
            DISTINCT CASE
              WHEN b.booking_type = 'Wedding & Event Booking'
              THEN b.id
            END
          ) AS eventBookings,

          COALESCE(
            SUM(
              CASE
                WHEN LOWER(COALESCE(p.payment_status, 'pending')) = 'paid'
                THEN
                  CASE
                    WHEN COALESCE(b.grand_total, 0) > 0
                    THEN b.grand_total
                    ELSE COALESCE(b.total_amount, 0)
                  END
                ELSE 0
              END
            ),
            0
          ) AS totalRevenue

        FROM bookings b
        ${latestPaymentJoin}

        WHERE DATE(b.created_at) >= ?
          AND DATE(b.created_at) < ?
          AND LOWER(COALESCE(p.payment_status, 'pending'))
            NOT IN ('cancelled', 'refunded')
      `,
      [monthStart, nextMonthStart],
    );

    // Each room_bookings row represents a selected physical room, so counting
    // distinct room IDs gives the number currently occupied.
    const [occupiedRows]: any = await pool.query(
      `
        SELECT
          COUNT(
            DISTINCT COALESCE(rb.room_id, rb.id)
          ) AS occupiedRooms

        FROM room_bookings rb
        INNER JOIN bookings b
          ON b.id = rb.booking_id
        ${latestPaymentJoin}

        WHERE DATE(rb.check_in_date) <= ?
          AND DATE(rb.check_out_date) > ?
          AND COALESCE(rb.is_checked_out, 0) = 0
          AND LOWER(COALESCE(p.payment_status, 'pending'))
            NOT IN ('cancelled', 'refunded')
      `,
      [today, today],
    );

    const [trendRows]: any = await pool.query(
      `
        SELECT
          DATE(b.created_at) AS bookingDate,
          COUNT(DISTINCT b.id) AS bookings

        FROM bookings b
        ${latestPaymentJoin}

        WHERE DATE(b.created_at) >= ?
          AND DATE(b.created_at) < ?
          AND LOWER(COALESCE(p.payment_status, 'pending'))
            NOT IN ('cancelled', 'refunded')

        GROUP BY DATE(b.created_at)
        ORDER BY bookingDate ASC
      `,
      [monthStart, nextMonthStart],
    );

    const [typeRows]: any = await pool.query(
      `
        SELECT
          COALESCE(
            NULLIF(TRIM(b.booking_type), ''),
            'Other'
          ) AS bookingType,
          COUNT(DISTINCT b.id) AS bookings

        FROM bookings b
        ${latestPaymentJoin}

        WHERE DATE(b.created_at) >= ?
          AND DATE(b.created_at) < ?
          AND LOWER(COALESCE(p.payment_status, 'pending'))
            NOT IN ('cancelled', 'refunded')

        GROUP BY b.booking_type
        ORDER BY bookings DESC, bookingType ASC
      `,
      [monthStart, nextMonthStart],
    );

    // Scalar subqueries keep one row per booking and avoid duplicates caused by
    // bookings that contain more than one room.
    const [recentRows]: any = await pool.query(`
      SELECT
        b.id,
        b.booking_id,
        b.guest_name,
        b.booking_type,
        b.total_amount,
        b.grand_total,
        b.created_at,

        COALESCE(p.payment_status, 'Pending') AS payment_status,

        (
          SELECT GROUP_CONCAT(
            DISTINCT COALESCE(rb.room_name, rb.room_no)
            ORDER BY rb.id
            SEPARATOR ', '
          )
          FROM room_bookings rb
          WHERE rb.booking_id = b.id
        ) AS room_details,

        (
          SELECT rb.room_type
          FROM room_bookings rb
          WHERE rb.booking_id = b.id
          ORDER BY rb.id ASC
          LIMIT 1
        ) AS room_type,

        (
          SELECT eb.event_name
          FROM event_bookings eb
          WHERE eb.booking_id = b.id
          ORDER BY eb.id DESC
          LIMIT 1
        ) AS event_name,

        (
          SELECT eb.venue_hall
          FROM event_bookings eb
          WHERE eb.booking_id = b.id
          ORDER BY eb.id DESC
          LIMIT 1
        ) AS venue_hall,

        (
          SELECT db.occasion
          FROM dining_bookings db
          WHERE db.booking_id = b.id
          ORDER BY db.id DESC
          LIMIT 1
        ) AS dining_occasion,

        (
          SELECT pb.pool_slot
          FROM pool_bookings pb
          WHERE pb.booking_id = b.id
          ORDER BY pb.id DESC
          LIMIT 1
        ) AS pool_slot

      FROM bookings b
      ${latestPaymentJoin}

      ORDER BY b.created_at DESC, b.id DESC
      LIMIT 6
    `);

    const bookingsByDate = new Map<string, number>(
      trendRows.map((row: any) => [
        normalizeDate(row.bookingDate),
        Number(row.bookings || 0),
      ]),
    );

    const bookingTrend: Array<{
      date: string;
      label: string;
      bookings: number;
    }> = [];

    let cursor = monthStart;

    while (cursor < nextMonthStart) {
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
        bookings: bookingsByDate.get(cursor) || 0,
      });

      cursor = addDays(cursor, 1);
    }

    const statsRow = statsRows[0] || {};
    const occupiedRow = occupiedRows[0] || {};

    return NextResponse.json(
      {
        success: true,

        period: {
          monthLabel,
          monthStart,
          nextMonthStart,
          today,
        },

        stats: {
          totalBookings: Number(statsRow.totalBookings || 0),
          occupiedRooms: Number(occupiedRow.occupiedRooms || 0),
          eventBookings: Number(statsRow.eventBookings || 0),
          totalRevenue: Number(statsRow.totalRevenue || 0),
        },

        bookingTrend,

        bookingsByType: typeRows.map((row: any) => ({
          name: row.bookingType,
          value: Number(row.bookings || 0),
        })),

        recentBookings: recentRows.map((row: any) => ({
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