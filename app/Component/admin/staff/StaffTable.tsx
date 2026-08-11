"use client";

import {
  ChevronLeft,
  ChevronRight,
  Edit2,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  User,
} from "lucide-react";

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

type Pagination = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

type StaffTableProps = {
  canEdit: boolean;
  canDelete: boolean;
  employees: Employee[];
  departments: string[];
  shifts: string[];
  isLoading: boolean;
  errorMessage: string;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  departmentFilter: string;
  onDepartmentFilterChange: (value: string) => void;
  employmentTypeFilter: EmploymentTypeFilter;
  onEmploymentTypeFilterChange: (value: EmploymentTypeFilter) => void;
  shiftFilter: string;
  onShiftFilterChange: (value: string) => void;
  startEntry: number;
  endEntry: number;
  pagination: Pagination;
  currentPage: number;
  totalPages: number;
  onPreviousPage: () => void;
  onNextPage: () => void;
  onRefresh: () => void;
  onView: (employeeId: number) => void;
  onEdit: (employeeId: number) => void;
  onDelete: (employee: Employee) => void;
  formatDate: (value?: string | null) => string;
};

type TableHeader = {
  label: string;
  align: string;
};

const TABLE_HEADERS: TableHeader[] = [
  { label: "EMPLOYEE", align: "text-left" },
  { label: "CONTACT", align: "text-left" },
  { label: "DEPARTMENT", align: "text-center" },
  { label: "DESIGNATION", align: "text-center" },
  { label: "EMPLOYMENT", align: "text-center" },
  { label: "SHIFT", align: "text-center" },
  { label: "JOINING DATE", align: "text-center" },
  { label: "SALARY", align: "text-center" },
  { label: "ACTIONS", align: "text-center" },
];

const EMPLOYMENT_TYPES: EmploymentType[] = [
  "Full Time",
  "Part Time",
  "Contract",
];

const SHIFT_TYPES = [
  "Morning Shift",
  "Evening Shift",
  "Night Shift",
] as const;

export default function StaffTable({
  canEdit,
  canDelete,
  employees,
  departments,
  shifts,
  isLoading,
  errorMessage,
  searchTerm,
  onSearchChange,
  departmentFilter,
  onDepartmentFilterChange,
  employmentTypeFilter,
  onEmploymentTypeFilterChange,
  shiftFilter,
  onShiftFilterChange,
  startEntry,
  endEntry,
  pagination,
  currentPage,
  totalPages,
  onPreviousPage,
  onNextPage,
  onRefresh,
  onView,
  onEdit,
  onDelete,
  formatDate,
}: StaffTableProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col w-full min-w-0 overflow-hidden relative">
      {/* Filters */}
      <div className="grid w-full grid-cols-1 gap-4 border-b border-gray-100 bg-white p-4 sm:p-5 xl:grid-cols-[minmax(260px,1.2fr)_minmax(0,2fr)_auto] xl:items-end">
        <div>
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
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search employee, code, email or phone..."
              className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-4 text-sm outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
              Department
            </span>

            <select
              value={departmentFilter}
              onChange={(event) => onDepartmentFilterChange(event.target.value)}
              className="w-full min-w-0 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
              aria-label="Filter employee department"
            >
              <option value="All">All Departments</option>

              {departments.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
              Employment Type
            </span>

            <select
              value={employmentTypeFilter}
              onChange={(event) =>
                onEmploymentTypeFilterChange(
                  event.target.value as EmploymentTypeFilter,
                )
              }
              className="w-full min-w-0 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
              aria-label="Filter employee employment type"
            >
              <option value="All">All Employment</option>

              {EMPLOYMENT_TYPES.map((employmentType) => (
                <option key={employmentType} value={employmentType}>
                  {employmentType}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
              Shift
            </span>

            <select
              value={shiftFilter}
              onChange={(event) => onShiftFilterChange(event.target.value)}
              className="w-full min-w-0 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
              aria-label="Filter employee shift"
            >
              <option value="All">All Shifts</option>

              {SHIFT_TYPES.map((shift) => (
                <option key={shift} value={shift}>
                  {shift}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 text-sm font-medium text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
            title="Refresh employees"
            aria-label="Refresh employees"
          >
            <RefreshCw size={18} className={isLoading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      <div className="w-full shrink-0 flex items-center justify-between gap-4 bg-[#f8faf9] border-t border-gray-100 text-sm text-gray-500 p-4 sm:p-5">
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
            disabled={currentPage === 1}
            className="w-8 h-8 flex items-center justify-center rounded border border-gray-200 hover:bg-gray-50 disabled:opacity-50"
            aria-label="Previous page"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="h-8 min-w-8 px-4 flex items-center justify-center rounded-lg bg-[#0F2C23] text-white text-sm font-semibold shadow-sm">
            {currentPage}
          </div>

          <button
            type="button"
            onClick={onNextPage}
            disabled={currentPage === totalPages || totalPages === 0}
            className="w-8 h-8 flex items-center justify-center rounded border border-gray-200 hover:bg-gray-50 disabled:opacity-50"
            aria-label="Next page"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="w-full overflow-auto bg-white relative [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-50 [&::-webkit-scrollbar-thumb]:bg-gray-300 hover:[&::-webkit-scrollbar-thumb]:bg-gray-400 [&::-webkit-scrollbar-thumb]:rounded-full">
        {isLoading ? (
          <div className="py-20 text-center text-gray-400">
            <Loader2
              size={28}
              className="animate-spin mx-auto mb-3 text-[#0F2C23]"
            />
            <p className="font-bold">Loading employee records...</p>
          </div>
        ) : errorMessage ? (
          <div className="py-16 px-6 text-center">
            <p className="font-bold text-red-500">
              Employee records could not be loaded
            </p>
            <p className="text-sm text-gray-500 mt-2">{errorMessage}</p>
          </div>
        ) : (
          <table className="w-full border-collapse">
            <thead className="sticky top-0 z-20 bg-white shadow-sm">
              <tr>
                {TABLE_HEADERS.map((header) => (
                  <th
                    key={header.label}
                    className={`p-4 text-[12px] font-bold text-[#64748b] tracking-wider border-b border-gray-100 whitespace-nowrap ${header.align} ${
                      header.label === "ACTIONS"
                        ? "sticky right-0 z-30 bg-white shadow-[-4px_0_10px_rgba(0,0,0,0.02)]"
                        : "bg-white/95 backdrop-blur-sm"
                    }`}
                  >
                    {header.label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="bg-white">
              {employees.map((employee) => (
                <tr
                  key={employee.id}
                  className="hover:bg-slate-50/50 transition-colors group border-b border-gray-50 last:border-none"
                >
                  <td className="p-4 whitespace-nowrap text-left">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#E6F0ED] overflow-hidden flex items-center justify-center shrink-0">
                        {employee.profilePhoto ? (
                          <img
                            src={employee.profilePhoto}
                            alt={employee.fullName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User size={17} className="text-[#0F2C23]" />
                        )}
                      </div>

                      <div>
                        <p className="text-sm font-bold text-[#334155]">
                          {employee.fullName}
                        </p>
                        <p className="text-xs font-bold text-[#047857] mt-0.5">
                          {employee.employeeCode}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="p-4 whitespace-nowrap text-left">
                    <p className="text-[13px] font-medium text-[#475569]">
                      {employee.phoneNumber || "—"}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {employee.email || "—"}
                    </p>
                  </td>

                  <td className="p-4 text-center whitespace-nowrap">
                    <span className="bg-[#f1f5f9] text-[#475569] text-xs uppercase font-semibold px-3 py-1.5 rounded-md">
                      {employee.department}
                    </span>
                  </td>

                  <td className="p-4 text-center whitespace-nowrap text-sm font-medium text-[#64748b]">
                    {employee.designation}
                  </td>

                  <td className="p-4 text-center whitespace-nowrap">
                    <span className="inline-flex px-3 py-1.5 rounded-full uppercase border border-green-100 bg-green-50 text-green-700 text-xs font-bold">
                      {employee.employmentType}
                    </span>
                  </td>

                  <td className="p-4 text-center whitespace-nowrap text-sm font-medium text-[#64748b]">
                    {employee.shift}
                  </td>

                  <td className="p-4 text-center whitespace-nowrap text-sm font-medium text-[#64748b]">
                    {formatDate(employee.joiningDate)}
                  </td>

                  <td className="p-4 text-center whitespace-nowrap text-sm font-bold text-[#334155]">
                    ₹{" "}
                    {Number(employee.monthlySalary || 0).toLocaleString(
                      "en-IN",
                    )}
                  </td>

                  <td className="p-4 sticky right-0 bg-white group-hover:bg-slate-50 shadow-[-4px_0_10px_rgba(0,0,0,0.02)] z-20 transition-colors">
                    <div className="flex justify-center items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onView(employee.id)}
                        className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-600 transition-all bg-white"
                        aria-label={`View ${employee.fullName}`}
                        title="View employee"
                      >
                        <Eye className="h-5 w-5 sm:h-4 sm:w-4" />
                      </button>

                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => onEdit(employee.id)}
                          className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:border-green-300 hover:text-green-600 transition-all bg-white"
                          aria-label={`Edit ${employee.fullName}`}
                          title="Edit employee"
                        >
                          <Edit2 className="h-5 w-5 sm:h-4 sm:w-4" />
                        </button>
                      )}

                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => onDelete(employee)}
                          className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:border-red-300 hover:text-red-600 transition-all bg-white"
                          aria-label={`Delete ${employee.fullName}`}
                          title="Delete employee"
                        >
                          <Trash2 className="h-5 w-5 sm:h-4 sm:w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {employees.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="py-16 text-center text-gray-400 font-medium bg-white"
                  >
                    No employee records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <div className="p-4 sm:p-5 border-t border-gray-100 flex items-center justify-center bg-white">
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPreviousPage}
            disabled={currentPage === 1}
            className="h-10 px-4 flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-40"
          >
            <ChevronLeft size={17} />
            Prev
          </button>

          <div className="h-10 min-w-10 px-4 flex items-center justify-center rounded-lg bg-[#0F2C23] text-white text-sm font-semibold shadow-sm">
            {currentPage}
          </div>

          <button
            type="button"
            onClick={onNextPage}
            disabled={currentPage === totalPages || totalPages === 0}
            className="h-10 px-4 flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-40"
          >
            Next
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}