"use client";

import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import * as XLSX from "xlsx";

import { showToast } from "../../ui/Toast";

type AttendanceStatus = "Present" | "Absent" | "Half Day" | "Leave";

type ParsedAttendanceRow = {
  row: number;
  employeeCode: string;
  attendanceDate: string;
  status: string;
  checkIn: string;
  checkOut: string;
  reason: string;
};

type UploadableAttendanceRow = {
  row: number;
  employeeCode: string;
  employeeName: string;
  attendanceDate: string;
  status: AttendanceStatus;
  checkIn: string | null;
  checkOut: string | null;
  reason: string;
};

type InvalidAttendanceRow = {
  row: number;
  employeeCode: string;
  attendanceDate: string;
  errors: string[];
};

type UploadAttendancePreview = {
  total: number;
  validCount: number;
  invalidCount: number;
  duplicateCount: number;
  ignoredPreviousDateCount: number;
  attendanceDates: string[];
  uploadable: UploadableAttendanceRow[];
  invalid: InvalidAttendanceRow[];
  duplicates: InvalidAttendanceRow[];
  ignoredPrevious: InvalidAttendanceRow[];
};

type UploadAttendanceResponse = {
  status?: "Success" | "Error";
  message?: string;
  preview?: UploadAttendancePreview;
  savedCount?: number;
  previousDateIgnored?: boolean;
  invalidCount?: number;
  duplicateCount?: number;
  ignoredPreviousDateCount?: number;
};

type UploadAttendanceModalProps = {
  onClose: () => void;
  onUploaded: (result: { previousDateIgnored: boolean }) => void;
};

const HEADER_ALIASES = {
  employeeCode: [
    "employee id",
    "employee code",
    "employee_id",
    "employee_code",
    "employeeid",
    "employeecode",
    "id",
  ],
  attendanceDate: [
    "attendance date",
    "attendance_date",
    "date",
    "attendance day",
  ],
  status: ["status", "attendance status", "attendance_status"],
  checkIn: ["check in", "check-in", "check_in", "checkin", "in"],
  checkOut: ["check out", "check-out", "check_out", "checkout", "out"],
  reason: ["reason", "remarks", "remark", "note", "reason / note"],
} as const;

const normalizeHeader = (value: unknown) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

const getCellValue = (
  row: Record<string, unknown>,
  aliases: readonly string[],
) => {
  const entries = Object.entries(row);

  for (const alias of aliases) {
    const match = entries.find(
      ([key]) => normalizeHeader(key) === normalizeHeader(alias),
    );

    if (match) {
      return match[1];
    }
  }

  return "";
};

const pad = (value: number) => String(value).padStart(2, "0");

const getTodayIndia = () => {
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

const formatExcelDate = (value: unknown) => {
  if (value === null || value === undefined || value === "") {
    return "";
  }

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return `${value.getFullYear()}-${pad(
      value.getMonth() + 1,
    )}-${pad(value.getDate())}`;
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    const parsed = XLSX.SSF.parse_date_code(value);

    if (parsed) {
      return `${parsed.y}-${pad(parsed.m)}-${pad(parsed.d)}`;
    }
  }

  const normalized = String(value).trim();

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

const formatExcelTime = (value: unknown) => {
  if (value === null || value === undefined || value === "") {
    return "";
  }

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    const dayFraction = ((value % 1) + 1) % 1;

    const totalMinutes = Math.round(dayFraction * 24 * 60) % (24 * 60);

    const hours = Math.floor(totalMinutes / 60);

    const minutes = totalMinutes % 60;

    const period = hours >= 12 ? "PM" : "AM";

    const displayHour = hours % 12 || 12;

    return `${pad(displayHour)}:${pad(minutes)} ${period}`;
  }

  return String(value).trim();
};

const formatDisplayDate = (value: string) => {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (!match) {
    return value;
  }

  return `${match[3]}-${match[2]}-${match[1]}`;
};

type SkippedRowsTableProps = {
  title: string;
  rows: InvalidAttendanceRow[];
  tone: "red" | "amber" | "orange";
};

const skippedTableStyles = {
  red: {
    border: "border-red-100",
    header: "border-red-100 bg-red-50/60",
    icon: "text-red-500",
    title: "text-red-700",
    error: "text-red-600",
  },
  amber: {
    border: "border-amber-100",
    header: "border-amber-100 bg-amber-50/60",
    icon: "text-amber-500",
    title: "text-amber-700",
    error: "text-amber-700",
  },
  orange: {
    border: "border-orange-100",
    header: "border-orange-100 bg-orange-50/60",
    icon: "text-orange-500",
    title: "text-orange-700",
    error: "text-orange-700",
  },
} as const;

function SkippedRowsTable({ title, rows, tone }: SkippedRowsTableProps) {
  const styles = skippedTableStyles[tone];

  return (
    <div className={`overflow-hidden rounded-xl border ${styles.border}`}>
      <div
        className={`flex items-center gap-2 border-b px-4 py-3 ${styles.header}`}
      >
        <AlertCircle size={17} className={styles.icon} />

        <p className={`text-sm font-bold ${styles.title}`}>{title}</p>
      </div>

      <div className="max-h-64 overflow-auto">
        <table className="w-full min-w-[700px] text-sm">
          <thead className="sticky top-0 bg-white">
            <tr>
              <th className="border-b border-gray-100 px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Row
              </th>

              <th className="border-b border-gray-100 px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Employee ID
              </th>

              <th className="border-b border-gray-100 px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Attendance Date
              </th>

              <th className="border-b border-gray-100 px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Reason
              </th>
            </tr>
          </thead>

          <tbody>
            {rows.map((item) => (
              <tr
                key={`${title}-${item.row}-${item.employeeCode}-${item.attendanceDate}`}
                className="border-b border-gray-50 last:border-b-0"
              >
                <td className="px-4 py-3 font-semibold text-gray-600">
                  {item.row}
                </td>

                <td className="px-4 py-3 font-semibold text-[#334155]">
                  {item.employeeCode || "—"}
                </td>

                <td className="px-4 py-3 text-gray-600">
                  {item.attendanceDate
                    ? formatDisplayDate(item.attendanceDate)
                    : "—"}
                </td>

                <td className={`px-4 py-3 ${styles.error}`}>
                  {item.errors.join(", ")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const readJsonResponse = async (
  response: Response,
): Promise<UploadAttendanceResponse> => {
  const responseText = await response.text();

  if (!responseText) {
    throw new Error(
      `The attendance upload API returned an empty response (${response.status}).`,
    );
  }

  try {
    return JSON.parse(responseText) as UploadAttendanceResponse;
  } catch {
    console.error("Invalid attendance upload response:", responseText);

    throw new Error(
      `The attendance upload API returned an invalid response (${response.status}).`,
    );
  }
};

export default function UploadAttendanceModal({
  onClose,
  onUploaded,
}: UploadAttendanceModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);

  const [preview, setPreview] = useState<UploadAttendancePreview | null>(null);

  const [isPreviewing, setIsPreviewing] = useState(false);

  const [isUploading, setIsUploading] = useState(false);

  const busy = isPreviewing || isUploading;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;

      document.removeEventListener("keydown", handleEscape);
    };
  }, [busy, onClose]);

  const fileSize = useMemo(() => {
    if (!file) {
      return "";
    }

    if (file.size < 1024 * 1024) {
      return `${Math.max(1, Math.round(file.size / 1024))} KB`;
    }

    return `${(file.size / (1024 * 1024)).toFixed(1)} MB`;
  }, [file]);

  const parseWorkbook = async (
    selectedFile: File,
  ): Promise<ParsedAttendanceRow[]> => {
    const workbook = XLSX.read(await selectedFile.arrayBuffer(), {
      type: "array",
      cellDates: false,
    });

    const firstSheetName = workbook.SheetNames[0];

    if (!firstSheetName) {
      throw new Error("The selected Excel file does not contain a worksheet.");
    }

    const sheet = workbook.Sheets[firstSheetName];

    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
      defval: "",
      raw: true,
    });

    if (rows.length === 0) {
      throw new Error(
        "The selected Excel sheet does not contain attendance rows.",
      );
    }

    return rows.map((row, index) => ({
      row: index + 2,
      employeeCode: String(
        getCellValue(row, HEADER_ALIASES.employeeCode),
      ).trim(),
      attendanceDate: formatExcelDate(
        getCellValue(row, HEADER_ALIASES.attendanceDate),
      ),
      status: String(getCellValue(row, HEADER_ALIASES.status)).trim(),
      checkIn: formatExcelTime(getCellValue(row, HEADER_ALIASES.checkIn)),
      checkOut: formatExcelTime(getCellValue(row, HEADER_ALIASES.checkOut)),
      reason: String(getCellValue(row, HEADER_ALIASES.reason))
        .trim()
        .slice(0, 100),
    }));
  };

  const requestPreview = async (rows: ParsedAttendanceRow[]) => {
    const response = await fetch("/api/attendance/upload", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        mode: "preview",
        rows,
      }),
    });

    const result = await readJsonResponse(response);

    if (!response.ok || result.status !== "Success" || !result.preview) {
      throw new Error(result.message || "Failed to validate attendance file.");
    }

    setPreview(result.preview);
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const selectedFile = event.target.files?.[0];

    event.target.value = "";

    if (!selectedFile) {
      return;
    }

    const extension = selectedFile.name.split(".").pop()?.toLowerCase();

    if (extension !== "xls" && extension !== "xlsx") {
      showToast("Select an .xls or .xlsx attendance file.", "error");

      return;
    }

    setFile(selectedFile);
    setPreview(null);
    setIsPreviewing(true);

    try {
      const rows = await parseWorkbook(selectedFile);

      await requestPreview(rows);
    } catch (error) {
      console.error("Attendance Excel preview error:", error);

      setFile(null);
      setPreview(null);

      showToast(
        error instanceof Error
          ? error.message
          : "Failed to validate attendance file.",
        "error",
      );
    } finally {
      setIsPreviewing(false);
    }
  };

  const handleUpload = async () => {
    if (!preview?.uploadable.length) {
      showToast("There are no valid attendance rows to upload.", "error");

      return;
    }

    setIsUploading(true);

    try {
      const response = await fetch("/api/attendance/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mode: "upload",
          rows: preview.uploadable,
        }),
      });

      const result = await readJsonResponse(response);

      if (!response.ok || result.status !== "Success") {
        throw new Error(result.message || "Failed to upload attendance.");
      }

      showToast(
        result.message ||
          `${result.savedCount || preview.validCount} attendance records uploaded.`,
        "success",
      );

      const invalidCount = preview.invalidCount;

      const duplicateCount = preview.duplicateCount;

      const ignoredPreviousDateCount = preview.ignoredPreviousDateCount;

      const skippedParts: string[] = [];

      if (invalidCount > 0) {
        skippedParts.push(`${invalidCount} invalid`);
      }

      if (duplicateCount > 0) {
        skippedParts.push(`${duplicateCount} duplicate`);
      }

      if (ignoredPreviousDateCount > 0) {
        skippedParts.push(`${ignoredPreviousDateCount} previous-date`);
      }

      if (skippedParts.length > 0) {
        showToast(
          `${skippedParts.join(", ")} attendance row${
            invalidCount + duplicateCount + ignoredPreviousDateCount === 1
              ? " was"
              : "s were"
          } skipped and not uploaded.`,
          "error",
        );
      }

      onUploaded({
        previousDateIgnored: ignoredPreviousDateCount > 0,
      });

      onClose();
    } catch (error) {
      console.error("Attendance Excel upload error:", error);

      showToast(
        error instanceof Error ? error.message : "Failed to upload attendance.",
        "error",
      );
    } finally {
      setIsUploading(false);
    }
  };

  const downloadTemplate = () => {
    const today = formatDisplayDate(getTodayIndia());

    const worksheet = XLSX.utils.aoa_to_sheet([
      [
        "Employee ID",
        "Attendance Date",
        "Status",
        "Check In",
        "Check Out",
        "Reason",
      ],
      ["EMP001", today, "Present", "09:00 AM", "06:00 PM", ""],
      ["EMP002", today, "Absent", "", "", "Medical leave"],
      ["EMP003", today, "Half Day", "09:00 AM", "01:30 PM", "Personal work"],
    ]);

    worksheet["!cols"] = [
      { wch: 18 },
      { wch: 18 },
      { wch: 18 },
      { wch: 16 },
      { wch: 16 },
      { wch: 30 },
    ];

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Attendance");

    XLSX.writeFile(workbook, "attendance-upload-template.xlsx");
  };

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Upload attendance Excel file"
    >
      <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-100 bg-white px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Bulk Attendance
            </p>

            <h2 className="mt-0.5 truncate font-serif text-lg font-bold text-[#0F2C23] sm:text-xl">
              Upload Attendance Excel
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close attendance upload"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto bg-[#f8faf9]">
          <div className="space-y-5 p-4 sm:p-6 lg:p-7">
            <section className="relative overflow-hidden rounded-2xl bg-[#0F2C23] p-5 shadow-sm sm:p-6">
              <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full border-[28px] border-white/5" />

              <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-[#d6bd93]">
                    <FileSpreadsheet size={26} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#d6bd93]">
                      Excel import
                    </p>

                    <h3 className="mt-1 font-serif text-xl font-bold text-white">
                      Mark multiple dates together
                    </h3>

                    <p className="mt-1 text-sm text-white/60">
                      Each row provides its own employee ID and attendance date.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                  <CalendarDays size={18} className="shrink-0 text-[#d6bd93]" />

                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/45">
                      Date source
                    </p>

                    <p className="mt-0.5 text-xs font-semibold text-white">
                      Attendance Date column
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
              <div className="flex flex-col gap-3 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-bold text-[#0F2C23]">
                    Select attendance file
                  </h3>

                  <p className="mt-0.5 text-xs text-gray-400">
                    Supported formats: .xls and .xlsx
                  </p>
                </div>

                <button
                  type="button"
                  onClick={downloadTemplate}
                  disabled={busy}
                  className="flex w-fit items-center gap-2 rounded-lg border border-[#b89565]/30 bg-[#f8f3eb] px-3.5 py-2 text-xs font-semibold text-[#8c6b3f] transition-colors hover:border-[#b89565] disabled:opacity-50"
                >
                  <Download size={15} />
                  Download Template
                </button>
              </div>

              <div className="p-5 sm:p-6">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  disabled={busy}
                  className="flex min-h-48 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-[#f8faf9] px-5 py-8 text-center transition-colors hover:border-[#b89565]/60 hover:bg-[#fbf8f3] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#b89565] shadow-sm">
                    {isPreviewing ? (
                      <Loader2 size={25} className="animate-spin" />
                    ) : (
                      <Upload size={25} />
                    )}
                  </div>

                  <p className="mt-4 text-sm font-bold text-[#334155]">
                    {isPreviewing
                      ? "Validating attendance file..."
                      : file
                        ? file.name
                        : "Choose an Excel attendance file"}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    {file ? fileSize : "Click here to browse your computer"}
                  </p>
                </button>

                <input
                  ref={inputRef}
                  type="file"
                  accept=".xls,.xlsx"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div className="mt-4 rounded-xl border border-gray-100 bg-[#f8faf9] p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
                    Excel columns
                  </p>

                  <p className="mt-2 text-sm leading-6 text-gray-600">
                    <span className="font-semibold text-[#334155]">
                      Required:
                    </span>{" "}
                    Employee ID, Attendance Date and Status.{" "}
                    <span className="font-semibold text-[#334155]">
                      Required for Present/Half Day:
                    </span>{" "}
                    Check In and Check Out. Reason is optional.
                  </p>

                  <p className="mt-2 text-xs text-gray-400">
                    Use DD-MM-YYYY for dates, for example 06-08-2026. Allowed
                    statuses: Present, Absent, Half Day and Leave.
                  </p>
                </div>
              </div>
            </section>

            {preview && (
              <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                <div className="border-b border-gray-100 px-5 py-4">
                  <h3 className="font-bold text-[#0F2C23]">Upload Preview</h3>

                  <p className="mt-0.5 text-xs text-gray-400">
                    Review the validated rows before saving attendance.
                  </p>
                </div>

                <div className="space-y-5 p-5 sm:p-6">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    <div className="rounded-xl border border-gray-100 bg-[#f8faf9] p-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        Total Rows
                      </p>

                      <p className="mt-1.5 text-xl font-bold text-[#0F2C23]">
                        {preview.total}
                      </p>
                    </div>

                    <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-500">
                        Valid
                      </p>

                      <p className="mt-1.5 text-xl font-bold text-emerald-700">
                        {preview.validCount}
                      </p>
                    </div>

                    <div className="rounded-xl border border-red-100 bg-red-50/60 p-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-red-500">
                        Invalid
                      </p>

                      <p className="mt-1.5 text-xl font-bold text-red-700">
                        {preview.invalidCount}
                      </p>
                    </div>

                    <div className="rounded-xl border border-amber-100 bg-amber-50/60 p-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-amber-500">
                        Duplicates
                      </p>

                      <p className="mt-1.5 text-xl font-bold text-amber-700">
                        {preview.duplicateCount}
                      </p>
                    </div>

                    <div className="rounded-xl border border-orange-100 bg-orange-50/60 p-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-orange-500">
                        Previous Ignored
                      </p>

                      <p className="mt-1.5 text-xl font-bold text-orange-700">
                        {preview.ignoredPreviousDateCount}
                      </p>
                    </div>
                  </div>

                  {preview.ignoredPreviousDateCount > 0 && (
                    <div className="flex items-start gap-3 rounded-xl border border-orange-100 bg-orange-50/70 p-4">
                      <AlertCircle
                        size={19}
                        className="mt-0.5 shrink-0 text-orange-600"
                      />

                      <p className="text-sm leading-6 text-orange-800">
                        {preview.ignoredPreviousDateCount} attendance record
                        {preview.ignoredPreviousDateCount === 1
                          ? " has"
                          : "s have"}{" "}
                        a previous date and will not be marked because you only
                        have attendance view permission.
                      </p>
                    </div>
                  )}

                  {(preview.invalidCount > 0 || preview.duplicateCount > 0) && (
                    <div className="flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50/70 p-4">
                      <AlertCircle
                        size={19}
                        className="mt-0.5 shrink-0 text-amber-600"
                      />

                      <p className="text-sm leading-6 text-amber-800">
                        Invalid and duplicate rows will be skipped
                        automatically. They will not prevent the valid
                        attendance rows from being uploaded.
                      </p>
                    </div>
                  )}

                  {preview.validCount > 0 && (
                    <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
                      <CheckCircle2
                        size={19}
                        className="mt-0.5 shrink-0 text-emerald-600"
                      />

                      <p className="text-sm leading-6 text-emerald-800">
                        {preview.validCount} valid attendance record
                        {preview.validCount === 1 ? "" : "s"} across{" "}
                        {preview.attendanceDates.length} attendance date
                        {preview.attendanceDates.length === 1 ? "" : "s"} are
                        ready to upload.
                      </p>
                    </div>
                  )}

                  {preview.invalid.length > 0 && (
                    <SkippedRowsTable
                      title="Invalid rows — skipped"
                      rows={preview.invalid}
                      tone="red"
                    />
                  )}

                  {preview.duplicates.length > 0 && (
                    <SkippedRowsTable
                      title="Duplicate rows — skipped"
                      rows={preview.duplicates}
                      tone="amber"
                    />
                  )}

                  {preview.ignoredPrevious.length > 0 && (
                    <SkippedRowsTable
                      title="Previous-date rows — skipped"
                      rows={preview.ignoredPrevious}
                      tone="orange"
                    />
                  )}
                </div>
              </section>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-gray-100 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-7">
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            className="w-full rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-50 sm:w-auto"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleUpload}
            disabled={busy || !preview || preview.validCount === 0}
            className="flex min-w-[170px] items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUploading ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload size={17} />
                Upload Attendance
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}