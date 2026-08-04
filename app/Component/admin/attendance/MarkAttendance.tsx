"use client";

import { useRef } from "react";
import Link from "next/link";

import { useDashboardAccess } from "@/lib/auth/DashboardAccessContext";

import {
  CalendarDays,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  RefreshCw,
  Save,
  Search,
  Users,
} from "lucide-react";

export type AttendanceStatus =
  | "Present"
  | "Absent"
  | "Half Day"
  | "Leave"
  | "Not Marked";

export type MarkAttendanceRow = {
  id: string;
  employeeCode: string;
  name: string;
  department: string;
  designation: string;
  profilePhoto: string;
  status: AttendanceStatus;
  checkIn: string;
  checkOut: string;
  reason: string;
  selected: boolean;
};

export type MarkAttendancePagination = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

type MarkAttendanceProps = {
  selectedDate: string;
  maxDate: string;
  onDateChange: (value: string) => void;

  selectedCount: number;
  departments: string[];

  searchTerm: string;
  onSearchChange: (value: string) => void;

  departmentFilter: string;
  onDepartmentChange: (value: string) => void;

  statusFilter: string;
  onStatusFilterChange: (value: string) => void;

  bulkStatus: AttendanceStatus;
  onBulkStatusChange: (value: AttendanceStatus) => void;
  onApplyBulkStatus: () => void;

  staff: MarkAttendanceRow[];
  isFetching: boolean;
  onRefresh: () => void;

  pagination: MarkAttendancePagination;
  allVisibleSelected: boolean;
  onToggleAllVisible: () => void;
  onToggleEmployee: (employeeId: string) => void;
  onStatusChange: (employeeId: string, status: AttendanceStatus) => void;
  onCheckInChange: (employeeId: string, value: string) => void;
  onCheckOutChange: (employeeId: string, value: string) => void;
  onReasonChange: (employeeId: string, value: string) => void;
  onPreviousPage: () => void;
  onNextPage: () => void;

  isSaving: boolean;
  onSave: () => void;
};

const formatDate = (value: string) =>
  new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const calculateWorkingHours = (
  status: AttendanceStatus,
  checkIn: string,
  checkOut: string,
) => {
  if (!["Present", "Half Day"].includes(status) || !checkIn || !checkOut) {
    return "—";
  }

  const [inHour, inMinute] = checkIn.split(":").map(Number);
  const [outHour, outMinute] = checkOut.split(":").map(Number);

  const startMinutes = inHour * 60 + inMinute;
  const endMinutes = outHour * 60 + outMinute;

  const difference =
    endMinutes >= startMinutes
      ? endMinutes - startMinutes
      : endMinutes + 24 * 60 - startMinutes;

  const hours = Math.floor(difference / 60);
  const minutes = difference % 60;

  return `${String(hours).padStart(2, "0")}h ${String(minutes).padStart(
    2,
    "0",
  )}m`;
};

const getStatusDot = (status: AttendanceStatus) => {
  switch (status) {
    case "Present":
      return "bg-green-500";
    case "Absent":
      return "bg-red-500";
    case "Half Day":
      return "bg-amber-400";
    case "Leave":
      return "bg-purple-500";
    default:
      return "bg-gray-300";
  }
};

export default function MarkAttendance({
  selectedDate,
  maxDate,
  onDateChange,
  selectedCount,
  departments,
  searchTerm,
  onSearchChange,
  departmentFilter,
  onDepartmentChange,
  statusFilter,
  onStatusFilterChange,
  bulkStatus,
  onBulkStatusChange,
  onApplyBulkStatus,
  staff,
  isFetching,
  onRefresh,
  pagination,
  allVisibleSelected,
  onToggleAllVisible,
  onToggleEmployee,
  onStatusChange,
  onCheckInChange,
  onCheckOutChange,
  onReasonChange,
  onPreviousPage,
  onNextPage,
  isSaving,
  onSave,
}: MarkAttendanceProps) {
  const { can } = useDashboardAccess();

  const canEditPrevious = can("attendance", "edit");

  const dateInputRef = useRef<HTMLInputElement>(null);

  const startEntry =
    pagination.totalItems === 0
      ? 0
      : (pagination.currentPage - 1) * pagination.pageSize + 1;

  const endEntry = Math.min(
    pagination.currentPage * pagination.pageSize,
    pagination.totalItems,
  );

  const openDatePicker = () => {
    const input = dateInputRef.current;

    if (!input) return;

    if (typeof input.showPicker === "function") {
      input.showPicker();
      return;
    }

    input.click();
  };

  return (
    <>
      <section className="relative overflow-hidden rounded-2xl bg-[#0F2C23] p-5 shadow-sm sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[35px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-24 right-20 h-48 w-48 rounded-full bg-[#b89565]/10" />

        <div className="relative z-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-[#d6bd93] shadow-lg">
              <CheckSquare size={25} />
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#d6bd93]">
                Daily Attendance
              </p>

              <h2 className="mt-1 font-serif text-2xl font-bold text-white">
                {formatDate(selectedDate)}
              </h2>

              <p className="mt-1 text-sm text-white/60">
                {selectedCount} employee{selectedCount === 1 ? "" : "s"}{" "}
                selected
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur-sm">
            <p className="text-[10px] font-bold uppercase tracking-wider text-white/50">
              Showing employees
            </p>

            <p className="mt-1 text-lg font-bold text-white">
              {pagination.totalItems}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(240px,1.5fr)_minmax(180px,0.8fr)_minmax(180px,0.8fr)_minmax(190px,0.8fr)_auto]">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              value={searchTerm}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search employee, ID or designation..."
              className="h-11 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-4 text-sm outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/15"
            />
          </div>

          <button
            type="button"
            onClick={openDatePicker}
            className="relative flex h-11 items-center gap-3 rounded-lg border border-gray-200 bg-white px-3.5 text-left transition-colors hover:border-[#b89565]"
          >
            <CalendarDays size={17} className="shrink-0 text-[#b89565]" />

            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-gray-700">
              {formatDate(selectedDate)}
            </span>

            <input
              ref={dateInputRef}
              type="date"
              value={selectedDate}
              max={maxDate}
              onChange={(event) => onDateChange(event.target.value)}
              className="pointer-events-none absolute h-px w-px opacity-0"
              aria-label="Attendance date"
            />
          </button>

          <select
            value={departmentFilter}
            onChange={(event) => onDepartmentChange(event.target.value)}
            className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm font-medium text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565]"
          >
            <option value="All Departments">All Departments</option>

            {departments.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(event) => onStatusFilterChange(event.target.value)}
            className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm font-medium text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565]"
          >
            <option value="All">All Status</option>
            <option value="Not Marked">Not Marked</option>
            <option value="Present">Present</option>
            <option value="Absent">Absent</option>
            <option value="Half Day">Half Day</option>
            <option value="Leave">Leave</option>
          </select>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isFetching}
            className="flex h-11 items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1a4034] disabled:opacity-50"
          >
            <RefreshCw size={17} className={isFetching ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        <div className="mt-4 flex flex-col justify-between gap-3 border-t border-gray-100 pt-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={bulkStatus}
              onChange={(event) =>
                onBulkStatusChange(event.target.value as AttendanceStatus)
              }
              className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm font-semibold text-gray-700 outline-none focus:border-[#b89565]"
            >
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
              <option value="Half Day">Half Day</option>
              <option value="Leave">Leave</option>
            </select>

            <button
              type="button"
              onClick={onApplyBulkStatus}
              className="h-10 rounded-lg border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 transition-colors hover:border-[#b89565] hover:text-[#0F2C23]"
            >
              Apply to Selected
            </button>
          </div>

          <p className="text-xs font-medium text-gray-500">
            {selectedCount} selected across all pages
          </p>
        </div>
      </section>

      <section className="min-w-0 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
          <div>
            <h3 className="font-bold text-[#0F2C23]">Employee Attendance</h3>

            <p className="mt-0.5 text-xs text-gray-400">
              Only selected rows will be saved.
            </p>
          </div>

          <p className="text-xs font-medium text-gray-500">
            {pagination.totalItems > 0
              ? `Showing ${startEntry}–${endEntry} of ${pagination.totalItems}`
              : "No employees found"}
          </p>
        </div>

        <div className="w-full overflow-auto">
          {isFetching ? (
            <div className="flex min-h-[360px] flex-col items-center justify-center gap-3">
              <Loader2 size={34} className="animate-spin text-[#0F2C23]" />

              <p className="text-sm font-medium text-gray-500">
                Loading employee data...
              </p>
            </div>
          ) : (
            <table className="w-full min-w-[1180px] border-collapse text-left text-sm">
              <thead className="sticky top-0 z-20 bg-white shadow-sm">
                <tr>
                  <th className="w-14 border-b border-gray-100 bg-white px-4 py-3.5">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={onToggleAllVisible}
                      className="h-4 w-4 cursor-pointer accent-[#0F2C23]"
                      aria-label="Select all visible employees"
                    />
                  </th>

                  {[
                    "EMPLOYEE",
                    "DEPARTMENT",
                    "STATUS",
                    "CHECK IN",
                    "CHECK OUT",
                    "WORKING HOURS",
                    "REASON / NOTE",
                  ].map((header) => (
                    <th
                      key={header}
                      className="whitespace-nowrap border-b border-gray-100 bg-white px-3 py-3.5 text-[11px] font-bold tracking-wider text-[#64748b]"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {staff.map((employee) => {
                  const isWorking =
                    employee.status === "Present" ||
                    employee.status === "Half Day";

                  return (
                    <tr
                      key={employee.id}
                      className="transition-colors hover:bg-[#f8faf9]"
                    >
                      <td className="px-4 py-3.5">
                        <input
                          type="checkbox"
                          checked={employee.selected}
                          onChange={() => onToggleEmployee(employee.id)}
                          className="h-4 w-4 cursor-pointer accent-[#0F2C23]"
                        />
                      </td>

                      <td className="whitespace-nowrap px-3 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gray-100 bg-[#E6F0ED]">
                            {employee.profilePhoto ? (
                              <img
                                src={employee.profilePhoto}
                                alt={employee.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Users size={16} className="text-[#0F2C23]" />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="max-w-[190px] truncate font-bold text-gray-800">
                              {employee.name}
                            </p>

                            <p className="mt-0.5 text-[11px] font-bold text-[#0F2C23]">
                              {employee.employeeCode}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-3 py-3.5">
                        <p className="text-[13px] font-semibold text-gray-700">
                          {employee.department}
                        </p>

                        <p className="mt-0.5 text-[11px] text-gray-400">
                          {employee.designation}
                        </p>
                      </td>

                      <td className="px-3 py-3.5">
                        <div className="relative w-[138px]">
                          <span
                            className={`pointer-events-none absolute left-3 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full ${getStatusDot(
                              employee.status,
                            )}`}
                          />

                          <select
                            value={employee.status}
                            onChange={(event) =>
                              onStatusChange(
                                employee.id,
                                event.target.value as AttendanceStatus,
                              )
                            }
                            className="w-full appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-8 pr-8 text-xs font-semibold text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565]"
                          >
                            <option value="Not Marked">Not Marked</option>
                            <option value="Present">Present</option>
                            <option value="Absent">Absent</option>
                            <option value="Half Day">Half Day</option>
                            <option value="Leave">Leave</option>
                          </select>

                          <ChevronDown
                            size={14}
                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                          />
                        </div>
                      </td>

                      <td className="px-3 py-3.5">
                        {isWorking ? (
                          <div className="flex w-[125px] items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 focus-within:border-[#b89565]">
                            <Clock
                              size={14}
                              className="shrink-0 text-gray-400"
                            />

                            <input
                              type="time"
                              value={employee.checkIn}
                              onChange={(event) =>
                                onCheckInChange(employee.id, event.target.value)
                              }
                              className="min-w-0 flex-1 bg-transparent text-xs font-semibold text-gray-700 outline-none"
                            />
                          </div>
                        ) : (
                          <span className="font-medium text-gray-400">—</span>
                        )}
                      </td>

                      <td className="px-3 py-3.5">
                        {isWorking ? (
                          <div className="flex w-[125px] items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 focus-within:border-[#b89565]">
                            <Clock
                              size={14}
                              className="shrink-0 text-gray-400"
                            />

                            <input
                              type="time"
                              value={employee.checkOut}
                              onChange={(event) =>
                                onCheckOutChange(
                                  employee.id,
                                  event.target.value,
                                )
                              }
                              className="min-w-0 flex-1 bg-transparent text-xs font-semibold text-gray-700 outline-none"
                            />
                          </div>
                        ) : (
                          <span className="font-medium text-gray-400">—</span>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-3 py-3.5">
                        <span className="text-[13px] font-semibold text-[#64748b]">
                          {calculateWorkingHours(
                            employee.status,
                            employee.checkIn,
                            employee.checkOut,
                          )}
                        </span>
                      </td>

                      <td className="px-3 py-3.5">
                        {employee.status === "Present" ? (
                          <span className="font-medium text-gray-400">—</span>
                        ) : (
                          <div className="w-[210px] rounded-lg border border-gray-200 bg-white px-3 py-2 focus-within:border-[#b89565]">
                            <input
                              type="text"
                              maxLength={100}
                              value={employee.reason}
                              onChange={(event) =>
                                onReasonChange(employee.id, event.target.value)
                              }
                              placeholder="Add reason..."
                              className="w-full bg-transparent text-xs font-semibold text-gray-700 outline-none"
                            />

                            <p className="mt-1 text-right text-[10px] font-medium text-gray-400">
                              {employee.reason.length}/100
                            </p>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}

                {staff.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-16 text-center text-sm font-medium text-gray-400"
                    >
                      No employees match the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 px-4 py-4 sm:flex-row sm:px-5">
          <p className="text-xs text-gray-500">
            Page {pagination.currentPage} of{" "}
            {Math.max(pagination.totalPages, 1)}
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onPreviousPage}
              disabled={pagination.currentPage <= 1 || isFetching}
              className="flex h-10 items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={17} />
              Previous
            </button>

            <div className="flex h-10 min-w-10 items-center justify-center rounded-lg bg-[#0F2C23] px-4 text-sm font-semibold text-white">
              {pagination.currentPage}
            </div>

            <button
              type="button"
              onClick={onNextPage}
              disabled={
                pagination.totalPages === 0 ||
                pagination.currentPage >= pagination.totalPages ||
                isFetching
              }
              className="flex h-10 items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </section>

      <div className="sticky bottom-4 z-30 rounded-2xl border border-gray-100 bg-white/95 p-4 shadow-xl backdrop-blur-md">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-bold text-[#0F2C23]">
              {selectedCount} employee{selectedCount === 1 ? "" : "s"} selected
            </p>

            <p className="mt-0.5 text-xs text-gray-500">
              Only selected attendance records will be saved.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <Link
              href="/dashboard/attendance"
              className="flex items-center justify-center rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
            >
              Cancel
            </Link>

            <button
              type="button"
              onClick={onSave}
              disabled={isSaving || selectedCount === 0}
              className="flex min-w-[170px] items-center justify-center gap-2 rounded-xl bg-[#0F2C23] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}

              {isSaving ? "Saving..." : "Save Attendance"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}