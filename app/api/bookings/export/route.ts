import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

import {
  requirePermissionApi,
} from "@/lib/auth/requirePermission";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const SORT_COLUMNS = {
  latestBooking: "b.created_at",
  latestCheckIn: "b.check_in_date",
  latestCheckOut: "b.check_out_date",
} as const;

type SortBy = keyof typeof SORT_COLUMNS;

const isValidDateValue = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value);

export async function GET(req: Request) {
  const authorization =
    await requirePermissionApi(
      "bookings",
      "view",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }
  
  try {
    const { searchParams } = new URL(req.url);

    const bookingType =
      searchParams.get("bookingType") || "All";

    const paymentStatus =
      searchParams.get("paymentStatus") || "All";

    const search =
      (searchParams.get("search") || "").trim();

    const requestedSortBy =
      (searchParams.get("sortBy") || "latestBooking").trim();

    const sortBy: SortBy =
      requestedSortBy in SORT_COLUMNS
        ? (requestedSortBy as SortBy)
        : "latestBooking";

    const fromDate =
      (searchParams.get("fromDate") || "").trim();

    const toDate =
      (searchParams.get("toDate") || "").trim();

    if (
      (fromDate && !isValidDateValue(fromDate)) ||
      (toDate && !isValidDateValue(toDate))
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

    const sortColumn = SORT_COLUMNS[sortBy];

    const conditions: string[] = [];
    const filterValues: Array<string | number> = [];

    if (bookingType !== "All") {
      conditions.push("b.booking_type = ?");
      filterValues.push(bookingType);
    }

    if (paymentStatus !== "All") {
      conditions.push(`
        LOWER(
          COALESCE(
            NULLIF(TRIM(p.payment_status), ''),
            'pending'
          )
        ) = LOWER(?)
      `);

      filterValues.push(paymentStatus);
    }

    if (fromDate) {
      conditions.push(`DATE(${sortColumn}) >= ?`);
      filterValues.push(fromDate);
    }

    if (toDate) {
      conditions.push(`DATE(${sortColumn}) <= ?`);
      filterValues.push(toDate);
    }

    if (search) {
      const searchValue = `%${search}%`;

      conditions.push(`
        (
          b.guest_name LIKE ?
          OR b.booking_id LIKE ?
          OR b.phone_number LIKE ?
          OR COALESCE(b.bill_number, '') LIKE ?
        )
      `);

      filterValues.push(
        searchValue,
        searchValue,
        searchValue,
        searchValue,
      );
    }

    const whereSql =
      conditions.length > 0
        ? `WHERE ${conditions.join(" AND ")}`
        : "";

    const [rows]: any = await pool.query(
      `
        SELECT
          b.id,
          b.booking_id,
          b.booking_type,
          b.guest_name,
          b.email,
          b.phone_code,
          b.phone_number,
          b.address,
          b.total_amount,
          b.discount,
          b.grand_total,
          b.created_at,
          b.bill_number,
          b.check_in_date,
          b.check_out_date,
          b.cgst_amount,
          b.sgst_amount,
          b.total_tax_amount,

          p.payment_method,
          p.payment_status,
          p.transaction_id,

          rb.id AS room_booking_id,
          rb.room_id,
          rb.check_in_date AS room_check_in_date,
          rb.check_out_date AS room_check_out_date,
          rb.room_type,
          rb.room_no,
          rb.rooms_count,
          rb.is_checked_out,

          r.floor AS room_floor,

          CASE
            WHEN b.booking_type != 'Room Booking'
              AND rb.id IS NULL
            THEN 'N/A'
            WHEN LOWER(
              COALESCE(p.payment_status, '')
            ) != 'paid'
            THEN 'N/A'
            WHEN COALESCE(rb.is_checked_out, 0) = 1
            THEN 'Checked Out'
            ELSE 'Not Checked Out'
          END AS checkout_status,

          eb.start_date,
          eb.end_date,
          eb.expected_guests,
          eb.venue_hall,

          db.reservation_date,
          db.reservation_time,
          db.guests_count AS dining_guests_count,
          db.occasion AS dining_occasion,

          pb.booking_date,
          pb.pool_slot,
          pb.guests_count AS pool_guests_count

        FROM bookings b

        LEFT JOIN payments p
          ON b.id = p.booking_id

        LEFT JOIN room_bookings rb
          ON b.id = rb.booking_id

        LEFT JOIN rooms r
          ON r.id = rb.room_id

        LEFT JOIN event_bookings eb
          ON b.id = eb.booking_id

        LEFT JOIN dining_bookings db
          ON b.id = db.booking_id

        LEFT JOIN pool_bookings pb
          ON b.id = pb.booking_id

        ${whereSql}

        ORDER BY
          ${sortColumn} DESC,
          b.id DESC,
          rb.id ASC
      `,
      filterValues,
    );

    const normalizedRows = rows.map((row: any) => ({
      ...row,
      check_in_date:
        row.check_in_date ||
        row.room_check_in_date ||
        row.start_date ||
        row.reservation_date ||
        row.booking_date ||
        null,
      check_out_date:
        row.check_out_date ||
        row.room_check_out_date ||
        row.end_date ||
        null,
    }));

    return NextResponse.json(
      {
        success: true,
        data: normalizedRows,
        totalItems: new Set(
          normalizedRows.map((row: any) => row.booking_id),
        ).size,
      },
      {
        headers: {
          "Cache-Control":
            "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error: unknown) {
    console.error("Export Bookings Error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch bookings for export",
      },
      { status: 500 },
    );
  }
}