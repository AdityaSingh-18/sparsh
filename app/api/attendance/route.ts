import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

import {
  requirePermissionApi,
} from "@/lib/auth/requirePermission";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const PAGE_SIZE = 10;

const allowedStatuses = new Set(["Present", "Absent", "Half Day", "Leave"]);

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

const isValidDateValue = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00`);

  return !Number.isNaN(date.getTime());
};

const normalizeNullableTime = (value: string) => {
  const result = String(value ?? "").trim();

  if (!result || result === "—") {
    return null;
  }

  return result;
};

export async function GET(req: Request) {
  const authorization =
    await requirePermissionApi(
      "attendance",
      "view",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const { searchParams } = new URL(req.url);
    const date = (searchParams.get("date") || "").trim();

    if (!date || !isValidDateValue(date)) {
      return NextResponse.json(
        {
          status: "Error",
          message: "A valid attendance date is required.",
        },
        { status: 400 },
      );
    }

    const isPaginatedListRequest =
      searchParams.has("page") ||
      searchParams.has("pageSize") ||
      searchParams.has("search") ||
      searchParams.has("status") ||
      searchParams.has("department") ||
      searchParams.get("mode") === "mark";

    // Preserve the compact response used by any older
    // attendance component that requests only a date.
    if (!isPaginatedListRequest) {
      const [rows]: any = await pool.query(
        `
          SELECT
            employee_id,
            status,
            check_in,
            check_out,
            remarks
          FROM attendance
          WHERE attendance_date = ?
        `,
        [date],
      );

      return NextResponse.json({
        status: "Success",
        data: rows,
      });
    }

    const requestedPage = Math.max(
      Number.parseInt(searchParams.get("page") || "1", 10) || 1,
      1,
    );


    const search = (searchParams.get("search") || "").trim();

    const status = searchParams.get("status") || "All";

    const department = searchParams.get("department") || "All Departments";

    const conditions: string[] = [];
    const filterValues: Array<string | number> = [];

    if (search) {
      const searchValue = `%${search}%`;

      conditions.push(`
        (
          e.employee_code LIKE ?
          OR e.full_name LIKE ?
          OR COALESCE(e.department, '') LIKE ?
          OR COALESCE(e.designation, '') LIKE ?
        )
      `);

      filterValues.push(searchValue, searchValue, searchValue, searchValue);
    }

    if (department !== "All Departments" && department !== "All") {
      conditions.push(
        "COALESCE(NULLIF(TRIM(e.department), ''), e.designation) = ?",
      );

      filterValues.push(department);
    }

    if (status !== "All") {
      if (status === "Not Marked") {
        conditions.push(`
          (
            a.employee_id IS NULL
            OR a.status IS NULL
            OR TRIM(a.status) = ''
          )
        `);
      } else {
        conditions.push("LOWER(COALESCE(a.status, '')) = LOWER(?)");

        filterValues.push(status);
      }
    }

    const whereSql =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const [statsRows]: any = await pool.query(
      `
          SELECT
            COUNT(e.id) AS total,

            SUM(
              CASE
                WHEN LOWER(
                  COALESCE(a.status, '')
                ) = 'present'
                THEN 1
                ELSE 0
              END
            ) AS present,

            SUM(
              CASE
                WHEN LOWER(
                  COALESCE(a.status, '')
                ) = 'absent'
                THEN 1
                ELSE 0
              END
            ) AS absent,

            SUM(
              CASE
                WHEN LOWER(
                  COALESCE(a.status, '')
                ) = 'half day'
                THEN 1
                ELSE 0
              END
            ) AS halfDay,

            SUM(
              CASE
                WHEN LOWER(
                  COALESCE(a.status, '')
                ) = 'leave'
                THEN 1
                ELSE 0
              END
            ) AS leave_count,

            SUM(
              CASE
                WHEN
                  a.employee_id IS NULL
                  OR a.status IS NULL
                  OR TRIM(a.status) = ''
                THEN 1
                ELSE 0
              END
            ) AS notMarked

          FROM employees e

          LEFT JOIN attendance a
            ON a.employee_id = e.id
            AND a.attendance_date = ?

          ${whereSql}
        `,
      [date, ...filterValues],
    );

    const [departmentRows]: any = await pool.query(`
        SELECT DISTINCT
          COALESCE(
            NULLIF(TRIM(department), ''),
            NULLIF(TRIM(designation), '')
          ) AS department_name
        FROM employees
        WHERE COALESCE(
          NULLIF(TRIM(department), ''),
          NULLIF(TRIM(designation), '')
        ) IS NOT NULL
        ORDER BY department_name ASC
      `);

    const [countRows]: any = await pool.query(
      `
          SELECT COUNT(*) AS totalItems
          FROM employees e

          LEFT JOIN attendance a
            ON a.employee_id = e.id
            AND a.attendance_date = ?

          ${whereSql}
        `,
      [date, ...filterValues],
    );

    const totalItems = Number(countRows[0]?.totalItems || 0);

    const totalPages = Math.ceil(totalItems / PAGE_SIZE);

    const currentPage =
      totalPages === 0 ? 1 : Math.min(requestedPage, totalPages);

    const offset = (currentPage - 1) * PAGE_SIZE;

    const [rows]: any = await pool.query(
      `
        SELECT
          e.id,
          e.employee_code,
          e.full_name,
          e.department,
          e.designation,
          e.profile_photo,

          COALESCE(
            NULLIF(TRIM(a.status), ''),
            'Not Marked'
          ) AS attendance_status,

          a.check_in,
          a.check_out,
          a.remarks

        FROM employees e

        LEFT JOIN attendance a
          ON a.employee_id = e.id
          AND a.attendance_date = ?

        ${whereSql}

        ORDER BY
          e.full_name ASC,
          e.id ASC

        LIMIT ? OFFSET ?
      `,
      [date, ...filterValues, PAGE_SIZE, offset],
    );

    const stats = statsRows[0] || {};

    return NextResponse.json(
      {
        status: "Success",
        data: rows,

        stats: {
          total: Number(stats.total || 0),
          present: Number(stats.present || 0),
          absent: Number(stats.absent || 0),
          halfDay: Number(stats.halfDay || 0),
          leave: Number(stats.leave_count || 0),
          notMarked: Number(stats.notMarked || 0),
        },

        departments: departmentRows
          .map((row: any) => row.department_name)
          .filter(Boolean),

        pagination: {
          currentPage,
          pageSize: PAGE_SIZE,
          totalItems,
          totalPages,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error: any) {
    console.error("GET Attendance API Error:", error);

    return NextResponse.json(
      {
        status: "Error",
        message: error.message || "Failed to fetch attendance.",
      },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
   const viewAuthorization =
    await requirePermissionApi(
      "attendance",
      "view",
    );

  if (!viewAuthorization.authorized) {
    return viewAuthorization.response;
  }

  let connection: any;
  try {
    const body = await req.json();
    const date = String(body.date || "").trim();

    const attendanceData = Array.isArray(body.attendanceData)
      ? body.attendanceData
      : [];

    if (!isValidDateValue(date) || attendanceData.length === 0) {
      return NextResponse.json(
        {
          status: "Error",
          message:
            "A valid date and at least one attendance record are required.",
        },
        { status: 400 },
      );
    }

    const today = getIndiaDate();
    if (date > today) {
      return NextResponse.json(
        {
          status: "Error",
          message:"Future attendance cannot be updated."},
        { status: 400 },
      );
    }

    if (date < today) {
      const editAuthorization =
        await requirePermissionApi(
          "attendance",
          "edit",
        );

      if (!editAuthorization.authorized) {
        return editAuthorization.response;
      }
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    let savedCount = 0;
    for (const employee of attendanceData) {
      const employeeId = Number.parseInt(String(employee.id), 10);

      if (!Number.isInteger(employeeId) || employeeId <= 0) {
        throw new Error("One or more employee IDs are invalid.");
      }

      const status = String(employee.status || "").trim();

      if (!allowedStatuses.has(status)) {
        throw new Error(
          `Invalid attendance status for employee ${employeeId}.`,
        );
      }

      const isWorking = status === "Present" || status === "Half Day";
      const checkIn = isWorking ? normalizeNullableTime(employee.in) : null;
      const checkOut = isWorking ? normalizeNullableTime(employee.out) : null;

      if (isWorking && (!checkIn || !checkOut)) {
        throw new Error(
          `Check-in and check-out are required for employee ${employeeId}.`,
        );
      }

      const remarks = String(employee.reason || "")
        .trim()
        .slice(0, 100);

      await connection.query(
        `
          INSERT INTO attendance (
            employee_id,
            attendance_date,
            status,
            check_in,
            check_out,
            remarks
          )
          VALUES (?, ?, ?, ?, ?, ?)

          ON DUPLICATE KEY UPDATE
            status = VALUES(status),
            check_in = VALUES(check_in),
            check_out = VALUES(check_out),
            remarks = VALUES(remarks)
        `,
        [employeeId, date, status, checkIn, checkOut, remarks || null],
      );

      savedCount += 1;
    }

    await connection.commit();

    return NextResponse.json({
      status: "Success",
      message: "Attendance saved successfully.",
      savedCount,
    });
  } catch (error: any) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("POST Attendance Rollback Error:", rollbackError);
      }
    }

    console.error("POST Attendance API Error:", error);

    return NextResponse.json(
      {
        status: "Error",
        message: error.message || "Failed to save attendance.",
      },
      { status: 500 },
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}