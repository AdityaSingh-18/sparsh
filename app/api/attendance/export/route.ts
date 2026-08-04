import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

import {
  requirePermissionApi,
} from "@/lib/auth/requirePermission";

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
    const id = searchParams.get("id");
    const month = searchParams.get("month");

    if (!id || !month) {
      return NextResponse.json(
        {
          success: false,
          error: "Employee ID and month are required",
        },
        { status: 400 },
      );
    }

    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      return NextResponse.json(
        {
          success: false,
          error: "Month must use YYYY-MM format",
        },
        { status: 400 },
      );
    }

    const employeeId = Number.parseInt(id, 10);

    if (!Number.isInteger(employeeId) || employeeId <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid employee ID",
        },
        { status: 400 },
      );
    }

    const [year, monthNumber] = month.split("-").map(Number);
    const startDate = `${month}-01`;
    const nextMonthDate = new Date(Date.UTC(year, monthNumber, 1))
      .toISOString()
      .slice(0, 10);

    const connection = await pool.getConnection();

    try {
      const [employeeRows]: any = await connection.query(
        `
          SELECT
            id,
            full_name,
            employee_code,
            department,
            designation,
            shift
          FROM employees
          WHERE id = ?
          LIMIT 1
        `,
        [employeeId],
      );

      const employee = employeeRows[0] || null;

      if (!employee) {
        return NextResponse.json(
          {
            success: false,
            error: "Employee not found",
          },
          { status: 404 },
        );
      }

      const [attendanceRows]: any = await connection.query(
        `
          SELECT
            attendance_date,
            status,
            check_in,
            check_out,
            remarks
          FROM attendance
          WHERE employee_id = ?
            AND attendance_date >= ?
            AND attendance_date < ?
          ORDER BY attendance_date DESC
        `,
        [employeeId, startDate, nextMonthDate],
      );

      return NextResponse.json({
        success: true,
        employee,
        data: attendanceRows,
      });
    } finally {
      connection.release();
    }
  } catch (error: any) {
    console.error("Export Attendance Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch attendance history for export",
      },
      { status: 500 },
    );
  }
}