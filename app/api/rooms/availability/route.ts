import type { RowDataPacket } from "mysql2";
import { NextResponse } from "next/server";

import { pool } from "@/lib/db";
import {
  requirePermissionApi,
} from "@/lib/auth/requirePermission";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type AvailableRoomRow = RowDataPacket & {
  id: number;
  room_name: string | null;
  price: number | string | null;
  max_adults: number | string | null;
  max_children: number | string | null;
  cleaning_status: string | null;
  status: string | null;
};

const isValidDateValue = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);

  const parsedDate = new Date(Date.UTC(year, month - 1, day));

  return (
    parsedDate.getUTCFullYear() === year &&
    parsedDate.getUTCMonth() === month - 1 &&
    parsedDate.getUTCDate() === day
  );
};

export async function GET(request: Request) {
  const authorization = 
    await requirePermissionApi(
      "bookings",
      "view",
  );

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const { searchParams } = new URL(request.url);

    const checkIn = (searchParams.get("in") || "").trim();
    const checkOut = (searchParams.get("out") || "").trim();
    const parsedBookingId = Number(searchParams.get("bookingId") || 0);

    if (!checkIn || !checkOut) {
      return NextResponse.json(
        {
          success: false,
          error: "Check-in and checkout dates are required.",
          rooms: [],
        },
        { status: 400 },
      );
    }

    if (!isValidDateValue(checkIn) || !isValidDateValue(checkOut)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid check-in or checkout date.",
          rooms: [],
        },
        { status: 400 },
      );
    }

    if (checkOut < checkIn) {
      return NextResponse.json(
        {
          success: false,
          error: "Checkout date cannot be before check-in date.",
          rooms: [],
        },
        { status: 400 },
      );
    }

    const excludedBookingId =
      Number.isInteger(parsedBookingId) && parsedBookingId > 0
        ? parsedBookingId
        : 0;

    /*
     * A room is returned only when:
     *
     * 1. Its operational status is Active.
     * 2. Its cleaning status is Clean.
     * 3. It has no overlapping blocking
     *    reservation.
     *
     * Only Paid bookings that have not been
     * checked out block room availability.
     *
     * Pending bookings remain selectable. Before a
     * Pending booking is changed to Paid, the main
     * bookings API locks the selected room rows and
     * reruns this overlap check inside the payment
     * transaction.
     *
     * Pending, Cancelled, Refunded, and Checked Out
     * bookings do not block rooms here.
     *
     * While editing a booking, that booking is
     * excluded from its own conflict check.
     */
    const [rows] = await pool.query<AvailableRoomRow[]>(
      `
          SELECT
            r.*

          FROM rooms r

          WHERE
            LOWER(
              TRIM(
                COALESCE(
                  r.status,
                  ''
                )
              )
            ) = 'active'

            AND LOWER(
              TRIM(
                COALESCE(
                  r.cleaning_status,
                  ''
                )
              )
            ) = 'clean'

            AND NOT EXISTS (
              SELECT 1

              FROM room_bookings rb

              INNER JOIN bookings b
                ON b.id =
                  rb.booking_id

              LEFT JOIN payments p
                ON p.booking_id =
                  rb.booking_id

              WHERE
                rb.room_id = r.id

                AND (
                  ? = 0
                  OR rb.booking_id != ?
                )

                AND rb.check_in_date < ?
                AND rb.check_out_date > ?

                AND COALESCE(
                  rb.is_checked_out,
                  0
                ) = 0

                AND LOWER(
                  TRIM(
                    COALESCE(
                      p.payment_status,
                      ''
                    )
                  )
                ) = 'paid'

                AND LOWER(
                  TRIM(
                    COALESCE(
                      b.booking_status,
                      'booked'
                    )
                  )
                ) != 'checked out'
            )

          ORDER BY
            CAST(
              r.room_no AS UNSIGNED
            ),
            r.room_no,
            r.id
        `,
      [excludedBookingId, excludedBookingId, checkOut, checkIn],
    );

    const rooms = rows.map((room) => ({
      ...room,
      id: Number(room.id),
      status: "Active" as const,
      name: room.room_name,
      price: Number(room.price || 0),
      base_price: Number(room.price || 0),
      max_adults: Math.max(Number(room.max_adults ?? 2) || 0, 0),
      max_children: Math.max(Number(room.max_children ?? 0) || 0, 0),

      isBooked: false,
      isOperational: true,
      needsCleaning: false,
      unavailableReason: null,
    }));

    return NextResponse.json(
      {
        success: true,
        rooms,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error: unknown) {
    console.error("GET Room Availability Error:", error);

    return NextResponse.json(
      {
        success: false,
        rooms: [],
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch room availability.",
      },
      { status: 500 },
    );
  }
}