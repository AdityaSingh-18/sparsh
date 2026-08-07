"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import * as XLSX from "xlsx";
import { showToast } from "../../ui/Toast";
import {
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileSpreadsheet,
  Hash,
  Loader2,
  User,
  Wallet,
  X,
} from "lucide-react";

type ViewAttendanceModalProps = {
  employeeId: string;
  onClose: () => void;
};

type AttendanceHistoryRow = {
  rawDate: string;
  date: string;
  day: string;
  status: string;
  shift: string;
  checkIn: string;
  checkOut: string;
  remarks: string;
};

type AttendanceStats = {
  present: number;
  absent: number;
  halfDay: number;
  leave: number;
  totalDays: number;
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const getCurrentIndiaMonthValue = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}`;
};

const parseMonthValue = (value: string) => {
  const match = value.match(/^(\d{4})-(0[1-9]|1[0-2])$/);

  if (!match) return null;

  return {
    year: Number(match[1]),
    monthIndex: Number(match[2]) - 1,
  };
};

const toMonthValue = (year: number, monthIndex: number) =>
  `${year}-${String(monthIndex + 1).padStart(2, "0")}`;

const formatMonthValue = (value: string) => {
  const parsed = parseMonthValue(value);

  if (!parsed) return "Select month";

  return new Date(parsed.year, parsed.monthIndex, 1).toLocaleDateString(
    "en-IN",
    {
      month: "long",
      year: "numeric",
    },
  );
};

function AttendanceMonthPicker({
  value,
  max,
  onChange,
}: {
  value: string;
  max: string;
  onChange: (value: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const selectedMonth = parseMonthValue(value);
  const maxMonth = parseMonthValue(max);
  const fallbackMonth =
    selectedMonth ||
    maxMonth ||
    {
      year: new Date().getFullYear(),
      monthIndex: new Date().getMonth(),
    };

  const [isOpen, setIsOpen] = useState(false);
  const [viewYear, setViewYear] = useState(fallbackMonth.year);
  const [pickerPosition, setPickerPosition] = useState({
    top: 0,
    left: 0,
    width: 320,
  });

  const updatePickerPosition = () => {
    const trigger = triggerRef.current;

    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const viewportPadding = 16;
    const width = Math.min(320, window.innerWidth - viewportPadding * 2);
    const preferredLeft = rect.right - width;
    const left = Math.min(
      Math.max(preferredLeft, viewportPadding),
      window.innerWidth - width - viewportPadding,
    );

    setPickerPosition({
      top: rect.bottom + 8,
      left,
      width,
    });
  };

  useEffect(() => {
    if (!isOpen) return;

    updatePickerPosition();

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      const picker = document.getElementById("attendance-month-picker-panel");

      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        !picker?.contains(target)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    const handleViewportChange = () => {
      updatePickerPosition();
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("scroll", handleViewportChange, true);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("scroll", handleViewportChange, true);
    };
  }, [isOpen]);

  useEffect(() => {
    const parsed = parseMonthValue(value);

    if (parsed) {
      setViewYear(parsed.year);
    }
  }, [value]);

  const isMonthDisabled = (year: number, monthIndex: number) => {
    if (!maxMonth) return false;

    return (
      year > maxMonth.year ||
      (year === maxMonth.year && monthIndex > maxMonth.monthIndex)
    );
  };

  const canGoToNextYear = !maxMonth || viewYear < maxMonth.year;

  const pickerPanel = isOpen ? (
    <div
      id="attendance-month-picker-panel"
      style={{
        top: pickerPosition.top,
        left: pickerPosition.left,
        width: pickerPosition.width,
      }}
      className="fixed z-[9999] rounded-2xl border border-gray-100 bg-white p-4 shadow-2xl"
    >
      <div className="mb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setViewYear((previous) => previous - 1)}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:bg-gray-50 hover:text-[#0F2C23]"
          aria-label="Previous year"
        >
          <ChevronLeft size={17} />
        </button>

        <div className="text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
            Select Month
          </p>
          <p className="mt-0.5 text-base font-bold text-[#0F2C23]">
            {viewYear}
          </p>
        </div>

        <button
          type="button"
          disabled={!canGoToNextYear}
          onClick={() => setViewYear((previous) => previous + 1)}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:bg-gray-50 hover:text-[#0F2C23] disabled:cursor-not-allowed disabled:opacity-30"
          aria-label="Next year"
        >
          <ChevronRight size={17} />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {MONTHS.map((month, monthIndex) => {
          const monthValue = toMonthValue(viewYear, monthIndex);
          const selected = monthValue === value;
          const current = monthValue === max;
          const disabled = isMonthDisabled(viewYear, monthIndex);

          return (
            <button
              key={month}
              type="button"
              disabled={disabled}
              onClick={() => {
                onChange(monthValue);
                setIsOpen(false);
              }}
              className={`rounded-xl border px-2 py-3 text-xs font-semibold transition-all ${
                selected
                  ? "border-[#0F2C23] bg-[#0F2C23] text-white shadow-sm"
                  : current
                    ? "border-[#b89565]/40 bg-[#f8f3eb] text-[#8c6b3f] hover:border-[#b89565]"
                    : "border-gray-100 bg-white text-gray-600 hover:border-[#b89565]/40 hover:bg-[#f8f3eb] hover:text-[#0F2C23]"
              } disabled:cursor-not-allowed disabled:border-gray-100 disabled:bg-gray-50 disabled:text-gray-300`}
            >
              {month.slice(0, 3)}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className="text-xs font-semibold text-gray-400 transition-colors hover:text-gray-600"
        >
          Close
        </button>

        <button
          type="button"
          onClick={() => {
            onChange(max || getCurrentIndiaMonthValue());
            setIsOpen(false);
          }}
          className="text-xs font-bold text-[#0F2C23] transition-colors hover:text-[#b89565]"
        >
          Current Month
        </button>
      </div>
    </div>
  ) : null;

  return (
    <div
      ref={containerRef}
      className="relative min-w-0 flex-1 sm:flex-none sm:min-w-[210px]"
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        className={`flex w-full min-w-0 items-center gap-3 rounded-lg border bg-white px-4 py-2 text-left transition-colors ${
          isOpen
            ? "border-[#b89565] ring-2 ring-[#b89565]/10"
            : "border-gray-200 hover:border-[#b89565]"
        }`}
        aria-expanded={isOpen}
        aria-label="Select attendance month"
      >
        <CalendarDays size={17} className="shrink-0 text-[#b89565]" />

        <div className="min-w-0 flex-1">
          <span className="block text-[10px] font-semibold uppercase leading-none tracking-wide text-gray-400">
            Month
          </span>
          <span className="mt-1 block truncate text-xs font-semibold text-gray-700">
            {formatMonthValue(value)}
          </span>
        </div>

        <ChevronDown
          size={16}
          className={`shrink-0 text-gray-400 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {typeof document !== "undefined" && pickerPanel
        ? createPortal(pickerPanel, document.body)
        : null}
    </div>
  );
}

const formatTimeForDisplay = (
  value: string | null | undefined,
) => {
  if (!value || value === "—") {
    return "—";
  }

  const normalized = String(value)
    .trim()
    .toUpperCase();

  // Already formatted: 09:00 AM
  const twelveHourMatch = normalized.match(
    /^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)$/,
  );

  if (twelveHourMatch) {
    const hours = Number(twelveHourMatch[1]);
    const minutes = Number(twelveHourMatch[2]);
    const period = twelveHourMatch[3];

    return `${String(hours).padStart(2, "0")}:${String(
      minutes,
    ).padStart(2, "0")} ${period}`;
  }

  // MySQL TIME: 09:00:00 or 18:00:00
  const twentyFourHourMatch = normalized.match(
    /^(\d{1,2}):(\d{2})(?::\d{2})?$/,
  );

  if (!twentyFourHourMatch) {
    return normalized;
  }

  const hours = Number(twentyFourHourMatch[1]);
  const minutes = Number(twentyFourHourMatch[2]);

  if (
    hours > 23 ||
    minutes > 59
  ) {
    return normalized;
  }

  const period =
    hours >= 12 ? "PM" : "AM";

  const displayHours =
    hours % 12 || 12;

  return `${String(displayHours).padStart(2, "0")}:${String(
    minutes,
  ).padStart(2, "0")} ${period}`;
};

export default function ViewAttendanceModal({
  employeeId,
  onClose,
}: ViewAttendanceModalProps) {
  const currentMonthValue = getCurrentIndiaMonthValue();

  const [selectedMonth, setSelectedMonth] = useState(currentMonthValue);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [empData, setEmpData] = useState<any>(null);
  const [historyData, setHistoryData] = useState<AttendanceHistoryRow[]>([]);
  const [stats, setStats] = useState<AttendanceStats>({
    present: 0,
    absent: 0,
    halfDay: 0,
    leave: 0,
    totalDays: 0,
  });

  useEffect(() => {
    const fetchEmployeeDetails = async () => {
      if (!selectedMonth) {
        setHistoryData([]);
        setStats({
          present: 0,
          absent: 0,
          halfDay: 0,
          leave: 0,
          totalDays: 0,
        });
        setIsLoading(false);
        return;
      }

      setIsLoading(true);

      try {
        const response = await fetch(
          `/api/attendance/single?id=${employeeId}&month=${selectedMonth}`,
        );
        const data = await response.json();

        if (data.status === "Success" && data.employee) {
          setEmpData(data.employee);

          const formattedHistory: AttendanceHistoryRow[] = (
            Array.isArray(data.history) ? data.history : []
          )
            .map((record: any) => {
              const rawDate = String(record.attendance_date || "");
              const dateObj = new Date(rawDate);

              return {
                rawDate,
                date: Number.isNaN(dateObj.getTime())
                  ? "—"
                  : dateObj.toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    }),
                day: Number.isNaN(dateObj.getTime())
                  ? "—"
                  : dateObj.toLocaleDateString("en-US", {
                      weekday: "short",
                    }),
                status: record.status || "Not Marked",
                shift: record.shift || data.employee.shift || "Morning Shift",
                checkIn: formatTimeForDisplay(record.check_in),
                checkOut: formatTimeForDisplay(record.check_out),
                remarks: record.remarks || "—",
              };
            })
            .sort(
              (a: AttendanceHistoryRow, b: AttendanceHistoryRow) =>
                new Date(b.rawDate).getTime() - new Date(a.rawDate).getTime(),
            );

          setHistoryData(formattedHistory);

          let present = 0;
          let absent = 0;
          let halfDay = 0;
          let leave = 0;

          formattedHistory.forEach((record: AttendanceHistoryRow) => {
            if (record.status === "Present") present += 1;
            if (record.status === "Absent") absent += 1;
            if (record.status === "Half Day") halfDay += 1;
            if (record.status === "Leave") leave += 1;
          });

          const [year, month] = selectedMonth.split("-");
          const daysInMonth = new Date(
            Number.parseInt(year, 10),
            Number.parseInt(month, 10),
            0,
          ).getDate();

          setStats({ present, absent, halfDay, leave, totalDays: daysInMonth });
        } else {
          setEmpData(null);
          setHistoryData([]);
        }
      } catch (error) {
        console.error("Error fetching employee details:", error);
        setEmpData(null);
        setHistoryData([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchEmployeeDetails();
  }, [employeeId, selectedMonth]);

  const baseSalary = Number(empData?.monthly_salary || 0);
  const perDaySalary = baseSalary / 30;
  const deductions = Math.round(
    stats.absent * perDaySalary +
      stats.halfDay * (perDaySalary / 2),
  );
  const netPayable = Math.max(
    baseSalary - deductions,
    0,
  );

  const selectedMonthLabel = useMemo(() => {
    if (!selectedMonth) return "Select month";

    const [year, month] = selectedMonth.split("-");
    const monthDate = new Date(Number(year), Number(month) - 1, 1);

    return monthDate.toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    });
  }, [selectedMonth]);

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      Present: "bg-green-50 text-green-700 border-green-100",
      Absent: "bg-red-50 text-red-700 border-red-100",
      "Half Day": "bg-amber-50 text-amber-700 border-amber-100",
      Leave: "bg-purple-50 text-purple-700 border-purple-100",
      "Not Marked": "bg-gray-100 text-gray-500 border-gray-200",
    };

    return styles[status] || "bg-gray-100 text-gray-600 border-gray-200";
  };

  const sanitizeFileName = (value: string) =>
    value
      .trim()
      .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "")
      .replace(/\s+/g, "_");

  const handleExportExcel = async () => {
    if (!selectedMonth) {
      showToast("Please select a month first", "error");
      return;
    }

    try {
      setIsExporting(true);

      const params = new URLSearchParams({
        id: employeeId,
        month: selectedMonth,
      });

      const response = await fetch(
        `/api/attendance/export?${params.toString()}`,
      );
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to fetch attendance export data");
      }

      const employee = result.employee;
      const attendanceRows = Array.isArray(result.data) ? result.data : [];

      if (!employee || attendanceRows.length === 0) {
        showToast("No attendance records found for the selected month", "error");
        return;
      }

      const worksheetData = attendanceRows.map((row: any) => {
        const date = new Date(row.attendance_date);
        const isValidDate = !Number.isNaN(date.getTime());
        const status = row.status || "Not Marked";

        return {
          "Employee Name": employee.full_name || "—",
          "Employee Code": employee.employee_code || "—",
          Department:
            employee.department || employee.designation || "—",
          Month: selectedMonthLabel,
          Date: isValidDate
            ? date.toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "—",
          Day: isValidDate
            ? date.toLocaleDateString("en-IN", { weekday: "short" })
            : "—",
          Status: status,
          Shift: row.shift || employee.shift || "Standard Shift",
          "Check In":
            status === "Absent" || status === "Leave"
              ? "—"
              : row.check_in || "—",
          "Check Out":
            status === "Absent" || status === "Leave"
              ? "—"
              : row.check_out || "—",
          Remarks: row.remarks || "—",
        };
      });

      const worksheet = XLSX.utils.json_to_sheet(worksheetData);
      const workbook = XLSX.utils.book_new();

      worksheet["!cols"] = [
        { wch: 24 },
        { wch: 18 },
        { wch: 22 },
        { wch: 16 },
        { wch: 14 },
        { wch: 10 },
        { wch: 14 },
        { wch: 18 },
        { wch: 14 },
        { wch: 14 },
        { wch: 30 },
      ];

      XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Attendance_History",
      );

      const employeeName = sanitizeFileName(
        String(employee.full_name || "Employee"),
      );
      const employeeCode = sanitizeFileName(
        String(employee.employee_code || employeeId),
      );

      XLSX.writeFile(workbook, `${employeeName}_${employeeCode}.xlsx`);
    } catch (error) {
      console.error("Attendance export error:", error);
      showToast("Failed to export attendance history", "error");
    } finally {
      setIsExporting(false);
    }
  };

  const summaryCards = [
    { label: "Total Days", value: stats.totalDays, valueClass: "text-[#0F2C23]" },
    { label: "Present", value: stats.present, valueClass: "text-green-700" },
    { label: "Absent", value: stats.absent, valueClass: "text-red-600" },
    { label: "Half Day", value: stats.halfDay, valueClass: "text-amber-600" },
    { label: "Leave", value: stats.leave, valueClass: "text-purple-700" },
  ];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-6xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="px-5 sm:px-7 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shrink-0 bg-white">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Attendance Overview
            </p>
            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#0F2C23] truncate mt-0.5">
              Employee Records
            </h2>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <AttendanceMonthPicker
              value={selectedMonth}
              max={currentMonthValue}
              onChange={setSelectedMonth}
            />

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-[#0F2C23] text-white flex items-center justify-center shrink-0 hover:bg-[#1a4034] transition-colors"
              aria-label="Close attendance details"
            >
              <X size={18} strokeWidth={2.5} />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto custom-scrollbar bg-[#f8faf9]">
          {isLoading ? (
            <div className="min-h-[430px] flex flex-col items-center justify-center gap-4 px-5 py-12">
              <Loader2 className="animate-spin text-[#0F2C23]" size={40} />
              <p className="text-sm font-medium text-gray-500">
                Fetching employee attendance...
              </p>
            </div>
          ) : empData ? (
            <div className="p-4 sm:p-6 lg:p-7 space-y-5 sm:space-y-6">
              <section className="relative overflow-hidden rounded-2xl bg-[#0F2C23] p-5 sm:p-7 shadow-sm">
                <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full border-[35px] border-white/5" />
                <div className="absolute -bottom-24 right-20 h-48 w-48 rounded-full bg-[#b89565]/10" />

                <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-5">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 min-w-0">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-2 border-white/15 bg-white/10 shadow-lg shrink-0">
                      <img
                        src={
                          empData.profile_photo ||
                          `https://i.pravatar.cc/200?img=${empData.id}`
                        }
                        alt={empData.full_name || "Employee"}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#d6bd93] mb-1.5">
                        {empData.designation || "Employee"}
                      </p>
                      <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white truncate">
                        {empData.full_name || "Employee"}
                      </h3>
                      <p className="text-sm text-white/65 mt-1.5">
                        Attendance summary for {selectedMonthLabel}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 md:min-w-[440px]">
                    <div className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-3 flex items-center gap-3">
                      <Hash size={17} className="text-[#d6bd93] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wider text-white/45">
                          Employee Code
                        </p>
                        <p className="text-xs font-semibold text-white truncate mt-0.5">
                          {empData.employee_code || "—"}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-3 flex items-center gap-3">
                      <Building2 size={17} className="text-[#d6bd93] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wider text-white/45">
                          Department
                        </p>
                        <p className="text-xs font-semibold text-white truncate mt-0.5">
                          {empData.department || empData.designation || "—"}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-3 flex items-center gap-3">
                      <Clock size={17} className="text-[#d6bd93] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wider text-white/45">
                          Shift
                        </p>
                        <p className="text-xs font-semibold text-white truncate mt-0.5">
                          {empData.shift || "Standard Shift"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                {summaryCards.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-gray-100 bg-white p-4 sm:p-5 shadow-sm"
                  >
                    <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      {item.label}
                    </p>
                    <p
                      className={`text-xl sm:text-2xl font-bold mt-1.5 ${item.valueClass}`}
                    >
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[1.55fr_0.75fr] gap-5">
                <section className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden min-w-0">
                  <div className="px-4 sm:px-5 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-[#0F2C23]">
                        Attendance History
                      </h3>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {historyData.length} record
                        {historyData.length === 1 ? "" : "s"} for {selectedMonthLabel}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleExportExcel}
                      disabled={historyData.length === 0 || isExporting}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isExporting ? (
                        <Loader2 size={17} className="animate-spin" />
                      ) : (
                        <FileSpreadsheet size={17} />
                      )}
                      {isExporting ? "Exporting..." : "Export Excel"}
                    </button>
                  </div>

                  <div className="overflow-auto max-h-[390px] custom-scrollbar">
                    <table className="w-full min-w-[760px] text-sm text-left border-collapse">
                      <thead className="sticky top-0 z-10 bg-white">
                        <tr className="border-b border-gray-100">
                          {[
                            "DATE",
                            "DAY",
                            "STATUS",
                            "CHECK IN",
                            "CHECK OUT",
                            "REMARKS",
                          ].map((header) => (
                            <th
                              key={header}
                              className="px-4 py-3.5 text-[11px] font-bold text-[#64748b] tracking-wider whitespace-nowrap bg-white"
                            >
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-gray-100">
                        {historyData.length === 0 ? (
                          <tr>
                            <td
                              colSpan={6}
                              className="px-4 py-12 text-center text-sm text-gray-400"
                            >
                              No attendance records found for this month.
                            </td>
                          </tr>
                        ) : (
                          historyData.map(
                            (row: AttendanceHistoryRow, index: number) => (
                              <tr
                                key={`${row.rawDate}-${index}`}
                                className="hover:bg-[#f8faf9] transition-colors"
                              >
                                <td className="px-4 py-3.5 font-semibold text-gray-700 whitespace-nowrap">
                                  {row.date}
                                </td>
                                <td className="px-4 py-3.5 text-gray-500 font-medium">
                                  {row.day}
                                </td>
                                <td className="px-4 py-3.5">
                                  <span
                                    className={`inline-flex px-3 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wide ${getStatusBadge(
                                      row.status,
                                    )}`}
                                  >
                                    {row.status}
                                  </span>
                                </td>
                                <td className="px-4 py-3.5 text-gray-600 whitespace-nowrap">
                                  {row.status === "Absent" || row.status === "Leave"
                                    ? "—"
                                    : row.checkIn}
                                </td>
                                <td className="px-4 py-3.5 text-gray-600 whitespace-nowrap">
                                  {row.status === "Absent" || row.status === "Leave"
                                    ? "—"
                                    : row.checkOut}
                                </td>
                                <td className="px-4 py-3.5 text-xs font-medium text-gray-500 max-w-[220px] truncate">
                                  {row.remarks}
                                </td>
                              </tr>
                            ),
                          )
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>

                <div className="space-y-5">
                  <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-10 h-10 rounded-xl bg-[#f8f3eb] text-[#b89565] flex items-center justify-center">
                        <Wallet size={19} />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-[#0F2C23]">
                          Salary Estimation
                        </h3>
                        <p className="text-xs text-gray-400 mt-0.5">
                          Based on this month's attendance
                        </p>
                      </div>
                    </div>

                    <div className="divide-y divide-gray-100">
                      <div className="flex items-start justify-between gap-4 py-3 first:pt-0">
                        <span className="text-sm text-gray-500">
                          Base Monthly Salary
                        </span>
                        <span className="text-sm font-semibold text-gray-800 text-right">
                          ₹ {baseSalary.toLocaleString("en-IN")}
                        </span>
                      </div>

                      <div className="flex items-start justify-between gap-4 py-3">
                        <span className="text-sm text-gray-500">
                          Deductions
                          <span className="block text-[11px] text-gray-400 mt-0.5">
                            {stats.absent} absent, {stats.halfDay} half day
                          </span>
                        </span>
                        <span className="text-sm font-semibold text-red-600 text-right">
                          - ₹ {deductions.toLocaleString("en-IN")}
                        </span>
                      </div>

                      <div className="flex items-start justify-between gap-4 pt-4">
                        <span className="text-sm font-bold text-[#0F2C23]">
                          Net Payable
                        </span>
                        <span className="text-lg font-bold text-green-700 text-right">
                          ₹ {netPayable.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  </section>

                  <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm">
                    <h3 className="text-base font-bold text-[#0F2C23] mb-4">
                      Status Legend
                    </h3>

                    <div className="space-y-3">
                      {[
                        ["Present", "Full working day attended."],
                        ["Absent", "Employee was not present."],
                        ["Half Day", "Partial working day completed."],
                        ["Leave", "Approved or recorded leave."],
                      ].map(([status, description]) => (
                        <div
                          key={status}
                          className="flex items-start gap-3 rounded-xl bg-[#f8faf9] border border-gray-100 px-3.5 py-3"
                        >
                          <span
                            className={`mt-1 w-2.5 h-2.5 rounded-full shrink-0 ${
                              status === "Present"
                                ? "bg-green-500"
                                : status === "Absent"
                                  ? "bg-red-500"
                                  : status === "Half Day"
                                    ? "bg-amber-400"
                                    : "bg-purple-500"
                            }`}
                          />
                          <div>
                            <p className="text-sm font-semibold text-gray-800">
                              {status}
                            </p>
                            <p className="text-xs leading-5 text-gray-500 mt-0.5">
                              {description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            </div>
          ) : (
            <div className="min-h-[360px] flex flex-col items-center justify-center px-5 py-12 text-center">
              <div className="w-14 h-14 rounded-full bg-red-50 text-red-500 flex items-center justify-center mb-4">
                <User size={24} />
              </div>
              <h3 className="text-lg font-bold text-[#0F2C23]">
                Employee details not found
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Attendance information could not be loaded.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}