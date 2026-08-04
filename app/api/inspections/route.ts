import { NextResponse } from "next/server";
import type {
  ResultSetHeader,
  RowDataPacket,
} from "mysql2";

import { pool } from "@/lib/db";
import {
  requirePermissionApi,
} from "@/lib/auth/requirePermission";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const PAGE_SIZE = 10;

type InspectionStatus =
  | "Good"
  | "Issue"
  | "Damaged";

type InspectionSelections = Record<
  string,
  InspectionStatus
>;

type InspectionRow = RowDataPacket & {
  id: number;
};

type InspectionStatsRow = RowDataPacket & {
  totalRooms: number | string;
  pendingCleaning: number | string;
  cleanedToday: number | string;
  readyForCheckIn: number | string;
  needsAttention: number | string;
};

const isInspectionStatus = (
  value: unknown,
): value is InspectionStatus =>
  value === "Good" ||
  value === "Issue" ||
  value === "Damaged";

const normalizeSelections = (
  value: unknown,
): InspectionSelections => {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    return {};
  }

  return Object.entries(value).reduce<
    InspectionSelections
  >((result, [item, status]) => {
    if (isInspectionStatus(status)) {
      result[item] = status;
    }

    return result;
  }, {});
};

const calculateCondition = (
  selections: InspectionSelections,
) => {
  const values = Object.values(selections);

  const goodCount = values.filter(
    (value) => value === "Good",
  ).length;

  const issueCount = values.filter(
    (value) => value === "Issue",
  ).length;

  const damagedCount = values.filter(
    (value) => value === "Damaged",
  ).length;

  if (values.length === 0) return "Pending";
  if (damagedCount > 0) return "Needs Attention";
  if (issueCount > 0) return "Fair";
  if (goodCount === 14) return "Excellent";

  return "In Progress";
};

export async function GET(req: Request) {
  const authorization =
    await requirePermissionApi(
      "inspections",
      "view",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const { searchParams } = new URL(req.url);

    const requestedPage = Math.max(
      Number.parseInt(
        searchParams.get("page") || "1",
        10,
      ) || 1,
      1,
    );

    const search = String(
      searchParams.get("search") || "",
    ).trim();

    const roomType = String(
      searchParams.get("roomType") || "All",
    ).trim();

    const bookingStatus = String(
      searchParams.get("bookingStatus") || "All",
    )
      .trim()
      .toLowerCase();

    const cleaningStatus = String(
      searchParams.get("cleaningStatus") || "All",
    )
      .trim()
      .toLowerCase();

    const conditions: string[] = [];
    const filterValues: Array<string | number> = [];

    if (search) {
      const searchValue = `%${search}%`;

      conditions.push(`
        (
          CAST(r.room_no AS CHAR) LIKE ?
          OR r.room_type LIKE ?
          OR b.guest_name LIKE ?
          OR b.booking_id LIKE ?
        )
      `);

      filterValues.push(
        searchValue,
        searchValue,
        searchValue,
        searchValue,
      );
    }

    if (roomType !== "All") {
      conditions.push(
        "LOWER(TRIM(r.room_type)) = LOWER(?)",
      );
      filterValues.push(roomType);
    }

    if (bookingStatus === "booked") {
      conditions.push(
        "COALESCE(rb.is_checked_out, 0) = 0",
      );
    } else if (
      bookingStatus === "checked out" ||
      bookingStatus === "checked-out" ||
      bookingStatus === "checked_out"
    ) {
      conditions.push(
        "COALESCE(rb.is_checked_out, 0) = 1",
      );
    }

    if (
      cleaningStatus === "cleaned" ||
      cleaningStatus === "completed"
    ) {
      conditions.push(
        "COALESCE(rb.is_checked_out, 0) = 1 AND ri.id IS NOT NULL",
      );
    } else if (cleaningStatus === "pending") {
      conditions.push(
        "COALESCE(rb.is_checked_out, 0) = 1 AND ri.id IS NULL",
      );
    } else if (
      cleaningStatus === "not required" ||
      cleaningStatus === "not-required" ||
      cleaningStatus === "not_required" ||
      cleaningStatus === "-"
    ) {
      conditions.push(
        "COALESCE(rb.is_checked_out, 0) = 0",
      );
    }

    const whereSql =
      conditions.length > 0
        ? `WHERE ${conditions.join(" AND ")}`
        : "";

    const latestInspectionJoin = `
      LEFT JOIN (
        SELECT ri1.*
        FROM room_inspections ri1
        INNER JOIN (
          SELECT
            booking_id,
            room_id,
            MAX(id) AS latest_id
          FROM room_inspections
          GROUP BY booking_id, room_id
        ) latest
          ON latest.latest_id = ri1.id
      ) ri
        ON ri.booking_id = b.id
        AND ri.room_id = rb.room_id
    `;

    /*
     * The stats query uses the same complete filter set as the
     * table query. LIMIT and OFFSET are intentionally not applied.
     */
    const [statsRows] =
      await pool.query<InspectionStatsRow[]>(
        `
          SELECT
            COUNT(*) AS totalRooms,

            COALESCE(
              SUM(
                CASE
                  WHEN COALESCE(rb.is_checked_out, 0) = 1
                    AND ri.id IS NULL
                  THEN 1
                  ELSE 0
                END
              ),
              0
            ) AS pendingCleaning,

            COALESCE(
              SUM(
                CASE
                  WHEN ri.id IS NOT NULL
                    AND DATE(ri.inspected_at) = CURDATE()
                  THEN 1
                  ELSE 0
                END
              ),
              0
            ) AS cleanedToday,

            COALESCE(
              SUM(
                CASE
                  WHEN ri.id IS NOT NULL
                    AND COALESCE(rb.is_checked_out, 0) = 1
                    AND LOWER(
                      COALESCE(
                        ri.overall_condition,
                        ''
                      )
                    ) <> 'needs attention'
                  THEN 1
                  ELSE 0
                END
              ),
              0
            ) AS readyForCheckIn,

            COALESCE(
              SUM(
                CASE
                  WHEN LOWER(
                    COALESCE(
                      ri.overall_condition,
                      ''
                    )
                  ) = 'needs attention'
                  THEN 1
                  ELSE 0
                END
              ),
              0
            ) AS needsAttention

          FROM room_bookings rb

          JOIN rooms r
            ON rb.room_id = r.id

          JOIN bookings b
            ON b.id = rb.booking_id

          ${latestInspectionJoin}

          ${whereSql}
        `,
        filterValues,
      );

    const statsRow = statsRows[0] || {};

    const totalItems = Number(
      statsRow.totalRooms || 0,
    );

    const totalPages = Math.ceil(
      totalItems / PAGE_SIZE,
    );

    const currentPage =
      totalPages > 0
        ? Math.min(requestedPage, totalPages)
        : 1;

    const offset =
      (currentPage - 1) * PAGE_SIZE;

    const [rows] = await pool.query<RowDataPacket[]>(
      `
        SELECT
          r.id AS room_id,
          r.room_no,
          r.room_type,
          r.cover_image,

          b.guest_name,
          b.booking_id AS display_booking_id,
          b.id AS raw_booking_id,

          rb.id AS room_booking_id,
          rb.check_in_date,
          rb.check_out_date,
          rb.is_checked_out,

          ri.overall_condition,
          ri.issues_data,
          ri.remarks,
          ri.image_paths,
          ri.inspected_at,
          ri.id AS inspection_id

        FROM room_bookings rb

        JOIN rooms r
          ON rb.room_id = r.id

        JOIN bookings b
          ON b.id = rb.booking_id

        ${latestInspectionJoin}

        ${whereSql}

        ORDER BY
          rb.check_out_date DESC,
          rb.id DESC

        LIMIT ? OFFSET ?
      `,
      [
        ...filterValues,
        PAGE_SIZE,
        offset,
      ],
    );

    const formattedRooms = rows.map((row) => {
      const isCheckedOut =
        row.is_checked_out === 1 ||
        row.is_checked_out === true;

      return {
        id: Number(row.room_id),
        roomBookingId: Number(
          row.room_booking_id,
        ),
        roomNo: String(row.room_no ?? "") || "-",
        type: row.room_type || "Deluxe Room",

        guest: row.guest_name || "-",
        guestId:
          row.display_booking_id || "-",
        rawBookingId: Number(
          row.raw_booking_id,
        ),

        checkin: row.check_in_date
          ? new Date(
              row.check_in_date,
            ).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "-",

        checkout: row.check_out_date
          ? new Date(
              row.check_out_date,
            ).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "-",

        bookingStatus: isCheckedOut
          ? "Checked Out"
          : "Booked",

        cleaningStatus: !isCheckedOut
          ? "Not Required"
          : row.inspection_id
            ? "Cleaned"
            : "Pending",

        condition:
          row.overall_condition || "Pending",

        inspectionId: row.inspection_id
          ? Number(row.inspection_id)
          : null,

        issuesData: row.issues_data || null,
        remarks: row.remarks || "",
        imagePaths: row.image_paths || null,

        inspectDate: row.inspected_at
          ? new Date(
              row.inspected_at,
            ).toLocaleString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            })
          : "-",

        img:
          row.cover_image ||
          "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=300&q=80",
      };
    });

    return NextResponse.json(
      {
        success: true,
        data: formattedRooms,

        stats: {
          totalRooms: totalItems,
          pendingCleaning: Number(
            statsRow.pendingCleaning || 0,
          ),
          cleanedToday: Number(
            statsRow.cleanedToday || 0,
          ),
          readyForCheckIn: Number(
            statsRow.readyForCheckIn || 0,
          ),
          needsAttention: Number(
            statsRow.needsAttention || 0,
          ),
        },

        pagination: {
          currentPage,
          pageSize: PAGE_SIZE,
          totalItems,
          totalPages,
        },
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
      "GET Inspections Error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch inspections",
      },
      { status: 500 },
    );
  }
}

export async function PUT(req: Request) {
  const authorization =
    await requirePermissionApi(
      "inspections",
      "edit",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }
  
  try {
    const body = (await req.json()) as {
      inspectionId?: unknown;
      issuesData?: unknown;
      remarks?: unknown;
    };

    const inspectionId = Number(
      body.inspectionId,
    );

    const selections = normalizeSelections(
      body.issuesData,
    );

    const remarks = String(
      body.remarks ?? "",
    ).trim();

    if (
      !Number.isInteger(inspectionId) ||
      inspectionId <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "A valid inspection ID is required.",
        },
        { status: 400 },
      );
    }

    if (
      Object.keys(selections).length === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "At least one checklist item is required.",
        },
        { status: 400 },
      );
    }

    const [existingRows] =
      await pool.execute<InspectionRow[]>(
        `
          SELECT id
          FROM room_inspections
          WHERE id = ?
          LIMIT 1
        `,
        [inspectionId],
      );

    if (!existingRows[0]) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Inspection report not found.",
        },
        { status: 404 },
      );
    }

    const overallCondition =
      calculateCondition(selections);

    const [result] =
      await pool.execute<ResultSetHeader>(
        `
          UPDATE room_inspections
          SET
            overall_condition = ?,
            issues_data = ?,
            remarks = ?
          WHERE id = ?
        `,
        [
          overallCondition,
          JSON.stringify(selections),
          remarks,
          inspectionId,
        ],
      );

    return NextResponse.json({
      success: true,
      message:
        "Inspection report updated successfully.",
      data: {
        inspectionId,
        overallCondition,
        issuesData: selections,
        remarks,
        affectedRows: result.affectedRows,
      },
    });
  } catch (error: unknown) {
    console.error(
      "PUT Inspections Error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to update inspection report.",
      },
      { status: 500 },
    );
  }
}