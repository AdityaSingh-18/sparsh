import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const PAGE_SIZE = 20;

type DatabaseValue = string | number;

type StatsRow = {
  totalEmployees: number | string;
  totalDepartments: number | string;
  fullTimeEmployees: number | string;
  joinedThisMonth: number | string;
  monthlyPayroll: number | string;
};

type CountRow = {
  totalItems: number | string;
};

type EmployeeRow = {
  id: number | string;
  employee_code: string;
  full_name: string;
  email: string | null;
  phone_number: string | null;
  department: string | null;
  designation: string | null;
  employment_type: string | null;
  shift: string | null;
  joining_date: string | null;
  monthly_salary: number | string | null;
  profile_photo: string | null;
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const requestedPage = Math.max(
      Number.parseInt(searchParams.get("page") || "1", 10) || 1,
      1,
    );

    const search = (searchParams.get("search") || "").trim();
    const department = searchParams.get("department") || "All";
    const employmentType = searchParams.get("employmentType") || "All";
    const shift = searchParams.get("shift") || "All";

    const conditions: string[] = [];
    const values: DatabaseValue[] = [];

    if (search) {
      const searchValue = `%${search}%`;

      conditions.push(`
        (
          e.employee_code LIKE ?
          OR e.full_name LIKE ?
          OR COALESCE(e.email, '') LIKE ?
          OR COALESCE(e.phone_number, '') LIKE ?
          OR COALESCE(e.department, '') LIKE ?
          OR COALESCE(e.designation, '') LIKE ?
        )
      `);

      values.push(
        searchValue,
        searchValue,
        searchValue,
        searchValue,
        searchValue,
        searchValue,
      );
    }

    if (department !== "All") {
      conditions.push("e.department = ?");
      values.push(department);
    }

    if (employmentType !== "All") {
      conditions.push("e.employment_type = ?");
      values.push(employmentType);
    }

    if (shift !== "All") {
      conditions.push("e.shift = ?");
      values.push(shift);
    }

    const whereSql =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    /*
     * Statistics now use the same filters as the employee list.
     * Therefore, the stat cards represent only the currently filtered data.
     */
    const [statsResult] = await pool.query(
      `
        SELECT
          COUNT(*) AS totalEmployees,

          COUNT(
            DISTINCT NULLIF(TRIM(e.department), '')
          ) AS totalDepartments,

          SUM(
            CASE
              WHEN LOWER(TRIM(COALESCE(e.employment_type, ''))) IN (
                'full time',
                'full-time'
              )
              THEN 1
              ELSE 0
            END
          ) AS fullTimeEmployees,

          SUM(
            CASE
              WHEN YEAR(e.joining_date) = YEAR(CURRENT_DATE())
                AND MONTH(e.joining_date) = MONTH(CURRENT_DATE())
              THEN 1
              ELSE 0
            END
          ) AS joinedThisMonth,

          COALESCE(SUM(e.monthly_salary), 0) AS monthlyPayroll
        FROM employees e
        ${whereSql}
      `,
      values,
    );

    const statsRows = statsResult as StatsRow[];

    const [countResult] = await pool.query(
      `
        SELECT COUNT(*) AS totalItems
        FROM employees e
        ${whereSql}
      `,
      values,
    );

    const countRows = countResult as CountRow[];

    const totalItems = Number(countRows[0]?.totalItems || 0);
    const totalPages = Math.ceil(totalItems / PAGE_SIZE);

    const currentPage =
      totalPages > 0 ? Math.min(requestedPage, totalPages) : 1;

    const offset = (currentPage - 1) * PAGE_SIZE;

    const [employeesResult] = await pool.query(
      `
        SELECT
          e.id,
          e.employee_code,
          e.full_name,
          e.email,
          e.phone_number,
          e.department,
          e.designation,
          e.employment_type,
          e.shift,
          DATE_FORMAT(e.joining_date, '%Y-%m-%d') AS joining_date,
          e.monthly_salary,
          e.profile_photo
        FROM employees e
        ${whereSql}
        ORDER BY e.id DESC
        LIMIT ? OFFSET ?
      `,
      [...values, PAGE_SIZE, offset],
    );

    const rows = employeesResult as EmployeeRow[];

    /*
     * These queries remain unfiltered so the dropdowns always contain
     * every available filter option.
     */
    const [departmentResult] = await pool.query(`
      SELECT DISTINCT department
      FROM employees
      WHERE department IS NOT NULL
        AND TRIM(department) != ''
      ORDER BY department ASC
    `);

    const departmentRows = departmentResult as Array<{
      department: string;
    }>;

    const [employmentTypeResult] = await pool.query(`
      SELECT DISTINCT employment_type
      FROM employees
      WHERE employment_type IS NOT NULL
        AND TRIM(employment_type) != ''
      ORDER BY employment_type ASC
    `);

    const employmentTypeRows = employmentTypeResult as Array<{
      employment_type: string;
    }>;

    const [shiftResult] = await pool.query(`
      SELECT DISTINCT shift
      FROM employees
      WHERE shift IS NOT NULL
        AND TRIM(shift) != ''
      ORDER BY shift ASC
    `);

    const shiftRows = shiftResult as Array<{
      shift: string;
    }>;

    const stats = statsRows[0];

    return NextResponse.json(
      {
        success: true,

        data: rows.map((row) => ({
          id: Number(row.id),
          employeeCode: row.employee_code,
          fullName: row.full_name,
          email: row.email || "",
          phoneNumber: row.phone_number || "",
          department: row.department || "—",
          designation: row.designation || "—",
          employmentType: row.employment_type || "—",
          shift: row.shift || "—",
          joiningDate: row.joining_date,
          monthlySalary: Number(row.monthly_salary || 0),
          profilePhoto: row.profile_photo || "",
        })),

        stats: {
          totalEmployees: Number(stats?.totalEmployees || 0),
          totalDepartments: Number(stats?.totalDepartments || 0),
          fullTimeEmployees: Number(stats?.fullTimeEmployees || 0),
          joinedThisMonth: Number(stats?.joinedThisMonth || 0),
          monthlyPayroll: Number(stats?.monthlyPayroll || 0),
        },

        pagination: {
          currentPage,
          pageSize: PAGE_SIZE,
          totalItems,
          totalPages,
        },

        filters: {
          departments: departmentRows.map((row) => row.department),
          employmentTypes: employmentTypeRows.map(
            (row) => row.employment_type,
          ),
          shifts: shiftRows.map((row) => row.shift),
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error: unknown) {
    console.error("GET Staff Management Error:", error);

    const message =
      error instanceof Error ? error.message : "Failed to fetch employees.";

    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 },
    );
  }
}