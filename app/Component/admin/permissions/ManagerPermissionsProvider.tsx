"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  usePathname,
  useRouter,
} from "next/navigation";
import { Loader2 } from "lucide-react";

import type {
  ManagerPageKey,
  ManagerPermissionAction,
  ManagerPermissionMap,
} from "@/lib/auth/managerPermissions";

type PermissionContextValue = {
  permissions: Partial<ManagerPermissionMap>;
  isLoading: boolean;
  refreshPermissions: () => Promise<void>;
  can: (
    pageKey: ManagerPageKey,
    action: ManagerPermissionAction,
  ) => boolean;
};

const PermissionContext =
  createContext<PermissionContextValue | null>(
    null,
  );

type ProviderProps = {
  children: ReactNode;
};

type PermissionResponse = {
  success: boolean;
  permissions?: Partial<ManagerPermissionMap>;
  error?: string;
};

export function ManagerPermissionsProvider({
  children,
}: ProviderProps) {
  const [permissions, setPermissions] =
    useState<Partial<ManagerPermissionMap>>(
      {},
    );

  const [isLoading, setIsLoading] =
    useState(true);

  const refreshPermissions =
    useCallback(async () => {
      setIsLoading(true);

      try {
        const response = await fetch(
          "/api/manager-permissions",
          {
            cache: "no-store",
          },
        );

        const result =
          (await response.json()) as PermissionResponse;

        if (!response.ok || !result.success) {
          throw new Error(
            result.error ||
              "Failed to load permissions.",
          );
        }

        setPermissions(
          result.permissions || {},
        );
      } catch (error) {
        console.error(
          "Permission loading error:",
          error,
        );

        setPermissions({});
      } finally {
        setIsLoading(false);
      }
    }, []);

  useEffect(() => {
    refreshPermissions();
  }, [refreshPermissions]);

  const value = useMemo<PermissionContextValue>(
    () => ({
      permissions,
      isLoading,
      refreshPermissions,
      can: (pageKey, action) =>
        permissions[pageKey]?.[action] ??
        false,
    }),
    [
      permissions,
      isLoading,
      refreshPermissions,
    ],
  );

  return (
    <PermissionContext.Provider value={value}>
      {children}
    </PermissionContext.Provider>
  );
}

export function useManagerPermissions() {
  const context = useContext(PermissionContext);

  if (!context) {
    throw new Error(
      "useManagerPermissions must be used inside ManagerPermissionsProvider.",
    );
  }

  return context;
}

export function useCan(
  pageKey: ManagerPageKey,
  action: ManagerPermissionAction,
) {
  const { can } = useManagerPermissions();
  return can(pageKey, action);
}

type ManagerPageGuardProps = {
  pageKey: ManagerPageKey;
  children: ReactNode;
};

export function ManagerPageGuard({
  pageKey,
  children,
}: ManagerPageGuardProps) {
  const router = useRouter();
  const pathname = usePathname();

  const { isLoading, can } =
    useManagerPermissions();

  const canView = can(pageKey, "view");

  useEffect(() => {
    if (!isLoading && !canView) {
      router.replace("/dashboard");
    }
  }, [
    canView,
    isLoading,
    pathname,
    router,
  ]);

  if (isLoading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center">
        <Loader2
          size={30}
          className="animate-spin text-[#0F2C23]"
        />
      </div>
    );
  }

  if (!canView) {
    return null;
  }

  return children;
}
