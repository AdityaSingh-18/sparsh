"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  FileSpreadsheet,
  Loader2,
  RefreshCw,
  Search,
  User,
} from "lucide-react";

export type AttendanceListRow = {
  id: string;
  dbId: string;
  name: string;
  dept: string;
  checkIn: string;
  checkOut: string;
  hours: string;
  status: string;
};

export type AttendancePagination = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

type AttendanceTableProps = {
  canMarkAttendance: boolean;
  canUploadAttendance: boolean;
  onUploadAttendance: () => void;

  attendanceList: AttendanceListRow[];
  isLoading: boolean;

  searchTerm: string;
  onSearchChange: (value: string) => void;

  selectedDate: string;
  maxDate: string;
  onDateChange: (value: string) => void;

  departments: string[];
  departmentFilter: string;
  onDepartmentChange: (value: string) => void;

  statusFilter: string;
  onStatusChange: (value: string) => void;

  currentPage: number;
  pagination: AttendancePagination;
  onPreviousPage: () => void;
  onNextPage: () => void;
  onRefresh: () => void;

  onViewDetails: (employee: AttendanceListRow) => void;
  onMarkAttendance: (employee: AttendanceListRow) => void;
};

const formatPickerDate = (date: string) => {
  if (!date) return "Select date";

  const [year, month, day] = date.split("-").map(Number);

  if (!year || !month || !day) return "Select date";

  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const parseDate = (value: string) => {
  if (!value) return null;

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) return null;

  return new Date(year, month - 1, day);
};

const toDateValue = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const monthLabel = (date: Date) =>
  date.toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });

const isSameDate = (first: Date, second: Date) =>
  first.getFullYear() === second.getFullYear() &&
  first.getMonth() === second.getMonth() &&
  first.getDate() === second.getDate();

function AttendanceDatePicker({
  value,
  max,
  onChange,
}: {
  value: string;
  max: string;
  onChange: (value: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedDate = parseDate(value);
  const fallbackDate = parseDate(max) || new Date();

  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(
    selectedDate
      ? new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
      : new Date(fallbackDate.getFullYear(), fallbackDate.getMonth(), 1),
  );

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!selectedDate) return;

    setViewDate(
      new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
    );
  }, [value]);

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(
      viewDate.getFullYear(),
      viewDate.getMonth(),
      1,
    );

    const gridStart = new Date(firstDayOfMonth);
    const mondayBasedOffset = (firstDayOfMonth.getDay() + 6) % 7;

    gridStart.setDate(gridStart.getDate() - mondayBasedOffset);

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(gridStart);
      date.setDate(gridStart.getDate() + index);
      return date;
    });
  }, [viewDate]);

  const maxDate = parseDate(max);

  const isDisabled = (date: Date) => {
    if (!maxDate) return false;

    const normalized = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    );

    return normalized > maxDate;
  };

  const changeMonth = (offset: number) => {
    setViewDate(
      (previous) =>
        new Date(
          previous.getFullYear(),
          previous.getMonth() + offset,
          1,
        ),
    );
  };

  return (
    <div ref={containerRef} className="relative min-w-0 z-30">
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        className={`flex w-full min-w-0 items-center gap-3 rounded-lg border bg-white px-3 py-2.5 text-left text-sm transition-colors ${
          isOpen
            ? "border-[#b89565] ring-2 ring-[#b89565]/10"
            : "border-gray-200 hover:border-[#b89565]"
        }`}
        aria-expanded={isOpen}
        aria-label="Select attendance date"
      >
        <CalendarDays
          size={17}
          className="shrink-0 text-[#b89565]"
        />

        <span className="min-w-0 flex-1 truncate font-medium text-gray-700">
          {formatPickerDate(value)}
        </span>

        <ChevronDown
          size={15}
          className={`shrink-0 text-gray-400 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full z-[80] mt-2 w-[290px] max-w-[calc(100vw-2rem)] rounded-2xl border border-gray-100 bg-white p-4 shadow-2xl">
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:bg-gray-50 hover:text-[#0F2C23]"
              aria-label="Previous month"
            >
              <ChevronLeft size={16} />
            </button>

            <p className="text-sm font-bold text-[#0F2C23]">
              {monthLabel(viewDate)}
            </p>

            <button
              type="button"
              onClick={() => changeMonth(1)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:bg-gray-50 hover:text-[#0F2C23]"
              aria-label="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="mb-2 grid grid-cols-7 text-center">
            {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((day) => (
              <span
                key={day}
                className="py-1 text-[10px] font-bold uppercase text-gray-400"
              >
                {day}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((date) => {
              const dateValue = toDateValue(date);
              const selected = selectedDate
                ? isSameDate(date, selectedDate)
                : false;
              const outsideMonth = date.getMonth() !== viewDate.getMonth();
              const disabled = isDisabled(date);

              return (
                <button
                  key={dateValue}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    onChange(dateValue);
                    setIsOpen(false);
                  }}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold transition-colors ${
                    selected
                      ? "bg-[#0F2C23] text-white shadow-sm"
                      : outsideMonth
                        ? "text-gray-300 hover:bg-gray-50"
                        : "text-gray-700 hover:bg-[#f8f3eb] hover:text-[#0F2C23]"
                  } disabled:cursor-not-allowed disabled:text-gray-200 disabled:hover:bg-transparent`}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
            <button
              type="button"
              onClick={() => {
                const todayValue = toDateValue(new Date());
                onChange(todayValue);
                setIsOpen(false);
              }}
              className="text-xs font-semibold text-gray-400 transition-colors hover:text-red-500"
            >
              Reset
            </button>

            <button
              type="button"
              onClick={() => {
                const nextValue = max || toDateValue(new Date());

                if (!isDisabled(parseDate(nextValue) || new Date())) {
                  onChange(nextValue);
                }

                setIsOpen(false);
              }}
              className="text-xs font-bold text-[#0F2C23] transition-colors hover:text-[#b89565]"
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const getStatusColor = (status: string) => {
  switch (status) {
    case "Present":
      return "bg-green-50 text-green-700 border-green-100";
    case "Absent":
      return "bg-red-50 text-red-700 border-red-100";
    case "Half Day":
      return "bg-yellow-50 text-yellow-700 border-yellow-100";
    case "Leave":
      return "bg-purple-50 text-purple-700 border-purple-100";
    case "Not Marked":
      return "bg-gray-100 text-gray-500 border-gray-200";
    default:
      return "bg-gray-100 text-gray-700 border-gray-200";
  }
};

const tableHeaders = [
  { label: "EMPLOYEE ID", align: "text-left" },
  { label: "EMPLOYEE NAME", align: "text-left" },
  { label: "DEPARTMENT", align: "text-center" },
  { label: "CHECK IN", align: "text-center" },
  { label: "CHECK OUT", align: "text-center" },
  { label: "WORKING HOURS", align: "text-center" },
  { label: "STATUS", align: "text-center" },
  { label: "ACTIONS", align: "text-center" },
];

export default function AttendanceTable({
  canMarkAttendance,
  canUploadAttendance,
  onUploadAttendance,
  attendanceList,
  isLoading,
  searchTerm,
  onSearchChange,
  selectedDate,
  maxDate,
  onDateChange,
  departments,
  departmentFilter,
  onDepartmentChange,
  statusFilter,
  onStatusChange,
  currentPage,
  pagination,
  onPreviousPage,
  onNextPage,
  onRefresh,
  onViewDetails,
  onMarkAttendance,
}: AttendanceTableProps) {
  const totalPages = pagination.totalPages;

  const startEntry =
    pagination.totalItems === 0
      ? 0
      : (pagination.currentPage - 1) * pagination.pageSize + 1;

  const endEntry = Math.min(
    pagination.currentPage * pagination.pageSize,
    pagination.totalItems,
  );

  return (
    <div className="relative flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      {/* Filters */}
      <div className="flex w-full flex-col gap-4 border-b border-gray-100 bg-white p-4 sm:p-5">
        {/* Search + filters */}
        <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-[minmax(260px,1.2fr)_minmax(0,2fr)] lg:items-end">
          {/* Search container */}
          <div className="w-full">
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
              Search
            </span>

            <div className="relative w-full">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={16}
              />

              <input
                type="text"
                value={searchTerm}
                onChange={(event) =>
                  onSearchChange(event.target.value)
                }
                placeholder="Search employee, ID, department..."
                className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-4 text-sm outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
              />
            </div>
          </div>

          {/* Date, department and status filters */}
          <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="w-full min-w-0">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
                Date
              </span>

              <AttendanceDatePicker
                value={selectedDate}
                max={maxDate}
                onChange={onDateChange}
              />
            </div>

            <div className="w-full min-w-0">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
                Department
              </span>

              <select
                value={departmentFilter}
                onChange={(event) =>
                  onDepartmentChange(event.target.value)
                }
                className="w-full min-w-0 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
                aria-label="Filter department"
              >
                <option value="All Departments">
                  All Departments
                </option>

                {departments.map((department) => (
                  <option
                    key={department}
                    value={department}
                  >
                    {department}
                  </option>
                ))}
              </select>
            </div>

            <div className="w-full min-w-0">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
                Attendance Status
              </span>

              <select
                value={statusFilter}
                onChange={(event) =>
                  onStatusChange(event.target.value)
                }
                className="w-full min-w-0 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
                aria-label="Filter attendance status"
              >
                <option value="All">All Status</option>
                <option value="Not Marked">Not Marked</option>
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
                <option value="Half Day">Half Day</option>
                <option value="Leave">Leave</option>
              </select>
            </div>
          </div>
        </div>

        {/* Upload and refresh actions */}
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:items-center sm:justify-end">
          {canUploadAttendance && (
            <button
              type="button"
              onClick={onUploadAttendance}
              className="flex h-10 items-center justify-center gap-2 rounded-lg bg-green-600 px-4 text-sm font-medium text-white shadow-md transition-colors hover:bg-green-700"
              aria-label="Upload attendance"
              title="Upload attendance"
            >
              <FileSpreadsheet size={18} />
              Upload Attendance
            </button>
          )}

          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className={`flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 text-sm font-medium text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto ${
              !canUploadAttendance ? "col-span-2" : ""
            }`}
            aria-label="Refresh attendance"
            title="Refresh attendance"
          >
            <RefreshCw
              size={18}
              className={isLoading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      <div className="flex w-full shrink-0 items-center justify-between gap-4 bg-[#f8faf9] border-b border-gray-100 p-4 text-sm text-gray-500 sm:p-5">
        <div>
          {!isLoading && pagination.totalItems > 0 ? (
            <p className="whitespace-nowrap">
              Showing {startEntry} to {endEntry} of {pagination.totalItems}{" "}
              employees
            </p>
          ) : null}
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPreviousPage}
            disabled={currentPage === 1 || isLoading}
            className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Previous page"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="flex h-8 min-w-8 items-center justify-center rounded-lg bg-[#0F2C23] px-4 text-sm font-semibold text-white shadow-sm">
            {currentPage}
          </div>

          <button
            type="button"
            onClick={onNextPage}
            disabled={
              currentPage === totalPages || totalPages === 0 || isLoading
            }
            className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Next page"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="relative w-full overflow-auto bg-white [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300 hover:[&::-webkit-scrollbar-thumb]:bg-gray-400 [&::-webkit-scrollbar-track]:bg-gray-50">
        {isLoading ? (
          <div className="py-20 text-center text-gray-400">
            <Loader2
              size={26}
              className="mx-auto mb-3 animate-spin text-[#0F2C23]"
            />
            <p className="font-bold">Loading Attendance Data...</p>
          </div>
        ) : (
          <table className="w-full border-collapse">
            <thead className="sticky top-0 bg-white shadow-sm">
              <tr>
                {tableHeaders.map((header) => (
                  <th
                    key={header.label}
                    className={`border-b border-gray-100 bg-white/95 p-4 text-[12px] font-bold tracking-wider text-[#64748b] backdrop-blur-sm ${
                      header.align
                    } ${
                      header.label === "ACTIONS"
                        ? "sticky right-0 shadow-[-4px_0_10px_rgba(0,0,0,0.02)]"
                        : ""
                    } ${
                      header.label === "WORKING HOURS" ? "max-w-[80px]" : ""
                    }`}
                  >
                    {header.label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="bg-white">
              {attendanceList.map((employee) => (
                <tr
                  key={employee.dbId}
                  className="group border-b border-gray-50 transition-colors last:border-none hover:bg-slate-50/50"
                >
                  <td className="whitespace-nowrap p-4 text-left align-middle">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E6F0ED]">
                        <User size={18} className="text-[#0F2C23]" />
                      </div>
                      <span className="text-[13px] font-semibold text-[#475569]">
                        {employee.id || "—"}
                      </span>
                    </div>
                  </td>

                  <td className="whitespace-nowrap p-4 text-left align-middle">
                    <span className="text-[14px] font-bold text-[#334155]">
                      {employee.name || "—"}
                    </span>
                  </td>

                  <td className="whitespace-nowrap p-4 text-center align-middle">
                    <span className="rounded-md bg-[#f1f5f9] px-3 py-1.5 text-[12px] font-semibold text-[#475569]">
                      {employee.dept || "—"}
                    </span>
                  </td>

                  <td className="whitespace-nowrap p-4 text-center align-middle">
                    <span className="text-[13px] font-medium text-[#64748b]">
                      {employee.checkIn}
                    </span>
                  </td>

                  <td className="whitespace-nowrap p-4 text-center align-middle">
                    <span className="text-[13px] font-medium text-[#64748b]">
                      {employee.checkOut}
                    </span>
                  </td>

                  <td className="whitespace-nowrap p-4 text-center align-middle">
                    <span className="text-[13px] font-medium text-[#64748b]">
                      {employee.hours}
                    </span>
                  </td>

                  <td className="whitespace-nowrap p-4 text-center align-middle">
                    <span
                      className={`inline-flex rounded-full border px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider ${getStatusColor(
                        employee.status,
                      )}`}
                    >
                      {employee.status}
                    </span>
                  </td>

                  <td className="sticky right-0 z-20 bg-white p-4 shadow-[-4px_0_10px_rgba(0,0,0,0.02)] transition-colors group-hover:bg-slate-50">
                    <div className="flex items-center justify-center gap-3 text-gray-500">
                      <button
                        type="button"
                        onClick={() => onViewDetails(employee)}
                        className="cursor-pointer rounded-lg border border-gray-200 bg-white p-2 transition-all hover:border-blue-300 hover:text-blue-600"
                        aria-label={`View ${employee.name} attendance details`}
                        title="View attendance details"
                      >
                        <Eye className="h-5 w-5 sm:h-4 sm:w-4" />
                      </button>

                      {canMarkAttendance && (
                        <button
                          type="button"
                          onClick={() => onMarkAttendance(employee)}
                          className="rounded-lg border p-2 transition-all cursor-pointer border-gray-200 bg-white hover:border-green-300 hover:text-green-600"
                          aria-label={`Mark attendance for ${employee.name}`}
                          title="Mark attendance"
                        >
                          <Clock className="h-5 w-5 sm:h-4 sm:w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {attendanceList.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="bg-white py-16 text-center font-medium text-gray-400"
                  >
                    No attendance records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <div className="z-10 flex w-full shrink-0 items-center justify-center border-t border-gray-100 bg-white p-4 sm:p-5">
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPreviousPage}
            disabled={currentPage === 1 || isLoading}
            className="flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-600 transition-all hover:bg-gray-50 hover:text-[#0F2C23] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white"
          >
            <ChevronLeft size={17} />
            Prev
          </button>

          <div className="flex h-10 min-w-10 items-center justify-center rounded-lg bg-[#0F2C23] px-4 text-sm font-semibold text-white shadow-sm">
            {currentPage}
          </div>

          <button
            type="button"
            onClick={onNextPage}
            disabled={
              currentPage === totalPages || totalPages === 0 || isLoading
            }
            className="flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-600 transition-all hover:bg-gray-50 hover:text-[#0F2C23] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white"
          >
            Next
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}