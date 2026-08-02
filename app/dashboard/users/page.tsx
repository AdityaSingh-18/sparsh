"use client";

import Link from "next/link";
import {
  ChefHat,
  Plus,
  ShieldCheck,
  UserCheck,
  Users,
  UserRoundCheck,
} from "lucide-react";

import { useCallback, useEffect, useMemo, useState } from "react";

import AddUserModal from "../../Component/admin/users/AddUserModal";
import DeleteUserModal from "../../Component/admin/users/DeleteUserModal";
import EditUserModal from "../../Component/admin/users/EditUserModal";
import UsersTable from "../../Component/admin/users/UsersTable";
import { showToast } from "../../Component/ui/Toast";

type PanelUserRole = "manager" | "housekeeper" | "chef";

type PanelUser = {
  id: number;
  name: string;
  email: string;
  phoneNumber: string;
  role: PanelUserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

type Pagination = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

type StatusFilter = "All" | "Active" | "Inactive";

type RoleFilter = "All" | PanelUserRole;

type UserStats = {
  totalUsers: number;
  activeUsers: number;
  totalManagers: number;
  totalHousekeepers: number;
  totalChefs: number;
};

type UsersResponse = {
  success: boolean;
  data?: PanelUser[];
  stats?: UserStats;
  pagination?: Pagination;
  message?: string;
  error?: string;
};

const emptyStats: UserStats = {
  totalUsers: 0,
  activeUsers: 0,
  totalManagers: 0,
  totalHousekeepers: 0,
  totalChefs: 0,
};

const emptyPagination: Pagination = {
  currentPage: 1,
  pageSize: 20,
  totalItems: 0,
  totalPages: 0,
};

const readJsonResponse = async <T,>(response: Response): Promise<T> => {
  const responseText = await response.text();

  if (!responseText) {
    throw new Error(
      `The server returned an empty response (${response.status}).`,
    );
  }

  try {
    return JSON.parse(responseText) as T;
  } catch {
    console.error("Non-JSON API response:", responseText.slice(0, 500));

    throw new Error(
      `The API returned HTML instead of JSON (${response.status}). Check the Next.js terminal.`,
    );
  }
};

export default function PanelUsersPage() {
  const [users, setUsers] = useState<PanelUser[]>([]);
  const [stats, setStats] = useState<UserStats>(emptyStats);
  const [pagination, setPagination] = useState<Pagination>(emptyPagination);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("All");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editUserId, setEditUserId] = useState<number | null>(null);
  const [deleteUser, setDeleteUser] = useState<PanelUser | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<number | null>(null);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setCurrentPage(1);
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [searchTerm]);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        role: roleFilter,
        status: statusFilter,
      });

      if (debouncedSearch) {
        params.set("search", debouncedSearch);
      }

      const response = await fetch(`/api/users?${params.toString()}`, {
        cache: "no-store",
      });

      const result = await readJsonResponse<UsersResponse>(response);

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to fetch panel users.");
      }

      setUsers(Array.isArray(result.data) ? result.data : []);

      setStats({
        totalUsers: Number(result.stats?.totalUsers || 0),
        activeUsers: Number(result.stats?.activeUsers || 0),
        totalManagers: Number(result.stats?.totalManagers || 0),
        totalHousekeepers: Number(result.stats?.totalHousekeepers || 0),
        totalChefs: Number(result.stats?.totalChefs || 0),
      });

      const nextPagination = result.pagination || emptyPagination;

      setPagination(nextPagination);

      if (nextPagination.currentPage !== currentPage) {
        setCurrentPage(nextPagination.currentPage);
      }
    } catch (error) {
      console.error("Panel user fetch error:", error);

      setUsers([]);
      setStats(emptyStats);
      setPagination(emptyPagination);

      setErrorMessage(
        error instanceof Error ? error.message : "Failed to fetch panel users.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, debouncedSearch, roleFilter, statusFilter, refreshKey]);

  useEffect(() => {
    void fetchUsers();
  }, [fetchUsers]);

  const refreshUsers = useCallback(() => {
    setRefreshKey((previous) => previous + 1);
  }, []);

  const handleStatusChange = async (user: PanelUser) => {
    setUpdatingStatusId(user.id);

    try {
      const response = await fetch(`/api/users/${user.id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isActive: !user.isActive,
        }),
      });

      const result = await readJsonResponse<UsersResponse>(response);

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to update user status.");
      }

      showToast(result.message || "User status updated.", "success");

      refreshUsers();
    } catch (error) {
      console.error("Panel user status error:", error);

      showToast(
        error instanceof Error
          ? error.message
          : "Failed to update user status.",
        "error",
      );
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const statCards = useMemo(
    () => [
      {
        title: "Panel Users",
        value: stats.totalUsers,
        icon: Users,
      },
      {
        title: "Active Users",
        value: stats.activeUsers,
        icon: UserCheck,
      },
      {
        title: "Managers",
        value: stats.totalManagers,
        icon: ShieldCheck,
      },
      {
        title: "Housekeepers",
        value: stats.totalHousekeepers,
        icon: UserRoundCheck,
      },
      {
        title: "Chefs",
        value: stats.totalChefs,
        icon: ChefHat,
      },
    ],
    [stats],
  );

  return (
    <div className="grid w-full min-w-0 grid-cols-1 gap-6">
      <div className="flex w-full flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#0F2C23]">
            Panel Users
          </h1>

          <div className="mt-1 flex items-center gap-2 text-sm text-gray-500">
            <Link
              href="/dashboard"
              className="transition-colors hover:text-[#b89565]"
            >
              Dashboard
            </Link>
            <span>›</span>
            <span className="font-medium text-gray-700">Panel Users</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 py-2.5 text-sm font-medium text-white shadow-md transition-colors hover:bg-[#1a4034] md:w-auto"
        >
          <Plus size={18} />
          Add User
        </button>
      </div>

      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {statCards.map((stat) => (
          <div
            key={stat.title}
            className="flex w-full items-center gap-4 overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-[#b89565]">
              <stat.icon size={20} strokeWidth={2} />
            </div>

            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-gray-500">
                {stat.title}
              </p>
              <h3 className="mt-0.5 text-xl font-bold text-[#0F2C23]">
                {stat.value.toLocaleString("en-IN")}
              </h3>
            </div>
          </div>
        ))}
      </div>

      <UsersTable
        users={users}
        pagination={pagination}
        currentPage={currentPage}
        searchTerm={searchTerm}
        roleFilter={roleFilter}
        statusFilter={statusFilter}
        isLoading={isLoading}
        errorMessage={errorMessage}
        updatingStatusId={updatingStatusId}
        onSearchTermChange={setSearchTerm}
        onRoleFilterChange={(value) => {
          setRoleFilter(value);
          setCurrentPage(1);
        }}
        onStatusFilterChange={(value) => {
          setStatusFilter(value);
          setCurrentPage(1);
        }}
        onPageChange={setCurrentPage}
        onRefresh={refreshUsers}
        onStatusChange={handleStatusChange}
        onEdit={(user) => setEditUserId(user.id)}
        onDelete={(user) => setDeleteUser(user)}
      />

      <AddUserModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSaved={() => {
          setIsAddModalOpen(false);
          refreshUsers();
        }}
      />

      <EditUserModal
        isOpen={editUserId !== null}
        userId={editUserId}
        onClose={() => setEditUserId(null)}
        onSaved={() => {
          setEditUserId(null);
          refreshUsers();
        }}
      />

      <DeleteUserModal
        user={
          deleteUser
            ? {
                id: deleteUser.id,
                name: deleteUser.name,
                email: deleteUser.email,
              }
            : null
        }
        onClose={() => setDeleteUser(null)}
        onDeleted={() => {
          setDeleteUser(null);
          refreshUsers();
        }}
      />
    </div>
  );
}
