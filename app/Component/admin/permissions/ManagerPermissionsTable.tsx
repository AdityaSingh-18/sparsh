"use client";

import Link from "next/link";
import {
  Check,
  Loader2,
  RefreshCw,
  Save,
  ShieldCheck,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { showToast } from "../../ui/Toast";
import type {
  ManagerPageKey,
  ManagerPermissionAction,
} from "@/lib/auth/managerPermissions";

type PermissionRow = {
  pageKey: ManagerPageKey;
  pageName: string;
  route: string;
  description: string;
  view: boolean;
  add: boolean;
  edit: boolean;
  delete: boolean;
  supportsAdd: boolean;
  supportsEdit: boolean;
  supportsDelete: boolean;
  sortOrder: number;
};

type PermissionsResponse = {
  success: boolean;
  permissions?: PermissionRow[];
  message?: string;
  error?: string;
};

type ToggleProps = {
  checked: boolean;
  disabled?: boolean;
  label: string;
  onChange: () => void;
};

function PermissionToggle({
  checked,
  disabled = false,
  label,
  onChange,
}: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
        checked
          ? "bg-[#0F2C23]"
          : "bg-gray-200"
      } ${
        disabled
          ? "cursor-not-allowed opacity-40"
          : "cursor-pointer"
      }`}
    >
      <span
        className={`inline-flex h-5 w-5 items-center justify-center rounded-full bg-white shadow-sm transition-transform ${
          checked
            ? "translate-x-[22px]"
            : "translate-x-0.5"
        }`}
      >
        {checked ? (
          <Check
            size={11}
            strokeWidth={3}
            className="text-[#0F2C23]"
          />
        ) : null}
      </span>
    </button>
  );
}

export default function ManagerPermissionsTable() {
  const [permissions, setPermissions] =
    useState<PermissionRow[]>([]);

  const [isLoading, setIsLoading] =
    useState(true);

  const [isSaving, setIsSaving] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  const fetchPermissions =
    useCallback(async () => {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const response = await fetch(
          "/api/manager-permissions",
          {
            cache: "no-store",
          },
        );

        const result =
          (await response.json()) as PermissionsResponse;

        if (!response.ok || !result.success) {
          throw new Error(
            result.error ||
              "Failed to load manager permissions.",
          );
        }

        setPermissions(
          [...(result.permissions || [])].sort(
            (first, second) =>
              first.sortOrder -
              second.sortOrder,
          ),
        );
      } catch (error) {
        console.error(
          "Manager permission fetch error:",
          error,
        );

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Failed to load manager permissions.",
        );
      } finally {
        setIsLoading(false);
      }
    }, []);

  useEffect(() => {
    fetchPermissions();
  }, [fetchPermissions]);

  const activePageCount = useMemo(
    () =>
      permissions.filter(
        (permission) => permission.view,
      ).length,
    [permissions],
  );

  const enabledActionCount = useMemo(
    () =>
      permissions.reduce(
        (total, permission) =>
          total +
          Number(permission.add) +
          Number(permission.edit) +
          Number(permission.delete),
        0,
      ),
    [permissions],
  );

  const updatePermission = (
    pageKey: ManagerPageKey,
    action: ManagerPermissionAction,
  ) => {
    setPermissions((previous) =>
      previous.map((permission) => {
        if (permission.pageKey !== pageKey) {
          return permission;
        }

        const nextValue = !permission[action];

        if (action === "view") {
          return nextValue
            ? {
                ...permission,
                view: true,
              }
            : {
                ...permission,
                view: false,
                add: false,
                edit: false,
                delete: false,
              };
        }

        return {
          ...permission,
          view: nextValue
            ? true
            : permission.view,
          [action]: nextValue,
        };
      }),
    );
  };

  const handleSave = async () => {
    setIsSaving(true);

    try {
      const response = await fetch(
        "/api/manager-permissions",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            permissions: permissions.map(
              (permission) => ({
                pageKey: permission.pageKey,
                view: permission.view,
                add: permission.add,
                edit: permission.edit,
                delete: permission.delete,
              }),
            ),
          }),
        },
      );

      const result =
        (await response.json()) as PermissionsResponse;

      if (!response.ok || !result.success) {
        throw new Error(
          result.error ||
            "Failed to save manager permissions.",
        );
      }

      if (result.permissions) {
        setPermissions(
          [...result.permissions].sort(
            (first, second) =>
              first.sortOrder -
              second.sortOrder,
          ),
        );
      }

      showToast(
        result.message ||
          "Manager permissions updated successfully.",
        "success",
      );
    } catch (error) {
      console.error(
        "Manager permission save error:",
        error,
      );

      showToast(
        error instanceof Error
          ? error.message
          : "Failed to save manager permissions.",
        "error",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="grid w-full min-w-0 grid-cols-1 gap-6">
      <div className="flex w-full flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#0F2C23]">
            Manager Permissions
          </h1>

          <div className="mt-1 flex items-center gap-2 text-sm text-gray-500">
            <Link
              href="/dashboard"
              className="transition-colors hover:text-[#b89565]"
            >
              Dashboard
            </Link>
            <span>›</span>
            <span className="font-medium text-gray-700">
              Manager Permissions
            </span>
          </div>
        </div>

        <div className="flex w-full gap-3 md:w-auto">
          <button
            type="button"
            onClick={fetchPermissions}
            disabled={isLoading || isSaving}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:border-[#b89565] hover:text-[#0F2C23] disabled:opacity-50 md:flex-none"
          >
            <RefreshCw
              size={17}
              className={
                isLoading ? "animate-spin" : ""
              }
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={
              isLoading ||
              isSaving ||
              permissions.length === 0
            }
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60 md:flex-none"
          >
            {isSaving ? (
              <Loader2
                size={17}
                className="animate-spin"
              />
            ) : (
              <Save size={17} />
            )}

            {isSaving
              ? "Saving..."
              : "Save Permissions"}
          </button>
        </div>
      </div>

      <section className="relative overflow-hidden rounded-2xl bg-[#0F2C23] p-5 shadow-sm sm:p-7">
        <div className="pointer-events-none absolute -right-14 -top-20 h-52 w-52 rounded-full border-[34px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-24 right-24 h-48 w-48 rounded-full bg-[#b89565]/10" />

        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#d6bd93]">
              <ShieldCheck size={26} />
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#d6bd93]">
                Shared manager access
              </p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-white">
                One permission set for every manager
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-white/60">
                Chef and housekeeper permissions are not
                controlled here. They keep full access to
                their own dashboards.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:min-w-[260px]">
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/45">
                Visible Pages
              </p>
              <p className="mt-1 text-2xl font-bold text-white">
                {activePageCount}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/45">
                Extra Actions
              </p>
              <p className="mt-1 text-2xl font-bold text-white">
                {enabledActionCount}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        {isLoading ? (
          <div className="flex min-h-[360px] flex-col items-center justify-center gap-3">
            <Loader2
              size={32}
              className="animate-spin text-[#0F2C23]"
            />
            <p className="text-sm font-medium text-gray-500">
              Loading manager permissions...
            </p>
          </div>
        ) : errorMessage ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center px-6 text-center">
            <p className="font-bold text-red-500">
              Permissions could not be loaded
            </p>
            <p className="mt-2 text-sm text-gray-500">
              {errorMessage}
            </p>
          </div>
        ) : (
          <div className="w-full overflow-auto">
            <table className="w-full min-w-[850px] border-collapse">
              <thead className="bg-[#f8faf9]">
                <tr>
                  <th className="border-b border-gray-100 p-4 text-left text-[11px] font-bold uppercase tracking-[0.14em] text-gray-500">
                    Dashboard Page
                  </th>
                  {[
                    "View",
                    "Add",
                    "Edit",
                    "Delete",
                  ].map((label) => (
                    <th
                      key={label}
                      className="border-b border-gray-100 p-4 text-center text-[11px] font-bold uppercase tracking-[0.14em] text-gray-500"
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {permissions.map(
                  (permission) => (
                    <tr
                      key={permission.pageKey}
                      className="border-b border-gray-50 last:border-none hover:bg-slate-50/50"
                    >
                      <td className="p-4">
                        <p className="font-bold text-[#334155]">
                          {permission.pageName}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {permission.description}
                        </p>
                        <code className="mt-2 inline-flex rounded-md bg-[#f1f5f9] px-2 py-1 text-[11px] font-semibold text-[#64748b]">
                          {permission.route}
                        </code>
                      </td>

                      <td className="p-4 text-center">
                        <PermissionToggle
                          checked={permission.view}
                          label={`Toggle view permission for ${permission.pageName}`}
                          onChange={() =>
                            updatePermission(
                              permission.pageKey,
                              "view",
                            )
                          }
                        />
                      </td>

                      <td className="p-4 text-center">
                        <PermissionToggle
                          checked={permission.add}
                          disabled={
                            !permission.supportsAdd ||
                            !permission.view
                          }
                          label={`Toggle add permission for ${permission.pageName}`}
                          onChange={() =>
                            updatePermission(
                              permission.pageKey,
                              "add",
                            )
                          }
                        />
                      </td>

                      <td className="p-4 text-center">
                        <PermissionToggle
                          checked={permission.edit}
                          disabled={
                            !permission.supportsEdit ||
                            !permission.view
                          }
                          label={`Toggle edit permission for ${permission.pageName}`}
                          onChange={() =>
                            updatePermission(
                              permission.pageKey,
                              "edit",
                            )
                          }
                        />
                      </td>

                      <td className="p-4 text-center">
                        <PermissionToggle
                          checked={
                            permission.delete
                          }
                          disabled={
                            !permission.supportsDelete ||
                            !permission.view
                          }
                          label={`Toggle delete permission for ${permission.pageName}`}
                          onChange={() =>
                            updatePermission(
                              permission.pageKey,
                              "delete",
                            )
                          }
                        />
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-800">
        Turning off View also turns off Add, Edit and
        Delete. Button visibility is only the frontend part;
        the matching API route must also call the permission
        helper included in this package.
      </div>
    </div>
  );
}
