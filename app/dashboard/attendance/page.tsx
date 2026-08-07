"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import {
  useDashboardAccess,
} from "@/lib/auth/DashboardAccessContext";

import {
  CalendarDays,
  ClipboardList,
  UserCheck,
  UserMinus,
  Users,
  UserX,
} from "lucide-react";

import ViewAttendanceModal from "../../Component/admin/attendance/ViewAttendanceModal";
import SingleAttendanceModal from "../../Component/admin/attendance/SingleAttendanceModal";
import UploadAttendanceModal from "../../Component/admin/attendance/UploadAttendanceModal";
import AttendanceTable, {
  type AttendanceListRow,
} from "../../Component/admin/attendance/AttendanceTable";

const getTodayDateValue = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const parseTimeToMinutes = (value: string) => {
  const normalized = value.trim().toUpperCase();

  // Supports: 09:00 AM, 9:00 PM, 09:00:00 AM
  const twelveHourMatch = normalized.match(
    /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)$/,
  );

  if (twelveHourMatch) {
    let hours = Number(twelveHourMatch[1]);
    const minutes = Number(twelveHourMatch[2]);
    const period = twelveHourMatch[4];

    if (hours === 12) {
      hours = 0;
    }

    if (period === "PM") {
      hours += 12;
    }

    return hours * 60 + minutes;
  }

  // Supports: 09:00, 09:00:00, 18:30:00
  const twentyFourHourMatch = normalized.match(
    /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/,
  );

  if (twentyFourHourMatch) {
    const hours = Number(twentyFourHourMatch[1]);
    const minutes = Number(twentyFourHourMatch[2]);

    if (hours > 23 || minutes > 59) {
      return null;
    }

    return hours * 60 + minutes;
  }

  return null;
};

const calculateWorkingHours = (
  checkIn: string | null,
  checkOut: string | null,
) => {
  if (!checkIn || !checkOut) {
    return "—";
  }

  const checkInMinutes = parseTimeToMinutes(checkIn);
  let checkOutMinutes = parseTimeToMinutes(checkOut);

  if (checkInMinutes === null || checkOutMinutes === null) {
    return "—";
  }

  // Handle overnight shifts, such as 10:00 PM to 06:00 AM
  if (checkOutMinutes < checkInMinutes) {
    checkOutMinutes += 24 * 60;
  }

  const totalMinutes = checkOutMinutes - checkInMinutes;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${String(hours).padStart(2, "0")}h ${String(minutes).padStart(2, "0",)}m`;
};

const formatTimeForDisplay = (
  value: string | null | undefined,
) => {
  if (!value || value === "—") {
    return "—";
  }

  const normalized = String(value).trim();

  // Already formatted as 12-hour time
  if (/^\d{1,2}:\d{2}(?::\d{2})?\s*(AM|PM)$/i.test(normalized)) {
    return normalized.toUpperCase();
  }

  // MySQL TIME format: 09:00:00 or 18:00:00
  const match = normalized.match(
    /^(\d{1,2}):(\d{2})(?::\d{2})?$/,
  );

  if (!match) {
    return normalized;
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  if (
    Number.isNaN(hours) ||
    Number.isNaN(minutes) ||
    hours > 23 ||
    minutes > 59
  ) {
    return normalized;
  }

  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 || 12;

  return `${String(displayHour).padStart(2, "0")}:${String(
    minutes,
  ).padStart(2, "0")} ${period}`;
};

export default function AttendanceList() {
  const { can, user } = useDashboardAccess();

  const canUploadAttendance =
    user.role === "admin" ||
    (user.role === "manager" &&
      can("attendance", "view"));

  const canEditPrevious = can(
    "attendance",
    "edit",
  );

  const today = getTodayDateValue();
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedEmpId, setSelectedEmpId] = useState<string | null>(null);
  const [selectedAttendanceEmployee, setSelectedAttendanceEmployee] =
    useState<AttendanceListRow | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const [attendanceList, setAttendanceList] = useState<AttendanceListRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState(today);
  const [departmentFilter, setDepartmentFilter] = useState("All Departments");
  const [statusFilter, setStatusFilter] = useState("All");
  const [departments, setDepartments] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [statsData, setStatsData] = useState({
    total: 0,
    present: 0,
    absent: 0,
    halfDay: 0,
    leave: 0,
  });

  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 10,
    totalItems: 0,
    totalPages: 0,
  });

  const canMarkSelectedDate = selectedDate === today || (selectedDate < today && canEditPrevious);

  const fetchData = useCallback(async () => {
    setIsLoading(true);

    try {
      const params = new URLSearchParams({
        date: selectedDate,
        page: currentPage.toString(),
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
        throw new Error(result.message || "Failed to fetch attendance");
      }

      const formattedList = (Array.isArray(result.data) ? result.data : []).map(
        (employee: any) => {
          const currentStatus = employee.attendance_status || "Not Marked";

          return {
            id: employee.employee_code,
            dbId: String(employee.id),
            name: employee.full_name,
            dept: employee.department || employee.designation || "—",

            checkIn: formatTimeForDisplay(employee.check_in),
            checkOut: formatTimeForDisplay(employee.check_out),

            hours:
              currentStatus === "Present" ||
              currentStatus === "Half Day"
                ? calculateWorkingHours(
                    employee.check_in,
                    employee.check_out,
                  )
                : "—",

            status: currentStatus,
          };
        },
      );

      setAttendanceList(formattedList);
      setDepartments(
        Array.isArray(result.departments) ? result.departments : [],
      );
      setStatsData({
        total: Number(result.stats?.total || 0),
        present: Number(result.stats?.present || 0),
        absent: Number(result.stats?.absent || 0),
        halfDay: Number(result.stats?.halfDay || 0),
        leave: Number(result.stats?.leave || 0),
      });

      setPagination({
        currentPage: Number(result.pagination?.currentPage || 1),
        pageSize: Number(result.pagination?.pageSize || 10),
        totalItems: Number(result.pagination?.totalItems || 0),
        totalPages: Number(result.pagination?.totalPages || 0),
      });

      if (
        result.pagination?.currentPage &&
        result.pagination.currentPage !== currentPage
      ) {
        setCurrentPage(result.pagination.currentPage);
      }
    } catch (error) {
      console.error("Error fetching attendance list:", error);
      setAttendanceList([]);
      setStatsData({
        total: 0,
        present: 0,
        absent: 0,
        halfDay: 0,
        leave: 0,
      });
      setPagination({
        currentPage: 1,
        pageSize: 10,
        totalItems: 0,
        totalPages: 0,
      });
    } finally {
      setIsLoading(false);
    }
  }, [
    currentPage,
    debouncedSearch,
    departmentFilter,
    selectedDate,
    statusFilter,
  ]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setCurrentPage(1);
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [searchTerm]);

  useEffect(() => {
    fetchData();
  }, [fetchData, refreshKey]);

  const stats = [
    {
      title: "Total Employees",
      value: statsData.total.toString().padStart(2, "0"),
      icon: Users,
    },
    {
      title: "Present",
      value: statsData.present.toString().padStart(2, "0"),
      icon: UserCheck,
    },
    {
      title: "Absent",
      value: statsData.absent.toString().padStart(2, "0"),
      icon: UserX,
    },
    {
      title: "Half Day",
      value: statsData.halfDay.toString().padStart(2, "0"),
      icon: UserMinus,
    },
    {
      title: "Leave",
      value: statsData.leave.toString().padStart(2, "0"),
      icon: CalendarDays,
    },
  ];

  const totalPages = pagination.totalPages;

  const handleNextPage = () =>
    setCurrentPage((previous) => Math.min(previous + 1, totalPages));

  const handlePrevPage = () =>
    setCurrentPage((previous) => Math.max(previous - 1, 1));

  const handleDateChange = (value: string) => {
    if (!value || value > today) return;

    setSelectedDate(value);
    setCurrentPage(1);
  };

  return (
    <div className="grid grid-cols-1 gap-6 w-full min-w-0 max-w-full relative">
      <div className="w-full flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#0F2C23]">
            Attendance
          </h1>

          <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
            <Link
              href="/dashboard"
              className="hover:text-[#b89565] transition-colors"
            >
              Dashboard
            </Link>
            <span>›</span>
            <span className="text-gray-700 font-medium">Attendance</span>
          </div>
        </div>

        <Link
          href="/dashboard/attendance/mark-attendance"
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#1a4034] md:w-auto"
        >
          <ClipboardList size={17} />
          Mark Attendance
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 w-full">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 w-full overflow-hidden"
          >
            <div className="w-12 h-12 rounded-full bg-[#0F2C23] flex items-center justify-center text-[#b89565] shrink-0">
              <stat.icon size={20} strokeWidth={2} />
            </div>
            <div className="truncate w-full">
              <p className="text-xs text-gray-500 font-semibold mb-0.5 truncate">
                {stat.title}
              </p>
              <h3 className="text-xl font-bold text-[#0F2C23] truncate">
                {stat.value}
              </h3>
            </div>
          </div>
        ))}
      </div>

      <AttendanceTable
        canMarkAttendance={canMarkSelectedDate}
        canUploadAttendance={canUploadAttendance}
        onUploadAttendance={() => setIsUploadModalOpen(true)}
        attendanceList={attendanceList}
        isLoading={isLoading}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedDate={selectedDate}
        maxDate={today}
        onDateChange={handleDateChange}
        departments={departments}
        departmentFilter={departmentFilter}
        onDepartmentChange={(value) => {
          setDepartmentFilter(value);
          setCurrentPage(1);
        }}
        statusFilter={statusFilter}
        onStatusChange={(value) => {
          setStatusFilter(value);
          setCurrentPage(1);
        }}
        currentPage={currentPage}
        pagination={pagination}
        onPreviousPage={handlePrevPage}
        onNextPage={handleNextPage}
        onRefresh={() => setRefreshKey((previous) => previous + 1)}
        onViewDetails={(employee) => {
          setSelectedEmpId(employee.dbId);
          setIsDetailsModalOpen(true);
        }}
        onMarkAttendance={(employee) => {
          if (!canMarkSelectedDate)   return;
          setSelectedAttendanceEmployee(employee);
        }}
      />

      {isDetailsModalOpen && selectedEmpId && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-6xl">
            <ViewAttendanceModal
              employeeId={selectedEmpId}
              onClose={() => setIsDetailsModalOpen(false)}
            />
          </div>
        </div>
      )}

      {canUploadAttendance && isUploadModalOpen && (
        <UploadAttendanceModal
          onClose={() => setIsUploadModalOpen(false)}
          onUploaded={({ previousDateIgnored }) => {
            if (previousDateIgnored) {
              setSelectedDate(today);
            }

            setCurrentPage(1);
            setRefreshKey((previous) => previous + 1);
          }}
        />
      )}

      {canMarkSelectedDate && selectedAttendanceEmployee && (
        <SingleAttendanceModal
          employee={selectedAttendanceEmployee}
          selectedDate={selectedDate}
          onClose={() => setSelectedAttendanceEmployee(null)}
          onSaved={() => {
            setRefreshKey((previous) => previous + 1);
          }}
        />
      )}
    </div>
  );
}