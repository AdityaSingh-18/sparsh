"use client";

import React, { useEffect, useState } from "react";
import {
  CalendarDays,
  CheckSquare,
  ChevronDown,
  Clock,
  Loader2,
  Search,
  Users,
  X,
} from "lucide-react";
import { showToast } from "../../ui/Toast";

export default function AttendanceModal({
  onClose,
}: {
  onClose: () => void;
}) {
  const [staff, setStaff] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const today = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
          }).format(new Date());

        const [empRes, attRes] = await Promise.all([
          fetch("/api/employees"),
          fetch(`/api/attendance?date=${today}`),
        ]);

        const empData = await empRes.json();
        const attData = await attRes.json();

        const savedAttendance =
          attData.status === "Success" && attData.data ? attData.data : [];

        const formatted = empData.map((emp: any) => {
          const existingRecord = savedAttendance.find(
            (attendance: any) =>
              attendance.employee_id.toString() === emp.id.toString(),
          );

          return {
            id: emp.id.toString(),
            name: emp.full_name,
            empCode: emp.employee_code,
            role: emp.designation,
            status: existingRecord ? existingRecord.status : "Present",
            selected: false,
            in: existingRecord
              ? existingRecord.check_in || "—"
              : "09:00 AM",
            out: existingRecord
              ? existingRecord.check_out || "—"
              : "06:00 PM",
            hrs:
              existingRecord && existingRecord.status !== "Present"
                ? "—"
                : "09h 00m",
            reason: existingRecord ? existingRecord.remarks || "" : "",
          };
        });

        setStaff(formatted);
      } catch (error) {
        console.error("Failed to load staff:", error);
        showToast("Failed to load staff", "error");
      } finally {
        setIsFetching(false);
      }
    };

    fetchData();
  }, []);

  const toggleSelect = (id: string) => {
    setStaff(
      staff.map((employee) =>
        employee.id === id
          ? { ...employee, selected: !employee.selected }
          : employee,
      ),
    );
  };

  const handleStatusChange = (id: string, newStatus: string) => {
    setStaff(
      staff.map((employee) => {
        if (employee.id === id) {
          const isWorking =
            newStatus === "Present" || newStatus === "Half Day";

          return {
            ...employee,
            status: newStatus,
            in: isWorking
              ? employee.in !== "—"
                ? employee.in
                : "09:00 AM"
              : "—",
            out: isWorking
              ? employee.out !== "—"
                ? employee.out
                : "06:00 PM"
              : "—",
            hrs: isWorking
              ? employee.hrs !== "—"
                ? employee.hrs
                : "09h 00m"
              : "—",
            reason: newStatus === "Present" ? "" : employee.reason,
          };
        }

        return employee;
      }),
    );
  };

  const handleReasonChange = (id: string, newReason: string) => {
    if (newReason.length <= 100) {
      setStaff(
        staff.map((employee) =>
          employee.id === id
            ? { ...employee, reason: newReason }
            : employee,
        ),
      );
    }
  };

  const handleInTimeChange = (id: string, newInTime: string) => {
    setStaff(
      staff.map((employee) =>
        employee.id === id ? { ...employee, in: newInTime } : employee,
      ),
    );
  };

  const handleOutTimeChange = (id: string, newOutTime: string) => {
    setStaff(
      staff.map((employee) =>
        employee.id === id ? { ...employee, out: newOutTime } : employee,
      ),
    );
  };

  const handleSaveAttendance = async () => {
    const selectedStaff = staff.filter((employee) => employee.selected);

    if (selectedStaff.length === 0) {
      showToast(
        "Please select at least one employee to mark attendance.",
        "error",
      );
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: new Date().toISOString().split("T")[0],
          attendanceData: selectedStaff,
        }),
      });

      const result = await response.json();

      if (result.status === "Success") {
        showToast("Attendance Saved Successfully!", "success");
        onClose();
      } else {
        showToast(result.message || "Failed to save", "error");
      }
    } catch {
      showToast("Server Connection Error", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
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

  const selectedCount = staff.filter((employee) => employee.selected).length;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 backdrop-blur-sm p-2 sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isLoading) {
          onClose();
        }
      }}
    >
      <div className="bg-white rounded-2xl sm:rounded-3xl w-[98vw] max-w-[1500px] h-[94vh] max-h-[94vh] shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-4 sm:px-6 lg:px-7 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 bg-white">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Daily Attendance
            </p>

            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#0F2C23] truncate mt-0.5">
              Mark Employee Records
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="w-9 h-9 rounded-full bg-[#0F2C23] text-white flex items-center justify-center shrink-0 hover:bg-[#1a4034] transition-colors disabled:opacity-50"
            aria-label="Close attendance modal"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 min-h-0 bg-[#f8faf9] p-3 sm:p-4 lg:p-5 flex flex-col gap-3 sm:gap-4">
          {/* Controls */}
          <section className="rounded-2xl border border-gray-100 bg-white p-3 sm:p-4 shadow-sm shrink-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,0.9fr)_minmax(260px,1.4fr)_auto] gap-3 items-end">
              {/* Date */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5 block">
                  Attendance Date
                </label>

                <div className="h-11 flex items-center justify-between gap-3 border border-gray-200 bg-white rounded-lg px-3.5 hover:border-[#b89565] transition-colors">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CalendarDays
                      size={17}
                      className="text-[#b89565] shrink-0"
                    />

                    <span className="text-sm font-semibold text-gray-700 truncate">
                      {new Date().toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              </div>

              {/* Department */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5 block">
                  Department
                </label>

                <div className="h-11 flex items-center justify-between gap-3 border border-gray-200 bg-white rounded-lg px-3.5 hover:border-[#b89565] transition-colors">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Users size={17} className="text-[#b89565] shrink-0" />

                    <span className="text-sm font-semibold text-gray-700 truncate">
                      All Departments
                    </span>
                  </div>

                  <ChevronDown
                    size={15}
                    className="text-gray-400 shrink-0"
                  />
                </div>
              </div>

              {/* Search */}
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5 block">
                  Search Staff
                </label>

                <div className="relative">
                  <Search
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                    size={16}
                  />

                  <input
                    placeholder="Search staff by name or employee ID..."
                    className="w-full h-11 border border-gray-200 rounded-lg pl-10 pr-4 text-sm focus:outline-none focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/15 transition-colors"
                  />
                </div>
              </div>

              {/* Apply Selected */}
              <button
                type="button"
                className="h-11 w-full xl:w-auto flex items-center justify-center gap-2 border border-gray-200 bg-white rounded-lg px-4 text-sm font-semibold text-gray-700 hover:border-[#b89565] hover:text-[#0F2C23] transition-colors whitespace-nowrap"
              >
                Apply to Selected ({selectedCount})
                <ChevronDown size={15} className="text-gray-400" />
              </button>
            </div>
          </section>

          {/* Table */}
          <section className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden flex-1 min-h-0 flex flex-col">
            <div className="px-4 sm:px-5 py-3.5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 shrink-0">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#0F2C23]">
                  Employee Attendance
                </h3>

                <p className="text-xs text-gray-400 mt-0.5">
                  Select employees and update their attendance information.
                </p>
              </div>

              <span className="inline-flex self-start sm:self-auto items-center rounded-full border border-[#eadfcf] bg-[#f8f3eb] px-3 py-1 text-xs font-bold text-[#9a7748]">
                {selectedCount} selected
              </span>
            </div>

            <div className="flex-1 min-h-0 w-full overflow-auto custom-scrollbar">
              {isFetching ? (
                <div className="min-h-[320px] h-full flex flex-col items-center justify-center gap-3">
                  <Loader2
                    className="animate-spin text-[#0F2C23]"
                    size={34}
                  />

                  <p className="text-sm font-medium text-gray-500">
                    Loading employee data...
                  </p>
                </div>
              ) : (
                <table className="w-full min-w-[1180px] text-sm text-left border-collapse">
                  <thead className="sticky top-0 z-20 bg-white shadow-sm">
                    <tr>
                      <th className="w-14 px-4 py-3.5 border-b border-gray-100 bg-white">
                        <CheckSquare
                          size={17}
                          className="text-gray-400"
                        />
                      </th>

                      {[
                        "EMPLOYEE",
                        "DESIGNATION",
                        "STATUS",
                        "CHECK IN",
                        "CHECK OUT",
                        "WORKING HOURS",
                        "REASON / NOTE",
                      ].map((header) => (
                        <th
                          key={header}
                          className="px-3 py-3.5 border-b border-gray-100 text-[11px] font-bold text-[#64748b] tracking-wider whitespace-nowrap bg-white"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100 bg-white">
                    {staff.map((employee, index) => (
                      <tr
                        key={employee.id}
                        className="hover:bg-[#f8faf9] transition-colors"
                      >
                        <td className="px-4 py-3.5 align-middle">
                          <input
                            type="checkbox"
                            checked={employee.selected}
                            onChange={() => toggleSelect(employee.id)}
                            className="w-4 h-4 rounded border-gray-300 accent-[#0F2C23] cursor-pointer"
                          />
                        </td>

                        <td className="px-3 py-3.5 align-middle whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-[#E6F0ED] overflow-hidden shrink-0 border border-gray-100">
                              <img
                                src={`https://i.pravatar.cc/150?img=${index + 11}`}
                                alt={employee.name}
                                className="w-full h-full object-cover"
                              />
                            </div>

                            <div className="min-w-0">
                              <p className="font-bold text-gray-800 truncate max-w-[180px]">
                                {employee.name}
                              </p>

                              <p className="text-[11px] text-[#0F2C23] font-bold mt-0.5">
                                {employee.empCode}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-3 py-3.5 align-middle whitespace-nowrap">
                          <span className="text-[13px] font-medium text-[#64748b]">
                            {employee.role || "—"}
                          </span>
                        </td>

                        <td className="px-3 py-3.5 align-middle">
                          <div className="relative w-[138px]">
                            <span
                              className={`absolute left-3 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full ${getStatusColor(
                                employee.status,
                              )} pointer-events-none`}
                            />

                            <select
                              value={employee.status}
                              onChange={(event) =>
                                handleStatusChange(
                                  employee.id,
                                  event.target.value,
                                )
                              }
                              className="w-full appearance-none bg-white border border-gray-200 rounded-lg pl-8 pr-8 py-2 text-xs font-semibold text-gray-700 cursor-pointer focus:outline-none focus:border-[#b89565] hover:border-[#b89565] transition-colors"
                            >
                              <option value="Present">Present</option>
                              <option value="Absent">Absent</option>
                              <option value="Half Day">Half Day</option>
                              <option value="Leave">Leave</option>
                            </select>

                            <ChevronDown
                              size={14}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                            />
                          </div>
                        </td>

                        <td className="px-3 py-3.5 align-middle">
                          {employee.in !== "—" ? (
                            <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 bg-white w-[120px] focus-within:border-[#b89565] transition-colors">
                              <Clock
                                size={14}
                                className="text-gray-400 shrink-0"
                              />

                              <input
                                className="w-full min-w-0 text-xs font-semibold text-gray-700 outline-none bg-transparent"
                                value={employee.in}
                                onChange={(event) =>
                                  handleInTimeChange(
                                    employee.id,
                                    event.target.value,
                                  )
                                }
                              />
                            </div>
                          ) : (
                            <span className="text-gray-400 font-medium">—</span>
                          )}
                        </td>

                        <td className="px-3 py-3.5 align-middle">
                          {employee.out !== "—" ? (
                            <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 bg-white w-[120px] focus-within:border-[#b89565] transition-colors">
                              <Clock
                                size={14}
                                className="text-gray-400 shrink-0"
                              />

                              <input
                                className="w-full min-w-0 text-xs font-semibold text-gray-700 outline-none bg-transparent"
                                value={employee.out}
                                onChange={(event) =>
                                  handleOutTimeChange(
                                    employee.id,
                                    event.target.value,
                                  )
                                }
                              />
                            </div>
                          ) : (
                            <span className="text-gray-400 font-medium">—</span>
                          )}
                        </td>

                        <td className="px-3 py-3.5 align-middle whitespace-nowrap">
                          <span className="text-[13px] font-semibold text-[#64748b]">
                            {employee.hrs}
                          </span>
                        </td>

                        <td className="px-3 py-3.5 align-middle">
                          {employee.status === "Present" ? (
                            <span className="text-gray-400 font-medium">—</span>
                          ) : (
                            <div className="border border-gray-200 rounded-lg px-3 py-2 bg-white w-[180px] focus-within:border-[#b89565] transition-colors">
                              <input
                                type="text"
                                value={employee.reason}
                                onChange={(event) =>
                                  handleReasonChange(
                                    employee.id,
                                    event.target.value,
                                  )
                                }
                                placeholder="Add reason..."
                                className="w-full text-xs font-semibold text-gray-700 outline-none bg-transparent"
                              />

                              <div className="text-[10px] text-gray-400 font-medium mt-1 text-right">
                                {employee.reason.length}/100
                              </div>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}

                    {staff.length === 0 && (
                      <tr>
                        <td
                          colSpan={8}
                          className="px-4 py-16 text-center text-sm font-medium text-gray-400"
                        >
                          No employees found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 lg:px-7 py-4 border-t border-gray-100 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 bg-white shrink-0">
          <p className="text-xs text-gray-400 text-center sm:text-left">
            Only selected employee records will be saved.
          </p>

          <div className="flex flex-col-reverse sm:flex-row gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="w-full sm:w-auto px-5 py-2.5 rounded-lg border border-gray-200 bg-white font-semibold text-sm text-gray-600 hover:bg-gray-50 hover:text-[#0F2C23] transition-colors disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSaveAttendance}
              disabled={isLoading || isFetching}
              className="w-full sm:w-auto min-w-[145px] flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F2C23] text-white font-semibold text-sm hover:bg-[#1a4034] shadow-md transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}