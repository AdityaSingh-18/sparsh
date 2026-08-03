"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import ManagerPermissionsTable from "../../Component/admin/permissions/ManagerPermissionsTable";
import { showToast } from "../../Component/ui/Toast";
import type {
  PermissionAction,
  PermissionPageKey,
  PermissionRow,
} from "@/lib/auth/permissions";

type PermissionsResponse = {
  success: boolean;
  permissions?: PermissionRow[];
  message?: string;
  error?: string;
};

export default function PermissionsPage() {
  const [permissions, setPermissions] = useState<PermissionRow[]>([]);

  const [isLoading, setIsLoading] = useState(true);

  const [isSaving, setIsSaving] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");

  const fetchPermissions = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/permissions", {
        cache: "no-store",
      });

      const result = (await response.json()) as PermissionsResponse;

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to load manager permissions.");
      }

      setPermissions(
        [...(result.permissions || [])].sort(
          (first, second) => first.sortOrder - second.sortOrder,
        ),
      );
    } catch (error) {
      console.error("Permission fetch error:", error);

      setPermissions([]);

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

  const updatePermission = (
    pageKey: PermissionPageKey,
    action: PermissionAction,
  ) => {
    setPermissions((previous) =>
      previous.map((permission) => {
        if (permission.pageKey !== pageKey) {
          return permission;
        }

        if (action === "add" && !permission.supportsAdd) {
          return permission;
        }

        if (action === "edit" && !permission.supportsEdit) {
          return permission;
        }

        if (action === "delete" && !permission.supportsDelete) {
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
          view: nextValue ? true : permission.view,
          [action]: nextValue,
        };
      }),
    );
  };

  const handleSave = async () => {
    if (isSaving || permissions.length === 0) {
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch("/api/permissions", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          permissions: permissions.map((permission) => ({
            pageKey: permission.pageKey,
            view: permission.view,
            add: permission.add,
            edit: permission.edit,
            delete: permission.delete,
          })),
        }),
      });

      const result = (await response.json()) as PermissionsResponse;

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to save manager permissions.");
      }

      if (result.permissions) {
        setPermissions(
          [...result.permissions].sort(
            (first, second) => first.sortOrder - second.sortOrder,
          ),
        );
      }

      showToast(
        result.message || "Manager permissions updated successfully.",
        "success",
      );
    } catch (error) {
      console.error("Permission save error:", error);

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

  const activePageCount = useMemo(
    () => permissions.filter((permission) => permission.view).length,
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

  return (
    <ManagerPermissionsTable
      permissions={permissions}
      isLoading={isLoading}
      isSaving={isSaving}
      errorMessage={errorMessage}
      activePageCount={activePageCount}
      enabledActionCount={enabledActionCount}
      onRefresh={fetchPermissions}
      onSave={handleSave}
      onToggle={updatePermission}
    />
  );
}