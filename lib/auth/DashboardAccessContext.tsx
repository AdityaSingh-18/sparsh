"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useMemo,
} from "react";

import type {
  AuthenticatedUser,
} from "@/lib/auth/authTypes";
import type {
  PermissionAction,
  PermissionMap,
  PermissionPageKey,
} from "@/lib/auth/permissions";

type DashboardAccessValue = {
  user: AuthenticatedUser;
  permissions: PermissionMap;
  can: (
    pageKey: PermissionPageKey,
    action: PermissionAction,
  ) => boolean;
};

const DashboardAccessContext =
  createContext<
    DashboardAccessValue | null
  >(null);

export function DashboardAccessProvider({
  user,
  permissions,
  children,
}: {
  user: AuthenticatedUser;
  permissions: PermissionMap;
  children: ReactNode;
}) {
  const value =
    useMemo<DashboardAccessValue>(
      () => ({
        user,
        permissions,
        can: (pageKey, action) =>
          permissions[pageKey]?.[
            action
          ] ?? false,
      }),
      [permissions, user],
    );

  return (
    <DashboardAccessContext.Provider
      value={value}
    >
      {children}
    </DashboardAccessContext.Provider>
  );
}

export function useDashboardAccess() {
  const context = useContext(
    DashboardAccessContext,
  );

  if (!context) {
    throw new Error(
      "useDashboardAccess must be used inside DashboardAccessProvider.",
    );
  }

  return context;
}