"use client";

import type { ChangeEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Edit2,
  Eye,
  Loader2,
  RefreshCw,
  Search,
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

export default function StaffTable({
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
  formatDate,
}: StaffTableProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col w-full min-w-0 overflow-hidden relative">
      <div className="p-4 sm:p-5 border-b border-gray-100 bg-white">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(280px,2fr)_minmax(160px,1fr)_minmax(160px,1fr)_minmax(160px,1fr)] gap-3">
          <div className="relative w-full min-w-0 sm:col-span-2 lg:col-span-1">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={16}
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(event: ChangeEvent<HTMLInputElement>) =>
                onSearchChange(event.target.value)
              }
              placeholder="Search employee, code, email or phone..."
              className="w-full min-w-0 pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#b89565]"
            />
          </div>

          <select
            value={departmentFilter}
            onChange={(event: ChangeEvent<HTMLSelectElement>) =>
              onDepartmentFilterChange(event.target.value)
            }
            className="w-full min-w-0 px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 outline-none cursor-pointer hover:border-[#b89565]"
          >
            <option value="All">All Departments</option>
            {departments.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>

          <select
            value={employmentTypeFilter}
            onChange={(event: ChangeEvent<HTMLSelectElement>) =>
              onEmploymentTypeFilterChange(
                event.target.value as EmploymentTypeFilter,
              )
            }
            className="w-full min-w-0 px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 outline-none cursor-pointer hover:border-[#b89565]"
          >
            <option value="All">All Employment Types</option>
            {EMPLOYMENT_TYPES.map((employmentType) => (
              <option key={employmentType} value={employmentType}>
                {employmentType}
              </option>
            ))}
          </select>

          <select
            value={shiftFilter}
            onChange={(event: ChangeEvent<HTMLSelectElement>) =>
              onShiftFilterChange(event.target.value)
            }
            className="w-full min-w-0 px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 outline-none cursor-pointer hover:border-[#b89565]"
          >
            <option value="All">All Shifts</option>
            {shifts.map((shift) => (
              <option key={shift} value={shift}>
                {shift}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end mt-3">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="w-full sm:w-auto px-5 py-2.5 bg-[#0F2C23] text-white rounded-lg flex items-center justify-center gap-2 hover:bg-[#1a4034] shadow-md text-sm font-medium disabled:opacity-60"
          >
            <RefreshCw size={18} className={isLoading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between gap-4 text-sm text-gray-500">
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
                        <Eye size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onEdit(employee.id)}
                        className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:border-green-300 hover:text-green-600 transition-all bg-white"
                        aria-label={`Edit ${employee.fullName}`}
                        title="Edit employee"
                      >
                        <Edit2 size={16} />
                      </button>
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