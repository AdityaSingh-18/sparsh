"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useDashboardAccess } from "@/lib/auth/DashboardAccessContext";

import { ArrowLeft, Loader2, Save } from "lucide-react";
import { showToast } from "../../../Component/ui/Toast";

import MarkAttendance, {
  type AttendanceStatus,
  type MarkAttendancePagination as Pagination,
  type MarkAttendanceRow as StaffRow,
} from "../../../Component/admin/attendance/MarkAttendance";

const getTodayDateValue = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const normalizeTime = (value: unknown, fallback: string) => {
  const text = String(value ?? "").trim();

  if (!text || text === "—") return fallback;

  const twelveHourMatch = text.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

  if (twelveHourMatch) {
    let hour = Number(twelveHourMatch[1]);
    const minute = twelveHourMatch[2];
    const period = twelveHourMatch[3].toUpperCase();

    if (period === "PM" && hour !== 12) {
      hour += 12;
    }

    if (period === "AM" && hour === 12) {
      hour = 0;
    }

    return `${String(hour).padStart(2, "0")}:${minute}`;
  }

  const twentyFourHourMatch = text.match(/^(\d{1,2}):(\d{2})/);

  if (twentyFourHourMatch) {
    return `${twentyFourHourMatch[1].padStart(
      2,
      "0",
    )}:${twentyFourHourMatch[2]}`;
  }

  return fallback;
};

export default function MarkAttendancePage() {
  const { can } = useDashboardAccess();

  const canEditPrevious = can("attendance", "edit");

  const router = useRouter();
  const today = getTodayDateValue();

  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [draftRecords, setDraftRecords] = useState<Record<string, StaffRow>>(
    {},
  );

  const draftRecordsRef = useRef<Record<string, StaffRow>>({});
  const [departments, setDepartments] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState(today);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [departmentFilter, setDepartmentFilter] = useState("All Departments");
  const [statusFilter, setStatusFilter] = useState("All");
  const [bulkStatus, setBulkStatus] = useState<AttendanceStatus>("Present");

  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    pageSize: 20,
    totalItems: 0,
    totalPages: 0,
  });

  const [isFetching, setIsFetching] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setCurrentPage(1);
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [searchTerm]);

  useEffect(() => {
    draftRecordsRef.current = draftRecords;
  }, [draftRecords]);

  const fetchStaff = useCallback(async () => {
    setIsFetching(true);

    try {
      const params = new URLSearchParams({
        date: selectedDate,
        page: String(currentPage),
        pageSize: "20",
        mode: "mark",
        department: departmentFilter,
        status: statusFilter,
      });

      if (debouncedSearch) {
        params.set("search", debouncedSearch);
      }

      const response = await fetch(`/api/attendance?${params.toString()}`, {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || result.status !== "Success") {
        throw new Error(result.message || "Failed to load employees.");
      }

      const rows: StaffRow[] = (
        Array.isArray(result.data) ? result.data : []
      ).map((employee: any) => {
        const id = String(employee.id);
        const savedDraft = draftRecordsRef.current[id];

        const savedStatus = (employee.attendance_status ||
          "Not Marked") as AttendanceStatus;
        const isWorking =
          savedStatus === "Present" || savedStatus === "Half Day";

        const baseRow: StaffRow = {
          id,
          employeeCode: employee.employee_code || `EMP-${id}`,
          name: employee.full_name || "Unnamed Employee",
          department: employee.department || "—",
          designation: employee.designation || "—",
          profilePhoto: employee.profile_photo || "",
          status: savedStatus,
          checkIn: isWorking ? normalizeTime(employee.check_in, "09:00") : "",
          checkOut: isWorking ? normalizeTime(employee.check_out, "18:00") : "",
          reason: employee.remarks || "",
          selected: false,
        };

        return savedDraft
          ? {
              ...baseRow,
              ...savedDraft,
            }
          : baseRow;
      });

      setStaff(rows);

      setDepartments(
        Array.isArray(result.departments) ? result.departments : [],
      );

      const nextPagination = {
        currentPage: Number(result.pagination?.currentPage || 1),
        pageSize: Number(result.pagination?.pageSize || 20),
        totalItems: Number(result.pagination?.totalItems || 0),
        totalPages: Number(result.pagination?.totalPages || 0),
      };

      setPagination(nextPagination);

      if (nextPagination.currentPage !== currentPage) {
        setCurrentPage(nextPagination.currentPage);
      }
    } catch (error) {
      console.error("Mark attendance fetch error:", error);

      setStaff([]);
      setPagination({
        currentPage: 1,
        pageSize: 20,
        totalItems: 0,
        totalPages: 0,
      });

      showToast(
        error instanceof Error ? error.message : "Failed to load employees.",
        "error",
      );
    } finally {
      setIsFetching(false);
    }
  }, [
    currentPage,
    debouncedSearch,
    departmentFilter,
    selectedDate,
    statusFilter,
  ]);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff, refreshKey]);

  const updateEmployee = (
    employeeId: string,
    updater: (employee: StaffRow) => StaffRow,
  ) => {
    setStaff((previous) =>
      previous.map((employee) =>
        employee.id === employeeId ? updater(employee) : employee,
      ),
    );

    setDraftRecords((previous) => {
      const visibleEmployee = staff.find(
        (employee) => employee.id === employeeId,
      );

      if (!visibleEmployee) {
        return previous;
      }

      return {
        ...previous,
        [employeeId]: updater(previous[employeeId] || visibleEmployee),
      };
    });
  };

  const handleStatusChange = (employeeId: string, status: AttendanceStatus) => {
    updateEmployee(employeeId, (employee) => {
      const isWorking = status === "Present" || status === "Half Day";

      return {
        ...employee,
        status,
        checkIn: isWorking ? employee.checkIn || "09:00" : "",
        checkOut: isWorking ? employee.checkOut || "18:00" : "",
        reason: status === "Present" ? "" : employee.reason,
      };
    });
  };

  const selectedRecords = useMemo(
    () => Object.values(draftRecords).filter((employee) => employee.selected),
    [draftRecords],
  );

  const visibleSelectedCount = staff.filter(
    (employee) => employee.selected,
  ).length;

  const allVisibleSelected =
    staff.length > 0 && visibleSelectedCount === staff.length;

  const toggleEmployee = (employeeId: string) => {
    updateEmployee(employeeId, (employee) => ({
      ...employee,
      selected: !employee.selected,
    }));
  };

  const toggleAllVisible = () => {
    const nextSelected = !allVisibleSelected;

    const updatedRows = staff.map((employee) => ({
      ...employee,
      selected: nextSelected,
    }));

    setStaff(updatedRows);

    setDraftRecords((previous) => {
      const next = { ...previous };

      for (const employee of updatedRows) {
        next[employee.id] = employee;
      }

      return next;
    });
  };

  const applyBulkStatus = () => {
    if (selectedRecords.length === 0) {
      showToast("Select at least one employee first.", "error");
      return;
    }

    setDraftRecords((previous) => {
      const next = { ...previous };

      for (const [id, employee] of Object.entries(next)) {
        if (!employee.selected) continue;

        const isWorking = bulkStatus === "Present" || bulkStatus === "Half Day";

        next[id] = {
          ...employee,
          status: bulkStatus,
          checkIn: isWorking ? employee.checkIn || "09:00" : "",
          checkOut: isWorking ? employee.checkOut || "18:00" : "",
          reason: bulkStatus === "Present" ? "" : employee.reason,
        };
      }

      return next;
    });

    setStaff((previous) =>
      previous.map((employee) => {
        if (!employee.selected) {
          return employee;
        }

        const isWorking = bulkStatus === "Present" || bulkStatus === "Half Day";

        return {
          ...employee,
          status: bulkStatus,
          checkIn: isWorking ? employee.checkIn || "09:00" : "",
          checkOut: isWorking ? employee.checkOut || "18:00" : "",
          reason: bulkStatus === "Present" ? "" : employee.reason,
        };
      }),
    );

    showToast(
      `${bulkStatus} applied to ${selectedRecords.length} selected employee${
        selectedRecords.length === 1 ? "" : "s"
      }.`,
      "success",
    );
  };

  const handleDateChange = (value: string) => {
    if (!value || value > today) {
      return;
    }

    if (value < today && !canEditPrevious) {
      showToast("You do not have permission to edit previous attendance");
      return;
    }

    setSelectedDate(value);
    setCurrentPage(1);
    draftRecordsRef.current = {};
    setDraftRecords({});
    setStaff([]);
  };

  const handleSave = async () => {
    if (selectedDate > today) {
      showToast("Future attendance cannot be updated.");
      return;
    }

    if (selectedDate < today && !canEditPrevious) {
      showToast(
        "You do not have permission to edit previous attendance.",
        "error",
      );

      return;
    }

    if (selectedRecords.length === 0) {
      showToast("Select at least one employee to save attendance.", "error");
      return;
    }

    const invalidRecord = selectedRecords.find(
      (employee) => employee.status === "Not Marked",
    );

    if (invalidRecord) {
      showToast(
        `Choose an attendance status for ${invalidRecord.name}.`,
        "error",
      );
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
          attendanceData: selectedRecords.map((employee) => ({
            id: employee.id,
            status: employee.status,
            in: employee.checkIn || null,
            out: employee.checkOut || null,
            reason: employee.reason.trim(),
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok || result.status !== "Success") {
        throw new Error(result.message || "Failed to save attendance.");
      }

      showToast(
        `${selectedRecords.length} attendance record${
          selectedRecords.length === 1 ? "" : "s"
        } saved successfully.`,
        "success",
      );

      draftRecordsRef.current = {};
      setDraftRecords({});
      router.push("/dashboard/attendance");
      router.refresh();
    } catch (error) {
      console.error("Save attendance error:", error);

      showToast(
        error instanceof Error ? error.message : "Failed to save attendance.",
        "error",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="grid min-w-0 grid-cols-1 gap-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/attendance"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 shadow-sm transition-colors hover:border-[#b89565] hover:text-[#0F2C23]"
              aria-label="Back to attendance"
            >
              <ArrowLeft size={18} />
            </Link>

            <div>
              <h1 className="font-serif text-2xl font-bold text-[#0F2C23] sm:text-3xl">
                Mark Attendance
              </h1>

              <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                <Link
                  href="/dashboard"
                  className="hover:text-[#b89565] transition-colors"
                >
                  Dashboard
                </Link>
                <span>›</span>
                <Link
                  href="/dashboard/attendance"
                  className="hover:text-[#b89565] transition-colors"
                >
                  Attendance
                </Link>
                <span>›</span>
                <p className="text-gray-700 font-medium">Mark Attendance</p>
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving || selectedRecords.length === 0}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F2C23] px-5 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-50 md:w-auto"
        >
          {isSaving ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}

          {isSaving
            ? "Saving..."
            : `Save Attendance (${selectedRecords.length})`}
        </button>
      </div>

      <MarkAttendance
        selectedDate={selectedDate}
        maxDate={today}
        onDateChange={handleDateChange}
        selectedCount={selectedRecords.length}
        departments={departments}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        departmentFilter={departmentFilter}
        onDepartmentChange={(value) => {
          setDepartmentFilter(value);
          setCurrentPage(1);
        }}
        statusFilter={statusFilter}
        onStatusFilterChange={(value) => {
          setStatusFilter(value);
          setCurrentPage(1);
        }}
        bulkStatus={bulkStatus}
        onBulkStatusChange={setBulkStatus}
        onApplyBulkStatus={applyBulkStatus}
        staff={staff}
        isFetching={isFetching}
        onRefresh={() => setRefreshKey((previous) => previous + 1)}
        pagination={pagination}
        allVisibleSelected={allVisibleSelected}
        onToggleAllVisible={toggleAllVisible}
        onToggleEmployee={toggleEmployee}
        onStatusChange={handleStatusChange}
        onCheckInChange={(employeeId, value) =>
          updateEmployee(employeeId, (current) => ({
            ...current,
            checkIn: value,
          }))
        }
        onCheckOutChange={(employeeId, value) =>
          updateEmployee(employeeId, (current) => ({
            ...current,
            checkOut: value,
          }))
        }
        onReasonChange={(employeeId, value) =>
          updateEmployee(employeeId, (current) => ({
            ...current,
            reason: value,
          }))
        }
        onPreviousPage={() =>
          setCurrentPage((previous) => Math.max(previous - 1, 1))
        }
        onNextPage={() =>
          setCurrentPage((previous) =>
            Math.min(previous + 1, pagination.totalPages),
          )
        }
        isSaving={isSaving}
        onSave={handleSave}
      />
    </div>
  );
}