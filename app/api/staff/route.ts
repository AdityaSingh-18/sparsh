import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { NextRequest, NextResponse } from "next/server";

import { pool } from "@/lib/db";

export const runtime = "nodejs";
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

type EmployeeCodeRow = RowDataPacket & {
  employee_code: string | null;
};

type DuplicateEmployeeRow = RowDataPacket & {
  id: number;
};

type CreateEmployeeBody = {
  fullName?: unknown;
  email?: unknown;
  dob?: unknown;
  phoneNumber?: unknown;
  gender?: unknown;
  emergencyContact?: unknown;
  maritalStatus?: unknown;
  address?: unknown;
  permanentAddress?: unknown;
  department?: unknown;
  designation?: unknown;
  employmentType?: unknown;
  shift?: unknown;
  reportingTo?: unknown;
  joiningDate?: unknown;
  notes?: unknown;
  monthlySalary?: unknown;
  profilePhoto?: unknown;
};

const cleanText = (value: unknown) => String(value ?? "").trim();

const cleanOptionalText = (value: unknown) => {
  const text = cleanText(value);
  return text || null;
};

const getToday = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const getCurrentYear = () =>
  new Intl.DateTimeFormat("en", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
  }).format(new Date());

const isValidProfilePhotoUrl = (value: string | null) => {
  if (!value) return true;

  try {
    const url = new URL(value);

    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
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

    const [statsResult] = await pool.query(
      `
          SELECT
            COUNT(*) AS totalEmployees,

            COUNT(
              DISTINCT NULLIF(
                TRIM(e.department),
                ''
              )
            ) AS totalDepartments,

            SUM(
              CASE
                WHEN LOWER(
                  TRIM(
                    COALESCE(
                      e.employment_type,
                      ''
                    )
                  )
                ) IN (
                  'full time',
                  'full-time'
                )
                THEN 1
                ELSE 0
              END
            ) AS fullTimeEmployees,

            SUM(
              CASE
                WHEN YEAR(e.joining_date) =
                  YEAR(CURRENT_DATE())
                  AND MONTH(e.joining_date) =
                  MONTH(CURRENT_DATE())
                THEN 1
                ELSE 0
              END
            ) AS joinedThisMonth,

            COALESCE(
              SUM(e.monthly_salary),
              0
            ) AS monthlyPayroll

          FROM employees e
          ${whereSql}
        `,
      values,
    );

    const statsRows = statsResult as StatsRow[];

    const [countResult] = await pool.query(
      `
          SELECT
            COUNT(*) AS totalItems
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
            DATE_FORMAT(
              e.joining_date,
              '%Y-%m-%d'
            ) AS joining_date,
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

    const [departmentResult] = await pool.query(`
        SELECT DISTINCT
          department
        FROM employees
        WHERE department IS NOT NULL
          AND TRIM(department) != ''
        ORDER BY department ASC
      `);

    const departmentRows = departmentResult as Array<{
      department: string;
    }>;

    const [employmentTypeResult] = await pool.query(`
        SELECT DISTINCT
          employment_type
        FROM employees
        WHERE employment_type IS NOT NULL
          AND TRIM(employment_type) != ''
        ORDER BY employment_type ASC
      `);

    const employmentTypeRows = employmentTypeResult as Array<{
      employment_type: string;
    }>;

    const [shiftResult] = await pool.query(`
        SELECT DISTINCT
          shift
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

          employmentTypes: employmentTypeRows.map((row) => row.employment_type),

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

export async function POST(request: NextRequest) {
  let connection;

  try {
    const body = (await request.json()) as CreateEmployeeBody;
    const fullName = cleanText(body.fullName);
    const email = cleanText(body.email);
    const dob = cleanText(body.dob);
    const phoneNumber = cleanText(body.phoneNumber);
    const gender = cleanText(body.gender);
    const emergencyContact = cleanOptionalText(body.emergencyContact);
    const maritalStatus = cleanOptionalText(body.maritalStatus);
    const address = cleanText(body.address);
    const permanentAddress = cleanOptionalText(body.permanentAddress);
    const department = cleanText(body.department);
    const designation = cleanText(body.designation);
    const employmentType = cleanText(body.employmentType);
    const shift = cleanText(body.shift);
    const reportingTo = cleanOptionalText(body.reportingTo);
    const joiningDate = cleanText(body.joiningDate);
    const notes = cleanOptionalText(body.notes);
    const profilePhoto = cleanOptionalText(body.profilePhoto);
    const monthlySalaryText = cleanText(body.monthlySalary);
    const monthlySalary = Number(monthlySalaryText);

    if (
      !fullName ||
      !email ||
      !dob ||
      !phoneNumber ||
      !gender ||
      !address ||
      !department ||
      !designation ||
      !employmentType ||
      !shift ||
      !joiningDate ||
      !monthlySalaryText
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Name, email, date of birth, phone, gender, current address, department, designation, employment type, shift, joining date and monthly salary are required.",
        },
        { status: 400 },
      );
    }

    if (!Number.isFinite(monthlySalary) || monthlySalary < 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Monthly salary cannot be negative.",
        },
        { status: 400 },
      );
    }

    const today = getToday();

    if (dob > today) {
      return NextResponse.json(
        {
          success: false,
          message: "Date of birth cannot be in the future.",
        },
        { status: 400 },
      );
    }

    if (joiningDate > today) {
      return NextResponse.json(
        {
          success: false,
          message: "Joining date cannot be in the future.",
        },
        { status: 400 },
      );
    }

    if (!isValidProfilePhotoUrl(profilePhoto)) {
      return NextResponse.json(
        {
          success: false,
          message: "Profile photo URL is invalid.",
        },
        { status: 400 },
      );
    }

    connection = await pool.getConnection();

    await connection.beginTransaction();

    const [duplicateRows] = await connection.execute<DuplicateEmployeeRow[]>(
      `
          SELECT id
          FROM employees
          WHERE
            LOWER(email) = LOWER(?)
            OR phone_number = ?
          LIMIT 1
        `,
      [email, phoneNumber],
    );

    if (duplicateRows.length > 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          message: "An employee already uses this email or phone number.",
        },
        { status: 409 },
      );
    }

    const currentYear = getCurrentYear();

    const codePrefix = `EMP-${currentYear}-`;

    const [codeRows] = await connection.execute<EmployeeCodeRow[]>(
      `
          SELECT employee_code
          FROM employees
          WHERE employee_code LIKE ?
          ORDER BY id DESC
          LIMIT 1
          FOR UPDATE
        `,
      [`${codePrefix}%`],
    );

    let nextSequence = 1;

    if (codeRows.length > 0) {
      const lastCode = String(codeRows[0].employee_code || "");

      const lastSequence =
        Number.parseInt(lastCode.split("-").at(-1) || "0", 10) || 0;

      nextSequence = lastSequence + 1;
    }

    const employeeCode =
      `${codePrefix}` + String(nextSequence).padStart(3, "0");

    const [insertResult] = await connection.execute<ResultSetHeader>(
      `
          INSERT INTO employees
          (
            employee_code,
            full_name,
            email,
            dob,
            phone_number,
            profile_photo,
            gender,
            emergency_contact,
            marital_status,
            address,
            permanent_address,
            department,
            designation,
            employment_type,
            shift,
            reporting_to,
            joining_date,
            notes,
            monthly_salary
          )
          VALUES (
            ?, ?, ?, ?, ?, ?, ?, ?, ?,
            ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
          )
        `,
      [
        employeeCode,
        fullName,
        email,
        dob,
        phoneNumber,
        profilePhoto,
        gender,
        emergencyContact,
        maritalStatus,
        address,
        permanentAddress,
        department,
        designation,
        employmentType,
        shift,
        reportingTo,
        joiningDate,
        notes,
        monthlySalary,
      ],
    );

    await connection.commit();

    return NextResponse.json(
      {
        success: true,
        message: "Employee added successfully.",
        employeeId: Number(insertResult.insertId),
        employeeCode,
        profilePhoto: profilePhoto || "",
      },
      { status: 201 },
    );
  } catch (error: unknown) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError: unknown) {
        console.error("POST Employee Rollback Error:", rollbackError);
      }
    }

    console.error("POST Employee Error:", error);

    const duplicateEntry =
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ER_DUP_ENTRY";

    return NextResponse.json(
      {
        success: false,
        message: duplicateEntry
          ? "Employee code, email or phone number already exists."
          : error instanceof Error
            ? error.message
            : "Failed to add employee.",
      },
      {
        status: duplicateEntry ? 409 : 500,
      },
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}