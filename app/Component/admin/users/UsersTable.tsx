"use client";

import {
  ChevronLeft,
  ChevronRight,
  Edit2,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from "lucide-react";

export type PanelUserRole = "manager" | "housekeeper" | "chef";

export type PanelUser = {
  id: number;
  name: string;
  email: string;
  phoneNumber: string;
  role: PanelUserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Pagination = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

export type StatusFilter = "All" | "Active" | "Inactive";

export type RoleFilter = "All" | PanelUserRole;

type UsersTableProps = {
  users: PanelUser[];
  pagination: Pagination;
  currentPage: number;
  searchTerm: string;
  roleFilter: RoleFilter;
  statusFilter: StatusFilter;
  isLoading: boolean;
  errorMessage: string;
  updatingStatusId: number | null;
  onSearchTermChange: (value: string) => void;
  onRoleFilterChange: (value: RoleFilter) => void;
  onStatusFilterChange: (value: StatusFilter) => void;
  onPageChange: (page: number) => void;
  onRefresh: () => void;
  onStatusChange: (user: PanelUser) => void;
  onEdit: (user: PanelUser) => void;
  onDelete: (user: PanelUser) => void;
};

const roleLabel: Record<PanelUserRole, string> = {
  manager: "Manager",
  housekeeper: "Housekeeper",
  chef: "Chef",
};

const roleBadgeClass: Record<PanelUserRole, string> = {
  manager: "border-blue-100 bg-blue-50 text-blue-700",
  housekeeper: "border-violet-100 bg-violet-50 text-violet-700",
  chef: "border-amber-100 bg-amber-50 text-amber-700",
};

const formatDate = (value: string) => {
  if (!value) {
    return "—";
  }

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function UsersTable({
  users,
  pagination,
  currentPage,
  searchTerm,
  roleFilter,
  statusFilter,
  isLoading,
  errorMessage,
  updatingStatusId,
  onSearchTermChange,
  onRoleFilterChange,
  onStatusFilterChange,
  onPageChange,
  onRefresh,
  onStatusChange,
  onEdit,
  onDelete,
}: UsersTableProps) {
  const startEntry =
    pagination.totalItems === 0
      ? 0
      : (pagination.currentPage - 1) * pagination.pageSize + 1;

  const endEntry = Math.min(
    pagination.currentPage * pagination.pageSize,
    pagination.totalItems,
  );

  const totalPages = pagination.totalPages;

  return (
    <div className="relative flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="grid w-full grid-cols-1 gap-4 border-b border-gray-100 p-4 sm:p-5 lg:grid-cols-[minmax(260px,1.4fr)_minmax(160px,0.7fr)_minmax(160px,0.7fr)_auto] lg:items-end">
        <div>
          <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
            Search
          </span>

          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              value={searchTerm}
              onChange={(event) => onSearchTermChange(event.target.value)}
              placeholder="Search name, email, phone or role..."
              className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-4 text-sm outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
            />
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
            Role
          </span>

          <select
            value={roleFilter}
            onChange={(event) =>
              onRoleFilterChange(event.target.value as RoleFilter)
            }
            className="w-full cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
          >
            <option value="All">All Roles</option>
            <option value="manager">Manager</option>
            <option value="housekeeper">Housekeeper</option>
            <option value="chef">Chef</option>
          </select>
        </div>

        <div>
          <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
            Status
          </span>

          <select
            value={statusFilter}
            onChange={(event) =>
              onStatusFilterChange(event.target.value as StatusFilter)
            }
            className="w-full cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          className="flex h-10 items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 text-sm font-medium text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw size={17} className={isLoading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="flex flex-col gap-2 border-b border-gray-100 bg-[#f8faf9] px-4 py-3 text-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between">
        <p>
          {(!isLoading && pagination.totalItems > 0)
            ? `Showing ${startEntry} to ${endEntry} of ${pagination.totalItems} users`
            : ""}
        </p>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
            disabled={currentPage === 1}
            className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 bg-white transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Previous page"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="flex h-8 min-w-8 items-center justify-center rounded-lg bg-[#0F2C23] px-4 text-sm font-semibold text-white shadow-sm">
            {currentPage}
          </div>

          <button
            type="button"
            onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
            disabled={currentPage === totalPages || totalPages === 0}
            className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 bg-white transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Next page"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="relative w-full overflow-auto">
        {isLoading ? (
          <div className="py-20 text-center text-gray-400">
            <Loader2
              size={29}
              className="mx-auto mb-3 animate-spin text-[#0F2C23]"
            />
            <p className="font-bold">Loading panel users...</p>
          </div>
        ) : errorMessage ? (
          <div className="px-6 py-16 text-center">
            <p className="font-bold text-red-500">
              Panel users could not be loaded
            </p>
            <p className="mt-2 text-sm text-gray-500">{errorMessage}</p>
          </div>
        ) : users.length === 0 ? (
          <div className="px-6 py-20 text-center">
            <Users size={34} className="mx-auto text-gray-300" />
            <p className="mt-4 font-bold text-[#334155]">
              No panel users found
            </p>
            <p className="mt-1 text-sm text-gray-400">
              Change the filters or add a new user.
            </p>
          </div>
        ) : (
          <table className="w-full min-w-[920px] border-collapse">
            <thead className="sticky top-0 z-20 bg-white shadow-sm">
              <tr>
                {[
                  "USER",
                  "CONTACT",
                  "ROLE",
                  "STATUS",
                  "CREATED",
                  "ACTIONS",
                ].map((header) => (
                  <th
                    key={header}
                    className={`border-b border-gray-100 bg-white p-4 text-[12px] font-bold tracking-wider text-[#64748b] ${
                      header === "USER" || header === "CONTACT"
                        ? "text-left"
                        : "text-center"
                    } ${
                      header === "ACTIONS"
                        ? "sticky right-0 z-30 shadow-[-4px_0_10px_rgba(0,0,0,0.02)]"
                        : ""
                    }`}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr
                  key={user.id}
                  className="border-b border-gray-50 transition-colors last:border-none hover:bg-slate-50/50"
                >
                  <td className="whitespace-nowrap p-4 text-left">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E6F0ED] font-bold text-[#0F2C23]">
                        {user.name.slice(0, 1).toUpperCase()}
                      </div>

                      <div>
                        <p className="text-sm font-bold text-[#334155]">
                          {user.name}
                        </p>
                        <p className="mt-0.5 text-xs text-gray-400">
                          User ID #{user.id}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="whitespace-nowrap p-4 text-left">
                    <p className="text-[13px] font-medium text-[#475569]">
                      {user.phoneNumber}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-400">{user.email}</p>
                  </td>

                  <td className="whitespace-nowrap p-4 text-center">
                    <span
                      className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-bold uppercase ${roleBadgeClass[user.role]}`}
                    >
                      {roleLabel[user.role]}
                    </span>
                  </td>

                  <td className="whitespace-nowrap p-4 text-center">
                    <div className="inline-flex items-center gap-3">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={user.isActive}
                        onClick={() => onStatusChange(user)}
                        disabled={updatingStatusId === user.id}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                          user.isActive ? "bg-[#0F2C23]" : "bg-gray-200"
                        } disabled:opacity-50`}
                      >
                        <span
                          className={`h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                            user.isActive
                              ? "translate-x-[22px]"
                              : "translate-x-0.5"
                          }`}
                        />
                      </button>

                      <span
                        className={`text-xs font-bold ${
                          user.isActive ? "text-green-700" : "text-gray-400"
                        }`}
                      >
                        {updatingStatusId === user.id
                          ? "Updating..."
                          : user.isActive
                            ? "Active"
                            : "Inactive"}
                      </span>
                    </div>
                  </td>

                  <td className="whitespace-nowrap p-4 text-center text-sm font-medium text-[#64748b]">
                    {formatDate(user.createdAt)}
                  </td>

                  <td className="sticky right-0 z-10 whitespace-nowrap bg-white p-4 text-center shadow-[-4px_0_10px_rgba(0,0,0,0.02)]">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(user)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:border-[#b89565] hover:bg-[#f8f3eb] hover:text-[#0F2C23]"
                        aria-label={`Edit ${user.name}`}
                      >
                        <Edit2 size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(user)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-100 text-red-500 transition-colors hover:bg-red-50"
                        aria-label={`Delete ${user.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
