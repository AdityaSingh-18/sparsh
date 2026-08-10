import { NextRequest, NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";

import { pool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type ConfirmationRow = RowDataPacket & {
  id: number;
  booking_id: string;
  booking_type: string;
  booking_status: string | null;
  guest_name: string;
  phone_code: string | null;
  phone_number: string;
  address: string | null;
  total_amount: string | number;
  grand_total: string | number;
  check_in_date: string | null;
  check_out_date: string | null;
  room_type: string | null;
  rooms_count: number | null;
  adults_count: number | null;
  children_count: number | null;
  room_no: string | null;
  room_name: string | null;
  cover_image: string | null;
};

const toNumber = (value: unknown) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const getNightCount = (checkInDate: string, checkOutDate: string) => {
  const parseDate = (value: string) => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

    if (!match) return null;

    const [, year, month, day] = match;

    return Date.UTC(Number(year), Number(month) - 1, Number(day));
  };

  const checkIn = parseDate(checkInDate);
  const checkOut = parseDate(checkOutDate);

  if (checkIn === null || checkOut === null) return 0;

  return Math.max(0, Math.round((checkOut - checkIn) / 86_400_000));
};

const normalizeRoomImage = (value: string | null) => {
  const image = String(value || "").trim();

  if (!image) return "";

  if (/^(https?:\/\/|data:)/i.test(image)) {
    return image;
  }

  const configuredCloudFrontUrl = String(process.env.CLOUDFRONT_URL || "")
    .trim()
    .replace(/\/+$/, "");

  if (!configuredCloudFrontUrl) {
    return image.startsWith("/") ? image : `/${image}`;
  }

  const cloudFrontUrl = /^https?:\/\//i.test(configuredCloudFrontUrl)
    ? configuredCloudFrontUrl
    : `https://${configuredCloudFrontUrl}`;

  return `${cloudFrontUrl}/${image.replace(/^\/+/, "")}`;
};

export async function GET(request: NextRequest) {
  try {
    const bookingDbId = Number(
      request.nextUrl.searchParams.get("bookingId"),
    );

    if (!Number.isInteger(bookingDbId) || bookingDbId <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: "A valid bookingId is required.",
        },
        { status: 400 },
      );
    }

    /*
      If your other booking APIs use requirePermissionApi(), put the same
      permission guard here before the query. I have not invented a guard
      signature because it was not included in the files you sent.
    */

    const [rows] = await pool.execute<ConfirmationRow[]>(
      `
        SELECT
          b.id,
          b.booking_id,
          b.booking_type,
          b.booking_status,
          b.guest_name,
          b.phone_code,
          b.phone_number,
          b.address,
          b.total_amount,
          b.grand_total,

          DATE_FORMAT(
            COALESCE(rb.check_in_date, b.check_in_date),
            '%Y-%m-%d'
          ) AS check_in_date,

          DATE_FORMAT(
            COALESCE(rb.check_out_date, b.check_out_date),
            '%Y-%m-%d'
          ) AS check_out_date,

          rb.room_type,
          rb.rooms_count,
          rb.adults_count,
          rb.children_count,
          rb.room_no,
          COALESCE(rb.room_name, r.room_name, room_by_number.room_name) AS room_name,
          COALESCE(r.cover_image, room_by_number.cover_image) AS cover_image
        FROM bookings b
        LEFT JOIN room_bookings rb
          ON rb.booking_id = b.id
        LEFT JOIN rooms r
          ON r.id = rb.room_id
        LEFT JOIN rooms room_by_number
          ON rb.room_id IS NULL
          AND room_by_number.room_no = rb.room_no
        WHERE b.id = ?
          AND b.booking_type = 'Room Booking'
        ORDER BY rb.id ASC
      `,
      [bookingDbId],
    );

    if (rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Room booking not found.",
        },
        { status: 404 },
      );
    }

    const first = rows[0];

    const checkInDate = String(first.check_in_date || "");
    const checkOutDate = String(first.check_out_date || "");

    const uniqueRoomNames = Array.from(
      new Set(
        rows
          .map((row) => String(row.room_name || row.room_type || "").trim())
          .filter(Boolean),
      ),
    );

    const roomName =
      uniqueRoomNames.length > 0
        ? uniqueRoomNames.join(", ")
        : "Room";

    // adults_count / children_count are booking-level values in room_bookings.
    // Use the largest row value so multiple room rows do not double-count guests.
    const adultsCount = Math.max(
      0,
      ...rows.map((row) => toNumber(row.adults_count)),
    );

    const childrenCount = Math.max(
      0,
      ...rows.map((row) => toNumber(row.children_count)),
    );

    const roomImageRow = rows.find((row) => row.cover_image);

    const response = NextResponse.json({
      success: true,
      data: {
        bookingId: String(first.booking_id || bookingDbId),
        guestName: String(first.guest_name || ""),
        numberOfGuests: adultsCount + childrenCount,
        checkInDate,
        checkOutDate,
        roomName,
        numberOfNights: getNightCount(checkInDate, checkOutDate),

        // The poster has one room charge row plus complimentary inclusions.
        // total_amount is therefore the cleanest saved base amount to show here.
        roomAmount: toNumber(first.total_amount),
        welcomeDrinkAmount: 0,
        breakfastAmount: 0,
        totalAmount: toNumber(first.grand_total),

        contactNumber: `${String(first.phone_code || "+91").trim()} ${String(
          first.phone_number || "",
        ).trim()}`.trim(),
        address: String(first.address || ""),
        roomImage: normalizeRoomImage(roomImageRow?.cover_image || null),
      },
    });

    response.headers.set("Cache-Control", "no-store, max-age=0");

    return response;
  } catch (error) {
    console.error("Booking confirmation API error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to load booking confirmation.",
      },
      { status: 500 },
    );
  }
}