import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

import { requirePermissionApi } from "@/lib/auth/requirePermission";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    employeeId: string;
  }>;
};

type EmployeeDetailsRow = {
  id: number | string;
  employee_code: string;
  full_name: string;
  email: string | null;
  dob: string | null;
  phone_number: string | null;
  gender: string | null;
  emergency_contact: string | null;
  marital_status: string | null;
  address: string | null;
  permanent_address: string | null;
  department: string | null;
  designation: string | null;
  employment_type: string | null;
  shift: string | null;
  reporting_to: string | null;
  joining_date: string | null;
  notes: string | null;
  monthly_salary: number | string | null;
  profile_photo: string | null;
};

type IdRow = {
  id: number | string;
};

type DeleteResult = {
  affectedRows: number;
};

const getEmployeeId = async (context: RouteContext) => {
  const { employeeId: rawEmployeeId } = await context.params;

  return Number(rawEmployeeId);
};

const getErrorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

const formatEmployee = (row: EmployeeDetailsRow) => ({
  id: Number(row.id),
  employeeCode: row.employee_code,
  fullName: row.full_name,
  email: row.email || "",
  dob: row.dob || "",
  phoneNumber: row.phone_number || "",
  gender: row.gender || "",
  emergencyContact: row.emergency_contact || "",
  maritalStatus: row.marital_status || "",
  address: row.address || "",
  permanentAddress: row.permanent_address || "",
  department: row.department || "",
  designation: row.designation || "",
  employmentType: row.employment_type || "",
  shift: row.shift || "",
  reportingTo: row.reporting_to || "",
  joiningDate: row.joining_date || "",
  notes: row.notes || "",
  monthlySalary: Number(row.monthly_salary || 0),
  profilePhoto: row.profile_photo || "",
});

export async function GET(_request: NextRequest, context: RouteContext) {
  const authorization = await requirePermissionApi("staff", "view");

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const employeeId = await getEmployeeId(context);

    if (!Number.isInteger(employeeId) || employeeId <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid employee ID.",
        },
        { status: 400 },
      );
    }

    const [employeeResult] = await pool.query(
      `
          SELECT
            id,
            employee_code,
            full_name,
            email,
            DATE_FORMAT(
              dob,
              '%Y-%m-%d'
            ) AS dob,
            phone_number,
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
            DATE_FORMAT(
              joining_date,
              '%Y-%m-%d'
            ) AS joining_date,
            notes,
            monthly_salary,
            profile_photo
          FROM employees
          WHERE id = ?
          LIMIT 1
        `,
      [employeeId],
    );

    const rows = employeeResult as EmployeeDetailsRow[];

    if (rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Employee not found.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      employee: formatEmployee(rows[0]),
    });
  } catch (error: unknown) {
    console.error("GET Employee Details Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: getErrorMessage(error, "Failed to fetch employee details."),
      },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const authorization = await requirePermissionApi("staff", "edit");

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const employeeId = await getEmployeeId(context);

    if (!Number.isInteger(employeeId) || employeeId <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid employee ID.",
        },
        { status: 400 },
      );
    }

    const data = await request.json();

    const fullName = String(data.fullName || "").trim();

    const email = String(data.email || "").trim();

    const dob = String(data.dob || "").trim();

    const phoneNumber = String(data.phoneNumber || "").trim();

    const gender = String(data.gender || "").trim();

    const emergencyContact = String(data.emergencyContact || "").trim() || null;

    const maritalStatus = String(data.maritalStatus || "").trim() || null;

    const address = String(data.address || "").trim();

    const permanentAddress = String(data.permanentAddress || "").trim() || null;

    const department = String(data.department || "").trim();

    const designation = String(data.designation || "").trim();

    const employmentType = String(data.employmentType || "").trim();

    const shift = String(data.shift || "").trim();

    const reportingTo = String(data.reportingTo || "").trim() || null;

    const joiningDate = String(data.joiningDate || "").trim();

    const notes = String(data.notes || "").trim() || null;

    const monthlySalaryText = String(data.monthlySalary ?? "").trim();

    const monthlySalary = Number(monthlySalaryText);

    /*
     * New CloudFront URL returned by
     * POST /api/staff/upload.
     *
     * null means "keep the existing
     * profile photo".
     */
    const profilePhoto = String(data.profilePhoto || "").trim() || null;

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
          error:
            "Name, email, date of birth, phone, gender, current address, department, designation, employment type, shift, joining date and monthly salary are required.",
        },
        { status: 400 },
      );
    }

    if (!Number.isFinite(monthlySalary) || monthlySalary < 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Monthly salary cannot be negative.",
        },
        { status: 400 },
      );
    }

    const [existingResult] = await pool.query(
      `
          SELECT id
          FROM employees
          WHERE id = ?
          LIMIT 1
        `,
      [employeeId],
    );

    const existingRows = existingResult as IdRow[];

    if (existingRows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Employee not found.",
        },
        { status: 404 },
      );
    }

    const [duplicateResult] = await pool.query(
      `
          SELECT id
          FROM employees
          WHERE id != ?
            AND (
              LOWER(email) =
                LOWER(?)
              OR phone_number = ?
            )
          LIMIT 1
        `,
      [employeeId, email, phoneNumber],
    );

    const duplicateRows = duplicateResult as IdRow[];

    if (duplicateRows.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Another employee already uses this email or phone number.",
        },
        { status: 409 },
      );
    }

    await pool.query(
      `
        UPDATE employees
        SET
          full_name = ?,
          email = ?,
          dob = ?,
          phone_number = ?,
          gender = ?,
          emergency_contact = ?,
          marital_status = ?,
          address = ?,
          permanent_address = ?,
          department = ?,
          designation = ?,
          employment_type = ?,
          shift = ?,
          reporting_to = ?,
          joining_date = ?,
          notes = ?,
          monthly_salary = ?,
          profile_photo =
            COALESCE(
              ?,
              profile_photo
            )
        WHERE id = ?
      `,
      [
        fullName,
        email,
        dob,
        phoneNumber,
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
        profilePhoto,
        employeeId,
      ],
    );

    return NextResponse.json({
      success: true,
      message: "Employee updated successfully.",
    });
  } catch (error: unknown) {
    console.error("PUT Employee Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: getErrorMessage(error, "Failed to update employee."),
      },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const authorization = await requirePermissionApi("staff", "delete");

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const employeeId = await getEmployeeId(context);

    if (!Number.isInteger(employeeId) || employeeId <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid employee ID.",
        },
        { status: 400 },
      );
    }

    const [deleteResult] = await pool.query(
      `
          DELETE FROM employees
          WHERE id = ?
        `,
      [employeeId],
    );

    const result = deleteResult as DeleteResult;

    if (result.affectedRows === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Employee not found.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Employee deleted successfully.",
    });
  } catch (error: unknown) {
    console.error("DELETE Employee Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: getErrorMessage(error, "Failed to delete employee."),
      },
      { status: 500 },
    );
  }
}