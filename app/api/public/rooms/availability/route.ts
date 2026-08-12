import { NextRequest, NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";

import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type AvailabilityRow = RowDataPacket & {
  id: number;
  room_no: string | number | null;
  room_name: string | null;
  slug: string | null;
  room_type: string | null;
  status: string | null;
  has_conflict: number | string;
};

const isValidDate = (value: string) => {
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

const addOneDay = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + 1));

  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0"),
  ].join("-");
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const checkInDate = String(searchParams.get("in") || "").trim();

    const checkOutDate = String(searchParams.get("out") || "").trim();

    if (!isValidDate(checkInDate) || !isValidDate(checkOutDate)) {
      return NextResponse.json(
        {
          success: false,
          error: "Valid check-in and check-out dates are required.",
        },
        { status: 400 },
      );
    }

    if (checkOutDate < checkInDate) {
      return NextResponse.json(
        {
          success: false,
          error: "Check-out date cannot be before check-in date.",
        },
        { status: 400 },
      );
    }

    const effectiveCheckOut =
      checkOutDate === checkInDate ? addOneDay(checkOutDate) : checkOutDate;

    const [rows] = await pool.query<AvailabilityRow[]>(
      `
        SELECT
          r.id,
          r.room_no,
          r.room_name,
          r.slug,
          r.room_type,
          r.status,
          EXISTS (
            SELECT 1
            FROM room_bookings rb
            INNER JOIN bookings b
              ON b.id = rb.booking_id
            INNER JOIN payments p
              ON p.booking_id = b.id
            WHERE rb.room_id = r.id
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
                    ''
                  )
                )
              ) IN (
                'booked',
                'checked in'
              )
              AND COALESCE(
                rb.is_checked_out,
                0
              ) = 0
              AND rb.check_in_date < ?
              AND (
                CASE
                  WHEN rb.check_out_date <= rb.check_in_date
                  THEN DATE_ADD(
                    rb.check_in_date,
                    INTERVAL 1 DAY
                  )
                  ELSE rb.check_out_date
                END
              ) > ?
          ) AS has_conflict
        FROM rooms r
        WHERE LOWER(
          TRIM(
            COALESCE(
              r.status,
              'active'
            )
          )
        ) <> 'inactive'
        ORDER BY
          CAST(r.room_no AS UNSIGNED),
          r.room_no,
          r.id
      `,
      [effectiveCheckOut, checkInDate],
    );

    const rooms = rows.map((room) => {
      const status = String(room.status || "Active")
        .trim()
        .toLowerCase();

      const isMaintenance = status === "maintenance";
      const hasConflict = Boolean(Number(room.has_conflict));

      return {
        id: Number(room.id),
        room_no: room.room_no,
        room_name: room.room_name,
        slug: room.slug,
        room_type: room.room_type,
        status: status === "maintenance" ? "Maintenance" : "Active",
        isBooked: isMaintenance || hasConflict,
        unavailableReason: isMaintenance
          ? "maintenance"
          : hasConflict
            ? "booked"
            : null,
      };
    });

    return NextResponse.json({
      success: true,
      rooms,
    });
  } catch (error) {
    console.error("Public Room Availability Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to check room availability.",
      },
      { status: 500 },
    );
  }
}