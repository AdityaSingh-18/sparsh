import {
  NextRequest,
  NextResponse,
} from "next/server";
import type {
  RowDataPacket,
} from "mysql2";

import { pool } from "@/lib/db";
import {
  requirePermissionApi,
} from "@/lib/auth/requirePermission";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type ConfirmationRow =
  RowDataPacket & {
    id: number;
    booking_id: string;
    booking_type: string;
    guest_name: string;
    total_amount:
      | number
      | string;
    grand_total:
      | number
      | string
      | null;
    payment_status:
      | string
      | null;

    room_booking_id:
      | number
      | null;
    check_in_date:
      | string
      | null;
    check_out_date:
      | string
      | null;
    room_type:
      | string
      | null;
    room_no:
      | string
      | null;
    room_name:
      | string
      | null;
    adults_count:
      | number
      | string
      | null;
    children_count:
      | number
      | string
      | null;

    live_room_no:
      | string
      | null;
    live_room_name:
      | string
      | null;
    cover_image:
      | string
      | null;
  };

const formatCurrency = (
  value: unknown,
) => {
  const parsed = Number(value);

  const safeValue =
    Number.isFinite(parsed)
      ? parsed
      : 0;

  return new Intl.NumberFormat(
    "en-IN",
    {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    },
  ).format(safeValue);
};

const formatDate = (
  value: unknown,
) => {
  const raw = String(value || "")
    .trim()
    .slice(0, 10);

  const match = raw.match(
    /^(\d{4})-(\d{2})-(\d{2})$/,
  );

  if (!match) {
    return raw || "-";
  }

  const [, year, month, day] =
    match;

  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  return `${day} ${
    monthNames[
      Number(month) - 1
    ] || month
  } ${year}`;
};

const uniqueValues = (
  values: Array<
    string | null | undefined
  >,
) =>
  Array.from(
    new Set(
      values
        .map((value) =>
          String(
            value || "",
          ).trim(),
        )
        .filter(Boolean),
    ),
  );

export async function GET(
  request: NextRequest,
) {
  const authorization =
    await requirePermissionApi(
      "bookings",
      "view",
    );

  if (
    !authorization.authorized
  ) {
    return authorization.response;
  }

  try {
    const { searchParams } =
      new URL(request.url);

    const bookingId = Number(
      searchParams.get(
        "bookingId",
      ),
    );

    if (
      !Number.isInteger(
        bookingId,
      ) ||
      bookingId <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "A valid booking ID is required.",
        },
        { status: 400 },
      );
    }

    const [rows] =
      await pool.query<
        ConfirmationRow[]
      >(
        `
          SELECT
            b.id,
            b.booking_id,
            b.booking_type,
            b.guest_name,
            b.total_amount,
            b.grand_total,

            p.payment_status,

            rb.id
              AS room_booking_id,

            DATE_FORMAT(
              rb.check_in_date,
              '%Y-%m-%d'
            )
              AS check_in_date,

            DATE_FORMAT(
              rb.check_out_date,
              '%Y-%m-%d'
            )
              AS check_out_date,

            rb.room_type,
            rb.room_no,
            rb.room_name,
            rb.adults_count,
            rb.children_count,

            r.room_no
              AS live_room_no,

            r.room_name
              AS live_room_name,

            r.cover_image

          FROM bookings b

          LEFT JOIN payments p
            ON p.booking_id = b.id

          LEFT JOIN room_bookings rb
            ON rb.booking_id = b.id

          /*
           * Newer rows use rb.room_id.
           * Older rows may have room_id NULL but still have room_no.
           * The fallback lets confirmation receipts still resolve
           * the correct rooms.cover_image.
           */
          LEFT JOIN rooms r
            ON (
              r.id = rb.room_id
              OR (
                rb.room_id IS NULL
                AND r.room_no = rb.room_no
              )
            )

          WHERE b.id = ?

          ORDER BY
            rb.id ASC
        `,
        [bookingId],
      );

    if (rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Booking not found.",
        },
        { status: 404 },
      );
    }

    const booking = rows[0];

    if (
      booking.booking_type !==
      "Room Booking"
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Booking confirmation is available only for Room Booking.",
        },
        { status: 409 },
      );
    }

    const paymentStatus =
      String(
        booking.payment_status ||
          "",
      )
        .trim()
        .toLowerCase();

    if (
      paymentStatus !== "paid"
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Booking confirmation is available after payment is marked Paid.",
        },
        { status: 409 },
      );
    }

    const roomRows =
      rows.filter(
        (row) =>
          row.room_booking_id !==
          null,
      );

    if (
      roomRows.length === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "No room assignment was found for this booking.",
        },
        { status: 409 },
      );
    }

    const roomNumbers =
      uniqueValues(
        roomRows.map(
          (row) =>
            row.live_room_no ||
            row.room_no,
        ),
      );

    const roomNames =
      uniqueValues(
        roomRows.map(
          (row) =>
            row.live_room_name ||
            row.room_name ||
            row.room_type,
        ),
      );

    const roomImage =
      String(
        roomRows.find(
          (row) =>
            String(
              row.cover_image ||
                "",
            ).trim(),
        )?.cover_image ||
          "",
      ).trim() ||
      "/image/ourAbout.jpeg";

    const adults = Math.max(
      Number(
        booking.adults_count ||
          0,
      ) || 0,
      0,
    );

    const children = Math.max(
      Number(
        booking.children_count ||
          0,
      ) || 0,
      0,
    );

    const totalGuests =
      adults + children;

    const savedBaseAmount =
      Math.max(
        Number(
          booking.total_amount ||
            0,
        ) || 0,
        0,
      );

    const savedGrandTotal =
      Math.max(
        Number(
          booking.grand_total ||
            0,
        ) || 0,
        0,
      );

    const roomNumberLabel =
      roomNumbers.length > 1
        ? `Rooms - ${roomNumbers.join(
            ", ",
          )}`
        : `Room - ${
            roomNumbers[0] ||
            "-"
          }`;

    return NextResponse.json(
      {
        success: true,

        data: {
          bookingId:
            booking.booking_id,

          guestName:
            booking.guest_name,

          noOfGuests:
            String(totalGuests),

          checkIn:
            formatDate(
              booking.check_in_date,
            ),

          checkOut:
            formatDate(
              booking.check_out_date,
            ),

          roomName:
            roomNames.join(", ") ||
            booking.room_type ||
            "Room",

          roomNumber:
            roomNumberLabel,

          roomImage,

          roomPrice:
            formatCurrency(
              savedBaseAmount,
            ),

          welcomeDrink:
            formatCurrency(0),

          breakfast:
            formatCurrency(0),

          totalAmount:
            formatCurrency(
              savedGrandTotal > 0
                ? savedGrandTotal
                : savedBaseAmount,
            ),
        },
      },
      {
        headers: {
          "Cache-Control":
            "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error) {
    console.error(
      "GET Booking Confirmation Error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to load booking confirmation.",
      },
      { status: 500 },
    );
  }
}