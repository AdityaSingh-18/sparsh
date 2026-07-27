import {
  NextRequest,
  NextResponse,
} from "next/server";
import type {
  RowDataPacket,
} from "mysql2";

import { pool } from "@/lib/db";

export const dynamic =
  "force-dynamic";
export const revalidate = 0;

type RoomRow = RowDataPacket & {
  room_id: number;
  room_no: string | number;
  room_type: string | null;
  room_booking_id: number;
  booking_id: number;
  check_in_date: string;
  check_out_date: string;
  is_checked_out: number | boolean;
  inspection_id: number | null;
  overall_condition: string | null;
  issues_data: unknown;
  remarks: string | null;
  image_paths: unknown;
};

const isValidDate = (
  value: string,
) =>
  /^\d{4}-\d{2}-\d{2}$/.test(
    value,
  );

const getIndiaDate = () => {
  const parts = new Intl.DateTimeFormat(
    "en-CA",
    {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    },
  ).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [
      part.type,
      part.value,
    ]),
  );

  return `${values.year}-${values.month}-${values.day}`;
};

const parseObject = (
  value: unknown,
): Record<string, string> => {
  if (
    value &&
    typeof value === "object" &&
    !Array.isArray(value)
  ) {
    return value as Record<
      string,
      string
    >;
  }

  if (typeof value !== "string") {
    return {};
  }

  try {
    const parsed =
      JSON.parse(value);

    return parsed &&
      typeof parsed === "object" &&
      !Array.isArray(parsed)
      ? (parsed as Record<
          string,
          string
        >)
      : {};
  } catch {
    return {};
  }
};

const parseStringArray = (
  value: unknown,
): string[] => {
  if (Array.isArray(value)) {
    return value.filter(
      (item): item is string =>
        typeof item === "string",
    );
  }

  if (typeof value !== "string") {
    return [];
  }

  try {
    const parsed =
      JSON.parse(value);

    return Array.isArray(parsed)
      ? parsed.filter(
          (item): item is string =>
            typeof item === "string",
        )
      : [];
  } catch {
    return [];
  }
};

const formatDate = (
  value: string,
) => {
  const [year, month, day] =
    String(value)
      .slice(0, 10)
      .split("-")
      .map(Number);

  if (!year || !month || !day) {
    return "-";
  }

  return new Date(
    year,
    month - 1,
    day,
  ).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export async function GET(
  request: NextRequest,
) {
  try {
    const selectedDate =
      request.nextUrl.searchParams.get(
        "date",
      ) || getIndiaDate();

    if (!isValidDate(selectedDate)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Invalid date format.",
        },
        { status: 400 },
      );
    }

    const [rows] =
      await pool.execute<RoomRow[]>(
        `
          SELECT
            r.id AS room_id,
            r.room_no,
            r.room_type,

            rb.id AS room_booking_id,
            rb.booking_id,
            DATE_FORMAT(
              rb.check_in_date,
              '%Y-%m-%d'
            ) AS check_in_date,
            DATE_FORMAT(
              rb.check_out_date,
              '%Y-%m-%d'
            ) AS check_out_date,
            rb.is_checked_out,

            ri.id AS inspection_id,
            ri.overall_condition,
            ri.issues_data,
            ri.remarks,
            ri.image_paths

          FROM room_bookings rb

          INNER JOIN rooms r
            ON r.id = rb.room_id

          LEFT JOIN room_inspections ri
            ON ri.id = (
              SELECT ri2.id
              FROM room_inspections ri2
              WHERE
                ri2.room_id = rb.room_id
                AND ri2.booking_id = rb.booking_id
              ORDER BY ri2.id DESC
              LIMIT 1
            )

          WHERE
            DATE(rb.check_in_date) <= ?
            AND DATE(rb.check_out_date) >= ?

          ORDER BY
            CAST(r.room_no AS UNSIGNED),
            r.room_no
        `,
        [
          selectedDate,
          selectedDate,
        ],
      );

    const data = rows.map((row) => {
      const isToday =
        selectedDate ===
        getIndiaDate();

      const isCheckoutDate =
        row.check_out_date ===
        selectedDate;

      const isCheckedOut =
        Number(
          row.is_checked_out,
        ) === 1 &&
        (isToday ||
          isCheckoutDate);

      const roomStatus = isCheckedOut
        ? "Checked Out"
        : "Booked";

      const report =
        row.inspection_id
          ? {
              id: Number(
                row.inspection_id,
              ),
              overallCondition:
                row.overall_condition ||
                "Pending",
              issuesData:
                parseObject(
                  row.issues_data,
                ),
              remarks:
                row.remarks || "",
              imagePaths:
                parseStringArray(
                  row.image_paths,
                ),
            }
          : null;

      const cleaningStatus =
        roomStatus === "Booked"
          ? "-"
          : report
            ? "Cleaned"
            : "Pending";

      return {
        roomId: Number(
          row.room_id,
        ),
        roomBookingId: Number(
          row.room_booking_id,
        ),
        bookingId: Number(
          row.booking_id,
        ),
        roomNo: String(
          row.room_no,
        ),
        roomType:
          row.room_type ||
          "Deluxe Room",
        floor:
          String(row.room_no)
            .charAt(0) || "-",
        checkIn: formatDate(
          row.check_in_date,
        ),
        checkOut: formatDate(
          row.check_out_date,
        ),
        roomStatus,
        cleaningStatus,
        selectedDate,
        report,
        image:
          "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=900&q=85",
      };
    });

    return NextResponse.json(
      {
        success: true,
        data,
      },
      {
        headers: {
          "Cache-Control":
            "no-store, no-cache, must-revalidate",
          Pragma: "no-cache",
        },
      },
    );
  } catch (error: unknown) {
    console.error(
      "Worker room API error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch rooms.",
      },
      { status: 500 },
    );
  }
}