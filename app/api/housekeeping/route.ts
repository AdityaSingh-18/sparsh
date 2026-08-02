import { NextRequest, NextResponse } from "next/server";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type CountRow = RowDataPacket & {
  total: number | string;
};

type CleaningQueueRow = RowDataPacket & {
  room_id: number;
  booking_id: number;
  room_no: string | number;
  room_type: string | null;
  checkout_label: string;
};

type ServiceRequestRow = RowDataPacket & {
  id: number;
  room_no: string | number;
  request_text: string;
  priority: string | null;
  created_at: Date | string;
};

type MySqlError = Error & {
  code?: string;
};

const getIndiaDate = () => {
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

const getCount = (rows: CountRow[]) => Number(rows[0]?.total || 0);

const isMissingServiceTable = (error: unknown) =>
  (error as MySqlError)?.code === "ER_NO_SUCH_TABLE";

const formatRelativeTime = (value: Date | string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Recently";
  }

  const differenceMs = Date.now() - date.getTime();
  const minutes = Math.max(0, Math.floor(differenceMs / (1000 * 60)));

  if (minutes < 1) {
    return "Just Now";
  }

  if (minutes < 60) {
    return `${minutes} mins ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hrs ago`;
  }

  return date.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
  });
};

const getServiceRequests = async () => {
  try {
    const [countRows] = await pool.execute<CountRow[]>(
      `
          SELECT COUNT(*) AS total
          FROM room_service_requests
          WHERE status IN (
            'Pending',
            'Active',
            'In Progress'
          )
        `,
    );

    const [requestRows] = await pool.execute<ServiceRequestRow[]>(
      `
          SELECT
            rsr.id,
            r.room_no,
            rsr.request_text,
            rsr.priority,
            rsr.created_at
          FROM room_service_requests rsr
          INNER JOIN rooms r
            ON r.id = rsr.room_id
          WHERE rsr.status IN (
            'Pending',
            'Active',
            'In Progress'
          )
          ORDER BY
            CASE
              WHEN LOWER(rsr.priority) = 'urgent'
                THEN 0
              WHEN LOWER(rsr.priority) = 'high'
                THEN 1
              ELSE 2
            END,
            rsr.created_at ASC
          LIMIT 3
        `,
    );

    return {
      count: getCount(countRows),
      requests: requestRows.map((row) => ({
        id: Number(row.id),
        room: `Room ${row.room_no}`,
        request: row.request_text || "Service request",
        time: formatRelativeTime(row.created_at),
        urgent:
          String(row.priority || "").toLowerCase() === "urgent" ||
          String(row.priority || "").toLowerCase() === "high",
      })),
    };
  } catch (error: unknown) {
    if (isMissingServiceTable(error)) {
      return {
        count: 0,
        requests: [],
      };
    }

    throw error;
  }
};

export async function GET() {
  try {
    const today = getIndiaDate();

    const [
      roomsToCleanResult,
      todayCheckInsResult,
      completedTasksResult,
      cleaningQueueResult,
      serviceRequestResult,
    ] = await Promise.all([
      pool.execute<CountRow[]>(
        `
          SELECT COUNT(*) AS total
          FROM room_bookings rb
          LEFT JOIN room_inspections ri
            ON ri.room_id = rb.room_id
            AND ri.booking_id = rb.booking_id
          WHERE
            rb.is_checked_out = 1
            AND DATE(rb.check_out_date) <= ?
            AND ri.id IS NULL
        `,
        [today],
      ),
      pool.execute<CountRow[]>(
        `
          SELECT COUNT(*) AS total
          FROM room_bookings
          WHERE DATE(check_in_date) = ?
        `,
        [today],
      ),
      pool.execute<CountRow[]>(
        `
          SELECT COUNT(*) AS total
          FROM room_inspections ri
          INNER JOIN room_bookings rb
            ON rb.room_id = ri.room_id
            AND rb.booking_id = ri.booking_id
          WHERE DATE(rb.check_out_date) = ?
        `,
        [today],
      ),
      pool.execute<CleaningQueueRow[]>(
        `
          SELECT
            rb.room_id,
            rb.booking_id,
            r.room_no,
            r.room_type,
            CASE
              WHEN DATE(rb.check_out_date) = ?
                THEN 'Today'
              ELSE DATE_FORMAT(
                rb.check_out_date,
                '%d %b'
              )
            END AS checkout_label
          FROM room_bookings rb
          INNER JOIN rooms r
            ON r.id = rb.room_id
          LEFT JOIN room_inspections ri
            ON ri.room_id = rb.room_id
            AND ri.booking_id = rb.booking_id
          WHERE
            rb.is_checked_out = 1
            AND DATE(rb.check_out_date) <= ?
            AND ri.id IS NULL
          ORDER BY
            rb.check_out_date ASC,
            CAST(r.room_no AS UNSIGNED),
            r.room_no
          LIMIT 3
        `,
        [today, today],
      ),
      getServiceRequests(),
    ]);

    const [roomsToCleanRows] = roomsToCleanResult;
    const [todayCheckInsRows] = todayCheckInsResult;
    const [completedTasksRows] = completedTasksResult;
    const [cleaningQueueRows] = cleaningQueueResult;

    return NextResponse.json(
      {
        success: true,
        data: {
          stats: {
            roomsToClean: getCount(roomsToCleanRows),
            todayCheckIns: getCount(todayCheckInsRows),
            serviceRequests: serviceRequestResult.count,
            completedTasks: getCount(completedTasksRows),
          },
          cleaningQueue: cleaningQueueRows.map((row) => ({
            roomId: Number(row.room_id),
            bookingId: Number(row.booking_id),
            room: `Room ${row.room_no}`,
            type: row.room_type || "Deluxe Room",
            status: "Checkout Clean",
            time: row.checkout_label,
          })),
          serviceRequests: serviceRequestResult.requests,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
          Pragma: "no-cache",
        },
      },
    );
  } catch (error: unknown) {
    console.error("Housekeeping dashboard API error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch housekeeping dashboard.",
      },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      requestId?: number;
    };

    const requestId = Number(body.requestId);

    if (!Number.isInteger(requestId) || requestId <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: "A valid service request ID is required.",
        },
        { status: 400 },
      );
    }

    let updateResult: ResultSetHeader | null = null;

    try {
      const [result] = await pool.execute<ResultSetHeader>(
        `
            UPDATE room_service_requests
            SET
              status = 'Completed',
              completed_at = NOW()
            WHERE
              id = ?
              AND status IN (
                'Pending',
                'Active',
                'In Progress'
              )
          `,
        [requestId],
      );

      updateResult = result;
    } catch (error: unknown) {
      if (isMissingServiceTable(error)) {
        return NextResponse.json(
          {
            success: false,
            error: "The room_service_requests table has not been created yet.",
          },
          { status: 409 },
        );
      }

      throw error;
    }

    if (!updateResult || !updateResult.affectedRows) {
      return NextResponse.json(
        {
          success: false,
          error: "Service request was not found or is already completed.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Service request marked as completed.",
    });
  } catch (error: unknown) {
    console.error("Housekeeping request update error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to update service request.",
      },
      { status: 500 },
    );
  }
}