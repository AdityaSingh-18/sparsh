import "server-only";

import type { RowDataPacket } from "mysql2";
import { NextResponse } from "next/server";

import { requirePermissionApi } from "@/lib/auth/requirePermission";
import { pool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const MAX_UPLOAD_ROWS = 1000;

type AttendanceStatus = "Present" | "Absent" | "Half Day" | "Leave";

type IncomingRow = {
  row?: unknown;
  employeeCode?: unknown;
  attendanceDate?: unknown;
  status?: unknown;
  checkIn?: unknown;
  checkOut?: unknown;
  reason?: unknown;
};

type EmployeeLookupRow = RowDataPacket & {
  id: number;
  employee_code: string;
  full_name: string;
};

type NormalizedRow = {
  row: number;
  employeeCode: string;
  attendanceDate: string;
  rawStatus: unknown;
  rawCheckIn: unknown;
  rawCheckOut: unknown;
  reason: string;
};

type ValidatedRow = {
  row: number;
  employeeCode: string;
  employeeId: number;
  employeeName: string;
  attendanceDate: string;
  status: AttendanceStatus;
  checkIn: string | null;
  checkOut: string | null;
  reason: string;
};

type SkippedRow = {
  row: number;
  employeeCode: string;
  attendanceDate: string;
  errors: string[];
};

const pad = (value: number) => String(value).padStart(2, "0");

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

const normalizeAttendanceDate = (value: unknown) => {
  const normalized = String(value ?? "").trim();

  const isoMatch = normalized.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);

  if (isoMatch) {
    return `${isoMatch[1]}-${pad(Number(isoMatch[2]))}-${pad(
      Number(isoMatch[3]),
    )}`;
  }

  const dayFirstMatch = normalized.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);

  if (dayFirstMatch) {
    return `${dayFirstMatch[3]}-${pad(Number(dayFirstMatch[2]))}-${pad(
      Number(dayFirstMatch[1]),
    )}`;
  }

  return normalized;
};

const isValidDateValue = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

const normalizeStatus = (value: unknown): AttendanceStatus | null => {
  const normalized = String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");

  if (normalized === "present") {
    return "Present";
  }

  if (normalized === "absent") {
    return "Absent";
  }

  if (normalized === "half day" || normalized === "halfday") {
    return "Half Day";
  }

  if (normalized === "leave") {
    return "Leave";
  }

  return null;
};

const parseTime = (value: unknown): string | null => {
  const normalized = String(value ?? "")
    .trim()
    .toUpperCase();

  if (!normalized || normalized === "—") {
    return null;
  }

  const twelveHourMatch = normalized.match(
    /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)$/,
  );

  if (twelveHourMatch) {
    let hours = Number(twelveHourMatch[1]);

    const minutes = Number(twelveHourMatch[2]);

    const seconds = Number(twelveHourMatch[3] || 0);

    const period = twelveHourMatch[4];

    if (hours < 1 || hours > 12 || minutes > 59 || seconds > 59) {
      return null;
    }

    if (hours === 12) {
      hours = 0;
    }

    if (period === "PM") {
      hours += 12;
    }

    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  const twentyFourHourMatch = normalized.match(
    /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/,
  );

  if (twentyFourHourMatch) {
    const hours = Number(twentyFourHourMatch[1]);

    const minutes = Number(twentyFourHourMatch[2]);

    const seconds = Number(twentyFourHourMatch[3] || 0);

    if (hours > 23 || minutes > 59 || seconds > 59) {
      return null;
    }

    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  return null;
};

const validateRows = async (
  incomingRows: IncomingRow[],
  canEditPreviousAttendance: boolean,
) => {
  const today = getIndiaDate();

  const normalizedRows: NormalizedRow[] = incomingRows.map((item, index) => {
    const suppliedRow = Number(item.row);

    return {
      row:
        Number.isInteger(suppliedRow) && suppliedRow > 0
          ? suppliedRow
          : index + 2,
      employeeCode: String(item.employeeCode ?? "").trim(),
      attendanceDate: normalizeAttendanceDate(item.attendanceDate),
      rawStatus: item.status,
      rawCheckIn: item.checkIn,
      rawCheckOut: item.checkOut,
      reason: String(item.reason ?? "")
        .trim()
        .slice(0, 100),
    };
  });

  const lookupRows = normalizedRows.filter((item) => {
    if (!item.employeeCode || !isValidDateValue(item.attendanceDate)) {
      return false;
    }

    return !(!canEditPreviousAttendance && item.attendanceDate < today);
  });

  const uniqueCodes = Array.from(
    new Set(lookupRows.map((item) => item.employeeCode.toLowerCase())),
  );

  const employeeMap = new Map<string, EmployeeLookupRow>();

  if (uniqueCodes.length > 0) {
    const placeholders = uniqueCodes.map(() => "?").join(", ");

    const [employeeRows] = await pool.query<EmployeeLookupRow[]>(
      `
          SELECT
            id,
            employee_code,
            full_name
          FROM employees
          WHERE LOWER(employee_code) IN (${placeholders})
        `,
      uniqueCodes,
    );

    for (const employee of employeeRows) {
      employeeMap.set(String(employee.employee_code).toLowerCase(), employee);
    }
  }

  const valid: ValidatedRow[] = [];

  const invalid: SkippedRow[] = [];

  const duplicates: SkippedRow[] = [];

  const ignoredPrevious: SkippedRow[] = [];

  /*
   * A key is registered only after a row passes
   * validation. Therefore an invalid first row
   * does not prevent a later valid row for the
   * same employee and date from being uploaded.
   */
  const acceptedKeys = new Set<string>();

  for (const item of normalizedRows) {
    const dateIsValid = isValidDateValue(item.attendanceDate);

    if (
      dateIsValid &&
      !canEditPreviousAttendance &&
      item.attendanceDate < today
    ) {
      ignoredPrevious.push({
        row: item.row,
        employeeCode: item.employeeCode,
        attendanceDate: item.attendanceDate,
        errors: ["Previous attendance requires edit permission"],
      });

      continue;
    }

    const errors: string[] = [];

    const normalizedCode = item.employeeCode.toLowerCase();

    if (!item.employeeCode) {
      errors.push("Employee ID is required");
    }

    if (!item.attendanceDate) {
      errors.push("Attendance Date is required");
    } else if (!dateIsValid) {
      errors.push("Attendance Date must use DD-MM-YYYY");
    } else if (item.attendanceDate > today) {
      errors.push("Future attendance cannot be uploaded");
    }

    const employee = employeeMap.get(normalizedCode);

    if (item.employeeCode && !employee) {
      errors.push("Employee ID was not found");
    }

    const status = normalizeStatus(item.rawStatus);

    if (!status) {
      errors.push("Status must be Present, Absent, Half Day or Leave");
    }

    const isWorking = status === "Present" || status === "Half Day";

    const checkIn = isWorking ? parseTime(item.rawCheckIn) : null;

    const checkOut = isWorking ? parseTime(item.rawCheckOut) : null;

    if (isWorking && !checkIn) {
      errors.push("A valid check-in time is required");
    }

    if (isWorking && !checkOut) {
      errors.push("A valid check-out time is required");
    }

    if (errors.length > 0 || !employee || !status) {
      invalid.push({
        row: item.row,
        employeeCode: item.employeeCode,
        attendanceDate: item.attendanceDate,
        errors,
      });

      continue;
    }

    /*
     * The same employee may appear many times as
     * long as each attendance date is different.
     * Only a repeated employee + date pair is a
     * duplicate.
     */
    const duplicateKey = `${normalizedCode}::${item.attendanceDate}`;

    if (acceptedKeys.has(duplicateKey)) {
      duplicates.push({
        row: item.row,
        employeeCode: item.employeeCode,
        attendanceDate: item.attendanceDate,
        errors: ["Duplicate employee and attendance date in file"],
      });

      continue;
    }

    acceptedKeys.add(duplicateKey);

    valid.push({
      row: item.row,
      employeeCode: String(employee.employee_code),
      employeeId: Number(employee.id),
      employeeName: String(employee.full_name),
      attendanceDate: item.attendanceDate,
      status,
      checkIn,
      checkOut,
      reason: item.reason,
    });
  }

  return {
    valid,
    invalid,
    duplicates,
    ignoredPrevious,
  };
};

export async function POST(request: Request) {
  const authorization = await requirePermissionApi("attendance", "view");

  if (!authorization.authorized) {
    return authorization.response;
  }

  const isAdmin = authorization.user.role === "admin";

  let canEditPreviousAttendance = isAdmin;

  if (!isAdmin) {
    const editAuthorization = await requirePermissionApi("attendance", "edit");

    canEditPreviousAttendance = editAuthorization.authorized;
  }

  let connection: Awaited<ReturnType<typeof pool.getConnection>> | undefined;

  try {
    const body = (await request.json()) as {
      mode?: unknown;
      rows?: unknown;
    };

    const mode = String(body.mode ?? "").trim();

    const rows = Array.isArray(body.rows) ? (body.rows as IncomingRow[]) : [];

    if (mode !== "preview" && mode !== "upload") {
      return NextResponse.json(
        {
          status: "Error",
          message: "Invalid attendance upload mode.",
        },
        { status: 400 },
      );
    }

    if (rows.length === 0) {
      return NextResponse.json(
        {
          status: "Error",
          message: "The attendance file does not contain any rows.",
        },
        { status: 400 },
      );
    }

    if (rows.length > MAX_UPLOAD_ROWS) {
      return NextResponse.json(
        {
          status: "Error",
          message: `A maximum of ${MAX_UPLOAD_ROWS} attendance rows can be uploaded at once.`,
        },
        { status: 400 },
      );
    }

    const validation = await validateRows(rows, canEditPreviousAttendance);

    const attendanceDates = Array.from(
      new Set(validation.valid.map((item) => item.attendanceDate)),
    ).sort();

    const preview = {
      total: rows.length,
      validCount: validation.valid.length,
      invalidCount: validation.invalid.length,
      duplicateCount: validation.duplicates.length,
      ignoredPreviousDateCount: validation.ignoredPrevious.length,
      attendanceDates,
      uploadable: validation.valid.map((item) => ({
        row: item.row,
        employeeCode: item.employeeCode,
        employeeName: item.employeeName,
        attendanceDate: item.attendanceDate,
        status: item.status,
        checkIn: item.checkIn,
        checkOut: item.checkOut,
        reason: item.reason,
      })),
      invalid: validation.invalid,
      duplicates: validation.duplicates,
      ignoredPrevious: validation.ignoredPrevious,
    };

    if (mode === "preview") {
      return NextResponse.json({
        status: "Success",
        message: "Attendance file validated.",
        preview,
      });
    }

    /*
     * Invalid, duplicate and disallowed previous
     * rows never block valid rows from uploading.
     */
    if (validation.valid.length === 0) {
      return NextResponse.json(
        {
          status: "Error",
          message: "There are no valid attendance rows to upload.",
          preview,
        },
        { status: 400 },
      );
    }

    connection = await pool.getConnection();

    await connection.beginTransaction();

    for (const item of validation.valid) {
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
            status =
              VALUES(status),
            check_in =
              VALUES(check_in),
            check_out =
              VALUES(check_out),
            remarks =
              VALUES(remarks)
        `,
        [
          item.employeeId,
          item.attendanceDate,
          item.status,
          item.checkIn,
          item.checkOut,
          item.reason || null,
        ],
      );
    }

    await connection.commit();

    const skippedCount =
      validation.invalid.length +
      validation.duplicates.length +
      validation.ignoredPrevious.length;

    return NextResponse.json({
      status: "Success",
      message: `${validation.valid.length} attendance record${
        validation.valid.length === 1 ? "" : "s"
      } uploaded successfully${
        skippedCount > 0
          ? `; ${skippedCount} row${
              skippedCount === 1 ? " was" : "s were"
            } skipped.`
          : "."
      }`,
      savedCount: validation.valid.length,
      invalidCount: validation.invalid.length,
      duplicateCount: validation.duplicates.length,
      ignoredPreviousDateCount: validation.ignoredPrevious.length,
      previousDateIgnored: validation.ignoredPrevious.length > 0,
    });
  } catch (error: unknown) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError: unknown) {
        console.error("Attendance upload rollback error:", rollbackError);
      }
    }

    console.error("Attendance upload API error:", error);

    return NextResponse.json(
      {
        status: "Error",
        message:
          error instanceof Error
            ? error.message
            : "Failed to upload attendance.",
      },
      { status: 500 },
    );
  } finally {
    connection?.release();
  }
}