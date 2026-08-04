"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { showToast } from "../../Component/ui/Toast";

import {
  useDashboardAccess,
} from "@/lib/auth/DashboardAccessContext";

import {
  BriefcaseBusiness,
  Building2,
  IndianRupee,
  Plus,
  Users,
} from "lucide-react";

import StaffTable from "../../Component/admin/staff/StaffTable";
import AddEmployeeModal from "../../Component/admin/staff/AddEmployeeModal";
import ViewEmployeeModal from "../../Component/admin/staff/ViewEmployeeModal";
import EditEmployeeModal from "../../Component/admin/staff/EditEmployeeModal";
import DeleteEmployeeModal from "../../Component/admin/staff/DeleteEmployeeModal";

type EmploymentType = "Full Time" | "Part Time" | "Contract";
type EmploymentTypeFilter = "All" | EmploymentType;

type Employee = {
  id: number;
  profilePhoto?: string | null;
  fullName: string;
  employeeCode: string;
  phoneNumber?: string | null;
  email?: string | null;
  department: string;
  designation: string;
  employmentType: EmploymentType;
  shift: string;
  joiningDate?: string | null;
  monthlySalary?: number | string | null;
};

type StaffStats = {
  totalEmployees: number;
  totalDepartments: number;
  fullTimeEmployees: number;
  joinedThisMonth: number;
  monthlyPayroll: number;
};

type Pagination = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

type StaffFilters = {
  departments: string[];
  shifts: string[];
};

type DeleteEmployeeApiResponse =
  | {
      success: true;
      message?: string;
    }
  | {
      success: false;
      error?: string;
      message?: string;
    };

type StaffApiResponse =
  | {
      success: true;
      data: Employee[];
      stats: StaffStats;
      pagination: Pagination;
      filters?: StaffFilters;
    }
  | {
      success: false;
      error?: string;
    };

export default function StaffManagementPage() {
  const { can } = useDashboardAccess();
  
  const canAdd = can("staff", "add");
  const canEdit = can("staff", "edit");
  const canDelete = can("staff", "delete");
  
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [shifts, setShifts] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [employmentTypeFilter, setEmploymentTypeFilter] =
    useState<EmploymentTypeFilter>("All");
  const [shiftFilter, setShiftFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(
    null,
  );
  const [editEmployeeId, setEditEmployeeId] = useState<number | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalDepartments: 0,
    fullTimeEmployees: 0,
    joinedThisMonth: 0,
    monthlyPayroll: 0,
  });

  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 20,
    totalItems: 0,
    totalPages: 0,
  });

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setCurrentPage(1);
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [searchTerm]);

  useEffect(() => {
    const fetchStaff = async () => {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const params = new URLSearchParams({
          page: currentPage.toString(),
          department: departmentFilter,
          employmentType: employmentTypeFilter,
          shift: shiftFilter,
        });

        if (debouncedSearch) {
          params.set("search", debouncedSearch);
        }

        const response = await fetch(`/api/staff?${params.toString()}`, {
          cache: "no-store",
        });

        const responseText = await response.text();
        let result: StaffApiResponse;

        try {
          result = JSON.parse(responseText) as StaffApiResponse;
        } catch {
          throw new Error(
            "Staff API returned HTML instead of JSON. Check app/api/staff/route.ts.",
          );
        }

        if (!response.ok || !result.success) {
          const apiError = result.success === false ? result.error : undefined;

          throw new Error(apiError || "Failed to fetch employees.");
        }

        setEmployees(Array.isArray(result.data) ? result.data : []);
        setStats(result.stats);
        setPagination(result.pagination);
        setDepartments(result.filters?.departments || []);
        setShifts(result.filters?.shifts || []);

        if (
          result.pagination?.currentPage &&
          result.pagination.currentPage !== currentPage
        ) {
          setCurrentPage(result.pagination.currentPage);
        }
      } catch (error) {
        console.error("Staff fetch error:", error);
        setEmployees([]);
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to fetch employees.",
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchStaff();
  }, [
    currentPage,
    debouncedSearch,
    departmentFilter,
    employmentTypeFilter,
    shiftFilter,
    refreshKey,
  ]);

  const formatDate = (value?: string | null) => {
    if (!value) return "—";

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const totalPages = pagination.totalPages;

  const startEntry =
    pagination.totalItems === 0
      ? 0
      : (pagination.currentPage - 1) * pagination.pageSize + 1;

  const endEntry = Math.min(
    pagination.currentPage * pagination.pageSize,
    pagination.totalItems,
  );

  const statCards = [
    {
      title: "Total Employees",
      value: stats.totalEmployees.toLocaleString("en-IN"),
      icon: Users,
    },
    {
      title: "Departments",
      value: stats.totalDepartments.toLocaleString("en-IN"),
      icon: Building2,
    },
    {
      title: "Full Time",
      value: stats.fullTimeEmployees.toLocaleString("en-IN"),
      icon: BriefcaseBusiness,
    },
    {
      title: "Monthly Payroll",
      value: `₹ ${Number(stats.monthlyPayroll || 0).toLocaleString("en-IN")}`,
      icon: IndianRupee,
    },
  ];

  const handleDepartmentFilterChange = (value: string) => {
    setDepartmentFilter(value);
    setCurrentPage(1);
  };

  const handleEmploymentTypeFilterChange = (value: EmploymentTypeFilter) => {
    setEmploymentTypeFilter(value);
    setCurrentPage(1);
  };

  const handleShiftFilterChange = (value: string) => {
    setShiftFilter(value);
    setCurrentPage(1);
  };

  const handlePreviousPage = () => {
    setCurrentPage((previous) => Math.max(previous - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage((previous) => Math.min(previous + 1, totalPages));
  };

  const handleRefresh = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const handleOpenAddModal = () => {
    if (!canAdd) return;

    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (employeeId: number) => {
    if (!canEdit) return;

    setEditEmployeeId(employeeId);
  };

  const handleOpenDeleteModal = (employee: Employee) => {
    if (!canDelete || isDeleting) return;

    setEmployeeToDelete(employee);
    setIsDeleteModalOpen(true);
  };

  const handleCloseDeleteModal = (value: boolean) => {
    if (isDeleting)  return;

    setIsDeleteModalOpen(value);
    if (!value) {
      setEmployeeToDelete(null);
    }
  };

  const handleDeleteEmployee = async () => {
    if (!canDelete || !employeeToDelete || isDeleting) return;

    const employeeId = employeeToDelete.id;
    setIsDeleting(true);

    try {
      const response = await fetch(`/api/staff/${employeeId}`, {
        method: "DELETE",
        cache: "no-store",
      });

      const responseText = await response.text();
      let result: DeleteEmployeeApiResponse;

      try {
        result = JSON.parse(responseText) as DeleteEmployeeApiResponse;
      } catch {
        throw new Error(
          "Delete API returned HTML instead of JSON. Check app/api/staff/[employeeId]/route.ts.",
        );
      }

      if (!response.ok || !result.success) {
        const apiError =
          result.success === false
            ? result.error || result.message
            : undefined;

        throw new Error(apiError || "Failed to delete employee.");
      }

      setSelectedEmployeeId((current) =>
        current === employeeId ? null : current,
      );
      setEditEmployeeId((current) =>
        current === employeeId ? null : current,
      );

      setIsDeleteModalOpen(false);
      setEmployeeToDelete(null);

      if (employees.length === 1 && currentPage > 1) {
        setCurrentPage((previous) => Math.max(previous - 1, 1));
      } else {
        setRefreshKey((previous) => previous + 1);
      }

      showToast("Employee deleted successfully.","success");
    } catch (error) {
      console.error("Delete employee error:", error);

      showToast(
        error instanceof Error
          ? error.message
          : "Failed to delete employee.",
        "error",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 w-full min-w-0 max-w-full relative">
      <div className="w-full flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#0F2C23]">
            Staff Management
          </h1>

          <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
            <Link
              href="/dashboard"
              className="hover:text-[#b89565] transition-colors"
            >
              Dashboard
            </Link>
            <span>›</span>
            <span className="text-gray-700 font-medium">Staff Management</span>
          </div>
        </div>

        {canAdd && (
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="w-full md:w-auto bg-[#0F2C23] text-white px-5 py-2.5 rounded-lg flex items-center justify-center gap-2 hover:bg-[#1a4034] transition-colors shadow-md text-sm font-medium"
          >
            <Plus size={18} />
            Add Employee
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        {statCards.map((stat) => (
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

      <StaffTable
        canEdit={canEdit}
        canDelete={canDelete}
        employees={employees}
        departments={departments}
        shifts={shifts}
        isLoading={isLoading}
        errorMessage={errorMessage}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        departmentFilter={departmentFilter}
        onDepartmentFilterChange={handleDepartmentFilterChange}
        employmentTypeFilter={employmentTypeFilter}
        onEmploymentTypeFilterChange={handleEmploymentTypeFilterChange}
        shiftFilter={shiftFilter}
        onShiftFilterChange={handleShiftFilterChange}
        startEntry={startEntry}
        endEntry={endEntry}
        pagination={pagination}
        currentPage={currentPage}
        totalPages={totalPages}
        onPreviousPage={handlePreviousPage}
        onNextPage={handleNextPage}
        onRefresh={handleRefresh}
        onView={setSelectedEmployeeId}
        onEdit={handleOpenEditModal}
        onDelete={handleOpenDeleteModal}
        formatDate={formatDate}
      />

      {canAdd && (
        <AddEmployeeModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSaved={() => {
            setIsAddModalOpen(false);
            setRefreshKey((previous) => previous + 1);
          }}
        />
      )}

      <ViewEmployeeModal
        isOpen={selectedEmployeeId !== null}
        employeeId={selectedEmployeeId}
        canEdit={canEdit}
        onClose={() => setSelectedEmployeeId(null)}
        onEdit={(employeeId) => {
          if (!canEdit) return;

          setSelectedEmployeeId(null);
          handleOpenEditModal(employeeId);
        }}
      />

      {canEdit && (
        <EditEmployeeModal
          isOpen={editEmployeeId !== null}
          employeeId={editEmployeeId}
          onClose={() => setEditEmployeeId(null)}
          onSaved={() => {
            setEditEmployeeId(null);
            setRefreshKey((previous) => previous + 1);
          }}
        />
      )}

      {canDelete && isDeleteModalOpen && employeeToDelete && (
        <DeleteEmployeeModal
          employeeToDelete={employeeToDelete}
          setIsDeleteModalOpen={handleCloseDeleteModal}
          handleDeleteEmployee={handleDeleteEmployee}
          isDeleting={isDeleting}
        />
      )}
    </div>
  );
}
