import type {
  ResultSetHeader,
  RowDataPacket,
} from "mysql2";
import {
  NextRequest,
  NextResponse,
} from "next/server";

import { pool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type EmployeeCodeRow = RowDataPacket & {
  employee_code: string | null;
};

type DuplicateEmployeeRow =
  RowDataPacket & {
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

const cleanText = (value: unknown) =>
  String(value ?? "").trim();

const cleanOptionalText = (
  value: unknown,
) => {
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

const isValidProfilePhotoUrl = (
  value: string | null,
) => {
  if (!value) return true;

  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" ||
      url.protocol === "http:"
    );
  } catch {
    return false;
  }
};

export async function GET() {
  try {
    /*
     * Attendance uses this endpoint and expects
     * a plain employee array rather than the
     * paginated staff-management response.
     */
    const [rows] = await pool.query(`
      SELECT
        id,
        employee_code,
        full_name,
        designation
      FROM employees
      ORDER BY full_name ASC
    `);

    return NextResponse.json(rows);
  } catch (error: unknown) {
    console.error(
      "GET Employees Error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Error fetching employees.",
      },
      { status: 500 },
    );
  }
}

export async function POST(
  request: NextRequest,
) {
  let connection;

  try {
    const body =
      (await request.json()) as
        CreateEmployeeBody;

    const fullName = cleanText(
      body.fullName,
    );
    const email = cleanText(
      body.email,
    );
    const dob = cleanOptionalText(
      body.dob,
    );
    const phoneNumber = cleanText(
      body.phoneNumber,
    );
    const gender = cleanOptionalText(
      body.gender,
    );
    const emergencyContact =
      cleanOptionalText(
        body.emergencyContact,
      );
    const maritalStatus =
      cleanOptionalText(
        body.maritalStatus,
      );
    const address = cleanOptionalText(
      body.address,
    );
    const permanentAddress =
      cleanOptionalText(
        body.permanentAddress,
      );
    const department = cleanText(
      body.department,
    );
    const designation = cleanText(
      body.designation,
    );
    const employmentType = cleanText(
      body.employmentType,
    );
    const shift = cleanText(
      body.shift,
    );
    const reportingTo =
      cleanOptionalText(
        body.reportingTo,
      );
    const joiningDate = cleanText(
      body.joiningDate,
    );
    const notes = cleanOptionalText(
      body.notes,
    );
    const profilePhoto =
      cleanOptionalText(
        body.profilePhoto,
      );
    const monthlySalary = Number(
      body.monthlySalary || 0,
    );

    if (
      !fullName ||
      !email ||
      !phoneNumber ||
      !department ||
      !designation ||
      !employmentType ||
      !shift ||
      !joiningDate
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Name, email, phone, department, designation, employment type, shift and joining date are required.",
        },
        { status: 400 },
      );
    }

    if (
      !Number.isFinite(monthlySalary) ||
      monthlySalary < 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Monthly salary cannot be negative.",
        },
        { status: 400 },
      );
    }

    const today = getToday();

    if (dob && dob > today) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Date of birth cannot be in the future.",
        },
        { status: 400 },
      );
    }

    if (joiningDate > today) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Joining date cannot be in the future.",
        },
        { status: 400 },
      );
    }

    if (
      !isValidProfilePhotoUrl(
        profilePhoto,
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Profile photo URL is invalid.",
        },
        { status: 400 },
      );
    }

    connection =
      await pool.getConnection();

    await connection.beginTransaction();

    const [duplicateRows] =
      await connection.execute<
        DuplicateEmployeeRow[]
      >(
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
          message:
            "An employee already uses this email or phone number.",
        },
        { status: 409 },
      );
    }

    const currentYear =
      getCurrentYear();
    const codePrefix =
      `EMP-${currentYear}-`;

    const [codeRows] =
      await connection.execute<
        EmployeeCodeRow[]
      >(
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
      const lastCode = String(
        codeRows[0].employee_code || "",
      );

      const lastSequence =
        Number.parseInt(
          lastCode
            .split("-")
            .at(-1) || "0",
          10,
        ) || 0;

      nextSequence =
        lastSequence + 1;
    }

    const employeeCode =
      `${codePrefix}` +
      String(nextSequence).padStart(
        3,
        "0",
      );

    const [insertResult] =
      await connection.execute<
        ResultSetHeader
      >(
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
        message:
          "Employee added successfully.",
        employeeId: Number(
          insertResult.insertId,
        ),
        employeeCode,
        profilePhoto:
          profilePhoto || "",
      },
      { status: 201 },
    );
  } catch (error: any) {
    if (connection) {
      try {
        await connection.rollback();
      } catch(err: any) {
        console.log(err);
      }
    }

    console.error(
      "POST Employee Error:",
      error,
    );

    const duplicateEntry =
      error?.code === "ER_DUP_ENTRY";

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
        status: duplicateEntry
          ? 409
          : 500,
      },
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}