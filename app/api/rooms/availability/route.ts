import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const isValidDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value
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
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

const addOneDay = (value: string) => {
  const [year, month, day] = value
    .split("-")
    .map(Number);

  const date = new Date(
    Date.UTC(
      year,
      month - 1,
      day + 1,
    ),
  );

  return [
    date.getUTCFullYear(),
    String(
      date.getUTCMonth() + 1,
    ).padStart(2, "0"),
    String(
      date.getUTCDate(),
    ).padStart(2, "0"),
  ].join("-");
};

export async function GET(req: Request) {
  try {
    const { searchParams } =
      new URL(req.url);

    const checkIn = String(
      searchParams.get("in") || "",
    ).trim();

    const checkOut = String(
      searchParams.get("out") || "",
    ).trim();

    const bookingId = Number(
      searchParams.get("bookingId") || 0,
    );

    /*
     * Don't throw frontend errors while
     * the user is changing dates.
     */
    if (!checkIn || !checkOut) {
      return NextResponse.json(
        {
          success: true,
          rooms: [],
        },
        {
          headers: {
            "Cache-Control":
              "no-store, no-cache, must-revalidate",
          },
        },
      );
    }

    if (
      !isValidDate(checkIn) ||
      !isValidDate(checkOut)
    ) {
      return NextResponse.json(
        {
          success: true,
          rooms: [],
        },
        {
          headers: {
            "Cache-Control":
              "no-store, no-cache, must-revalidate",
          },
        },
      );
    }

    /*
     * Same day is valid:
     *
     * 07 -> 07 ✅
     *
     * Only:
     *
     * 07 -> 06 ❌
     *
     * The UI should prevent this anyway,
     * so don't return a 400 error here.
     */
    if (checkOut < checkIn) {
      return NextResponse.json(
        {
          success: true,
          rooms: [],
        },
        {
          headers: {
            "Cache-Control":
              "no-store, no-cache, must-revalidate",
          },
        },
      );
    }

    const excludedBookingId =
      Number.isInteger(bookingId) &&
      bookingId > 0
        ? bookingId
        : 0;

    /*
     * Same-day booking:
     *
     * stored as:
     * 07 -> 07
     *
     * but for overlap calculation:
     * [07, 08)
     *
     * This means the room is occupied on
     * the 7th and available again on the 8th.
     */
    const effectiveCheckOut =
      checkOut === checkIn
        ? addOneDay(checkOut)
        : checkOut;

    const [rows]: any =
      await pool.query(
        `
          SELECT
            r.*

          FROM rooms r

          WHERE
            LOWER(
              TRIM(
                COALESCE(
                  r.status,
                  'active'
                )
              )
            ) = 'active'

            AND NOT EXISTS (
              SELECT 1

              FROM room_bookings rb

              INNER JOIN bookings b
                ON b.id = rb.booking_id

              INNER JOIN payments p
                ON p.booking_id = rb.booking_id

              WHERE
                rb.room_id = r.id

                /*
                 * Ignore current booking when editing.
                 */
                AND (
                  ? = 0
                  OR rb.booking_id != ?
                )

                /*
                 * Pending bookings DO NOT
                 * reserve rooms.
                 */
                AND LOWER(
                  TRIM(
                    COALESCE(
                      p.payment_status,
                      ''
                    )
                  )
                ) = 'paid'

                /*
                 * Only confirmed active bookings
                 * reserve rooms.
                 */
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

                /*
                 * =================================
                 * DATE OVERLAP
                 * =================================
                 *
                 * Requested normal booking:
                 * 07 -> 10 = [07,10)
                 *
                 * Requested same-day:
                 * 07 -> 07 = [07,08)
                 *
                 * Existing same-day bookings
                 * are treated the same way.
                 */

                AND rb.check_in_date < ?

                AND (
                  CASE
                    WHEN
                      rb.check_out_date <=
                      rb.check_in_date

                    THEN DATE_ADD(
                      rb.check_in_date,
                      INTERVAL 1 DAY
                    )

                    ELSE rb.check_out_date
                  END
                ) > ?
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
          effectiveCheckOut,
          checkIn,
        ],
      );

    /*
     * This endpoint returns ONLY
     * available rooms.
     */
    const rooms = rows.map(
      (room: any) => ({
        ...room,

        id: Number(room.id),

        name:
          room.room_name ||
          `Room ${room.room_no}`,

        price: Number(
          room.price || 0,
        ),

        base_price: Number(
          room.price || 0,
        ),

        max_adults: Math.max(
          Number(
            room.max_adults ?? 2,
          ) || 0,
          0,
        ),

        max_children: Math.max(
          Number(
            room.max_children ?? 0,
          ) || 0,
          0,
        ),

        isBooked: false,
        isOperational: true,
      }),
    );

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
      {
        status: 500,
      },
    );
  }
}