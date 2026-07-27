"use client";

import React, { useEffect, useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  Clock,
  Loader2,
  User,
  X,
} from "lucide-react";
import { showToast } from "../../ui/Toast";

type EmployeeAttendanceData = {
  dbId: string;
  id: string;
  name: string;
  dept: string;
  checkIn: string;
  checkOut: string;
  hours: string;
  status: string;
};

type SingleAttendanceModalProps = {
  employee: EmployeeAttendanceData;
  selectedDate: string;
  onClose: () => void;
  onSaved: () => void;
};

const formatDate = (date: string) => {
  if (!date) return "—";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function SingleAttendanceModal({
  employee,
  selectedDate,
  onClose,
  onSaved,
}: SingleAttendanceModalProps) {
  const initialStatus =
    employee.status && employee.status !== "Not Marked"
      ? employee.status
      : "Present";

  const [status, setStatus] = useState(initialStatus);
  const [checkIn, setCheckIn] = useState(
    employee.checkIn && employee.checkIn !== "—"
      ? employee.checkIn
      : "09:00 AM",
  );
  const [checkOut, setCheckOut] = useState(
    employee.checkOut && employee.checkOut !== "—"
      ? employee.checkOut
      : "06:00 PM",
  );
  const [reason, setReason] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const isWorking = status === "Present" || status === "Half Day";

  useEffect(() => {
    if (isWorking) {
      if (!checkIn || checkIn === "—") setCheckIn("09:00 AM");
      if (!checkOut || checkOut === "—") setCheckOut("06:00 PM");
    } else {
      setCheckIn("—");
      setCheckOut("—");
    }

    if (status === "Present") {
      setReason("");
    }
  }, [status]);

  const getStatusDot = (currentStatus: string) => {
    switch (currentStatus) {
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

  const handleSave = async () => {
    if (!selectedDate) {
      showToast("Attendance date is required.", "error");
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch("/api/attendance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          date: selectedDate,
          attendanceData: [
            {
              id: employee.dbId,
              status,
              in: isWorking ? checkIn : "—",
              out: isWorking ? checkOut : "—",
              reason: reason.trim(),
            },
          ],
        }),
      });

      const result = await response.json();

      if (!response.ok || result.status !== "Success") {
        throw new Error(result.message || "Failed to save attendance");
      }

      showToast(
        `${employee.name}'s attendance saved successfully.`,
        "success",
      );

      onSaved();
      onClose();
    } catch (error) {
      console.error("Single employee attendance error:", error);
      showToast(
        error instanceof Error
          ? error.message
          : "Failed to save employee attendance.",
        "error",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSaving) {
          onClose();
        }
      }}
    >
      <div className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-5 sm:px-7 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 bg-white">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Employee Attendance
            </p>

            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#0F2C23] truncate mt-0.5">
              Mark Individual Record
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="w-9 h-9 rounded-full bg-[#0F2C23] text-white flex items-center justify-center shrink-0 hover:bg-[#1a4034] transition-colors disabled:opacity-50"
            aria-label="Close attendance modal"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto custom-scrollbar bg-[#f8faf9] p-4 sm:p-6 space-y-5">
          {/* Employee Summary */}
          <section className="relative overflow-hidden rounded-2xl bg-[#0F2C23] p-5 sm:p-6 shadow-sm">
            <div className="absolute -right-12 -top-16 h-44 w-44 rounded-full border-[28px] border-white/5" />

            <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-14 h-14 rounded-2xl border border-white/15 bg-white/10 text-[#d6bd93] flex items-center justify-center shrink-0">
                  <User size={25} />
                </div>

                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#d6bd93]">
                    {employee.dept || "Employee"}
                  </p>

                  <h3 className="text-xl sm:text-2xl font-serif font-bold text-white truncate mt-1">
                    {employee.name}
                  </h3>

                  <p className="text-xs text-white/60 mt-1">
                    {employee.id || "—"}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 flex items-center gap-3 shrink-0">
                <CalendarDays size={17} className="text-[#d6bd93]" />

                <div>
                  <p className="text-[10px] uppercase tracking-wider text-white/45">
                    Attendance Date
                  </p>

                  <p className="text-xs font-semibold text-white mt-0.5">
                    {formatDate(selectedDate)}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Attendance Form */}
          <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Status */}
              <div className="sm:col-span-2">
                <label className="text-sm font-semibold text-gray-700 mb-2 block">
                  Attendance Status
                </label>

                <div className="relative">
                  <span
                    className={`absolute left-4 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full ${getStatusDot(
                      status,
                    )} pointer-events-none`}
                  />

                  <select
                    value={status}
                    onChange={(event) => setStatus(event.target.value)}
                    className="w-full appearance-none bg-white border border-gray-200 rounded-xl pl-10 pr-10 py-3 text-sm font-semibold text-gray-700 cursor-pointer focus:outline-none focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/15 transition-colors"
                  >
                    <option value="Present">Present</option>
                    <option value="Absent">Absent</option>
                    <option value="Half Day">Half Day</option>
                    <option value="Leave">Leave</option>
                  </select>

                  <ChevronDown
                    size={16}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                  />
                </div>
              </div>

              {/* Check In */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">
                  Check In
                </label>

                {isWorking ? (
                  <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 py-3 bg-white focus-within:border-[#b89565] focus-within:ring-2 focus-within:ring-[#b89565]/15 transition-colors">
                    <Clock size={16} className="text-gray-400 shrink-0" />

                    <input
                      type="text"
                      value={checkIn}
                      onChange={(event) => setCheckIn(event.target.value)}
                      placeholder="09:00 AM"
                      className="w-full min-w-0 text-sm font-semibold text-gray-700 outline-none bg-transparent"
                    />
                  </div>
                ) : (
                  <div className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-400">
                    Not applicable
                  </div>
                )}
              </div>

              {/* Check Out */}
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-2 block">
                  Check Out
                </label>

                {isWorking ? (
                  <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 py-3 bg-white focus-within:border-[#b89565] focus-within:ring-2 focus-within:ring-[#b89565]/15 transition-colors">
                    <Clock size={16} className="text-gray-400 shrink-0" />

                    <input
                      type="text"
                      value={checkOut}
                      onChange={(event) => setCheckOut(event.target.value)}
                      placeholder="06:00 PM"
                      className="w-full min-w-0 text-sm font-semibold text-gray-700 outline-none bg-transparent"
                    />
                  </div>
                ) : (
                  <div className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-400">
                    Not applicable
                  </div>
                )}
              </div>

              {/* Reason */}
              <div className="sm:col-span-2">
                <div className="flex items-center justify-between gap-3 mb-2">
                  <label className="text-sm font-semibold text-gray-700">
                    Reason / Note
                  </label>

                  <span className="text-[11px] font-medium text-gray-400">
                    {reason.length}/100
                  </span>
                </div>

                <textarea
                  value={reason}
                  onChange={(event) => {
                    if (event.target.value.length <= 100) {
                      setReason(event.target.value);
                    }
                  }}
                  disabled={status === "Present"}
                  rows={3}
                  placeholder={
                    status === "Present"
                      ? "No reason required for present status"
                      : "Enter reason or note..."
                  }
                  className="w-full resize-none border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 outline-none focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/15 transition-colors disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-7 py-4 border-t border-gray-100 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 bg-white shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="w-full sm:w-auto px-5 py-2.5 rounded-lg border border-gray-200 bg-white font-semibold text-sm text-gray-600 hover:bg-gray-50 hover:text-[#0F2C23] transition-colors disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="w-full sm:w-auto min-w-[155px] flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F2C23] text-white font-semibold text-sm hover:bg-[#1a4034] shadow-md transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Saving...
              </>
            ) : (
              "Save Attendance"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}