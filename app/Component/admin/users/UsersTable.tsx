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
  lastLoginAt: string | null;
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
  onSearchTermChange: (value: string) => void;
  onRoleFilterChange: (value: RoleFilter) => void;
  onStatusFilterChange: (value: StatusFilter) => void;
  onPageChange: (page: number) => void;
  onRefresh: () => void;
  onView: (user: PanelUser) => void;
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

const avatarClass: Record<PanelUserRole, string> = {
  manager: "border-blue-100 bg-blue-50 text-blue-700",
  housekeeper: "border-violet-100 bg-violet-50 text-violet-700",
  chef: "border-amber-100 bg-amber-50 text-amber-700",
};

const getInitials = (name: string) => {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return "U";
  }

  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }

  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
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
  onSearchTermChange,
  onRoleFilterChange,
  onStatusFilterChange,
  onPageChange,
  onRefresh,
  onView,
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

      <div className="w-full shrink-0 flex items-center justify-between gap-4 bg-[#f8faf9] border-t border-gray-100 text-sm text-gray-500 p-4 sm:p-5">
        <p>
          {!isLoading && pagination.totalItems > 0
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
          <table className="w-full min-w-[980px] border-collapse">
            <thead className="sticky top-0 z-20 bg-white shadow-sm">
              <tr>
                {["USER", "CONTACT", "EMAIL", "ROLE", "STATUS", "ACTIONS"].map(
                  (header) => (
                    <th
                      key={header}
                      className={`whitespace-nowrap border-b border-gray-100 bg-white p-4 text-[12px] font-bold tracking-wider text-[#64748b] ${
                        header === "USER" ||
                        header === "CONTACT" ||
                        header === "EMAIL"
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
                  ),
                )}
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr
                  key={user.id}
                  className="group border-b border-gray-50 transition-colors last:border-none hover:bg-slate-50/50"
                >
                  <td className="whitespace-nowrap p-4 text-left">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-sm font-extrabold tracking-wide shadow-sm ring-2 ring-white ${avatarClass[user.role]}`}
                        aria-hidden="true"
                      >
                        {getInitials(user.name)}
                      </div>

                      <div className="min-w-0">
                        <p className="max-w-[220px] truncate text-sm font-bold text-[#047857]">
                          {user.name}
                        </p>
                        <p className="mt-0.5 text-[11px] font-semibold text-gray-400">
                          {roleLabel[user.role]}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="whitespace-nowrap p-4 text-left text-[13px] font-medium text-[#475569]">
                    {user.phoneNumber || "—"}
                  </td>

                  <td className="whitespace-nowrap p-4 text-left text-[13px] font-medium text-[#475569]">
                    {user.email || "—"}
                  </td>

                  <td className="whitespace-nowrap p-4 text-center">
                    <span
                      className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-bold uppercase ${roleBadgeClass[user.role]}`}
                    >
                      {roleLabel[user.role]}
                    </span>
                  </td>

                  <td className="whitespace-nowrap p-4 text-center">
                    <span
                      className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-bold ${
                        user.isActive
                          ? "border-green-100 bg-green-50 text-green-700"
                          : "border-gray-200 bg-gray-100 text-gray-500"
                      }`}
                    >
                      {user.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="sticky right-0 z-10 whitespace-nowrap bg-white p-4 text-center shadow-[-4px_0_10px_rgba(0,0,0,0.02)] transition-colors group-hover:bg-slate-50">
                    <div className="flex items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => onView(user)}
                        className="rounded-lg border border-gray-200 bg-white p-2 text-gray-500 transition-all hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
                        aria-label={`View ${user.name}`}
                        title="View user"
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onEdit(user)}
                        className="rounded-lg border border-gray-200 bg-white p-2 text-gray-500 transition-all hover:border-yellow-300 hover:bg-yellow-50 hover:text-yellow-600"
                        aria-label={`Edit ${user.name}`}
                        title="Edit user"
                      >
                        <Edit2 size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(user)}
                        className="rounded-lg border border-gray-200 bg-white p-2 text-gray-500 transition-all hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                        aria-label={`Delete ${user.name}`}
                        title="Delete user"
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

      <div className="flex items-center justify-center border-t border-gray-100 bg-white p-4 sm:p-5">
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
            disabled={currentPage === 1 || isLoading}
            className="flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={17} />
            Prev
          </button>

          <div className="flex h-10 min-w-10 items-center justify-center rounded-lg bg-[#0F2C23] px-4 text-sm font-semibold text-white shadow-sm">
            {currentPage}
          </div>

          <button
            type="button"
            onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
            disabled={
              currentPage === totalPages || totalPages === 0 || isLoading
            }
            className="flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}