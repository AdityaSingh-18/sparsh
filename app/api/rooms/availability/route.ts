import type { RowDataPacket } from "mysql2";
import { NextResponse } from "next/server";

import { pool } from "@/lib/db";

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

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(
      request.url,
    );

    const checkIn = (
      searchParams.get("in") || ""
    ).trim();

    const checkOut = (
      searchParams.get("out") || ""
    ).trim();

    const parsedBookingId = Number(
      searchParams.get("bookingId") || 0,
    );

    if (!checkIn || !checkOut) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Check-in and checkout dates are required.",
          rooms: [],
        },
        { status: 400 },
      );
    }

    const startDate = new Date(
      `${checkIn}T00:00:00`,
    );

    const endDate = new Date(
      `${checkOut}T00:00:00`,
    );

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime())
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Invalid check-in or checkout date.",
          rooms: [],
        },
        { status: 400 },
      );
    }

    if (endDate < startDate) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Checkout date cannot be before check-in date.",
          rooms: [],
        },
        { status: 400 },
      );
    }

    const excludedBookingId =
      Number.isInteger(parsedBookingId) &&
      parsedBookingId > 0
        ? parsedBookingId
        : 0;

    /*
     * This endpoint returns only rooms that can be booked.
     *
     * A room must:
     * - have operational status Active;
     * - have no overlapping paid, unchecked-out booking.
     *
     * Maintenance and Inactive rooms are excluded entirely.
     */
    const [rows] =
      await pool.query<AvailableRoomRow[]>(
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

            AND NOT EXISTS (
              SELECT 1

              FROM room_bookings rb

              INNER JOIN payments p
                ON p.booking_id =
                  rb.booking_id

              WHERE rb.room_id = r.id

                AND COALESCE(
                  rb.is_checked_out,
                  0
                ) = 0

                AND (
                  ? = 0
                  OR rb.booking_id != ?
                )

                AND rb.check_in_date < ?
                AND rb.check_out_date > ?

                AND LOWER(
                  TRIM(
                    COALESCE(
                      p.payment_status,
                      ''
                    )
                  )
                ) = 'paid'
            )

          ORDER BY
            CAST(
              r.room_no AS UNSIGNED
            ),
            r.room_no,
            r.id
        `,
        [
          excludedBookingId,
          excludedBookingId,
          checkOut,
          checkIn,
        ],
      );

    const rooms = rows.map((room) => ({
      ...room,
      id: Number(room.id),
      status: "Active" as const,
      name: room.room_name,
      price: Number(room.price || 0),
      base_price: Number(
        room.price || 0,
      ),
      max_adults: Math.max(
        Number(room.max_adults ?? 2) ||
          0,
        0,
      ),
      max_children: Math.max(
        Number(room.max_children ?? 0) ||
          0,
        0,
      ),

      isBooked: false,
      isOperational: true,

      needsCleaning:
        String(
          room.cleaning_status || "",
        )
          .trim()
          .toLowerCase() === "pending",

      unavailableReason: null,
    }));

    return NextResponse.json(
      {
        success: true,
        rooms,
      },
      {
        headers: {
          "Cache-Control":
            "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error: unknown) {
    console.error(
      "GET Room Availability Error:",
      error,
    );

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