import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    employeeId: string;
  }>;
};

const getEmployeeId = async (context: RouteContext) => {
  const { employeeId: rawEmployeeId } = await context.params;
  return Number(rawEmployeeId);
};

const formatEmployee = (row: any) => ({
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
  try {
    const employeeId = await getEmployeeId(context);

    if (!Number.isInteger(employeeId) || employeeId <= 0) {
      return NextResponse.json(
        { success: false, error: "Invalid employee ID." },
        { status: 400 },
      );
    }

    const [rows]: any = await pool.query(
      `
        SELECT
          id,
          employee_code,
          full_name,
          email,
          DATE_FORMAT(dob, '%Y-%m-%d') AS dob,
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
          DATE_FORMAT(joining_date, '%Y-%m-%d') AS joining_date,
          notes,
          monthly_salary,
          profile_photo
        FROM employees
        WHERE id = ?
        LIMIT 1
      `,
      [employeeId],
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { success: false, error: "Employee not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      employee: formatEmployee(rows[0]),
    });
  } catch (error: any) {
    console.error("GET Employee Details Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to fetch employee details.",
      },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const employeeId = await getEmployeeId(context);

    if (!Number.isInteger(employeeId) || employeeId <= 0) {
      return NextResponse.json(
        { success: false, error: "Invalid employee ID." },
        { status: 400 },
      );
    }

    const data = await request.json();

    const fullName = String(data.fullName || "").trim();
    const email = String(data.email || "").trim();
    const dob = String(data.dob || "").trim() || null;
    const phoneNumber = String(data.phoneNumber || "").trim();
    const gender = String(data.gender || "").trim() || null;
    const emergencyContact = String(data.emergencyContact || "").trim() || null;
    const maritalStatus = String(data.maritalStatus || "").trim() || null;
    const address = String(data.address || "").trim() || null;
    const permanentAddress = String(data.permanentAddress || "").trim() || null;
    const department = String(data.department || "").trim();
    const designation = String(data.designation || "").trim();
    const employmentType = String(data.employmentType || "").trim();
    const shift = String(data.shift || "").trim();
    const reportingTo = String(data.reportingTo || "").trim() || null;
    const joiningDate = String(data.joiningDate || "").trim() || null;
    const notes = String(data.notes || "").trim() || null;
    const monthlySalary = Number(data.monthlySalary || 0);

    if (
      !fullName ||
      !email ||
      !phoneNumber ||
      !department ||
      !designation ||
      !employmentType ||
      !shift
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Name, email, phone, department, designation, employment type and shift are required.",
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

    const [existingRows]: any = await pool.query(
      `
        SELECT id
        FROM employees
        WHERE id = ?
        LIMIT 1
      `,
      [employeeId],
    );

    if (existingRows.length === 0) {
      return NextResponse.json(
        { success: false, error: "Employee not found." },
        { status: 404 },
      );
    }

    const [duplicateRows]: any = await pool.query(
      `
        SELECT id
        FROM employees
        WHERE id != ?
          AND (
            LOWER(email) = LOWER(?)
            OR phone_number = ?
          )
        LIMIT 1
      `,
      [employeeId, email, phoneNumber],
    );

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
          monthly_salary = ?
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
        employeeId,
      ],
    );

    return NextResponse.json({
      success: true,
      message: "Employee updated successfully.",
    });
  } catch (error: any) {
    console.error("PUT Employee Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to update employee.",
      },
      { status: 500 },
    );
  }
}