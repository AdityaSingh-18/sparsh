import "server-only";

import { redirect } from "next/navigation";
import { NextResponse } from "next/server";

import {
  getRoleHome,
  isDashboardRole,
} from "@/lib/auth/authTypes";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import {
  getEffectivePermissions,
} from "@/lib/auth/permissions.server";
import type {
  PermissionAction,
  PermissionPageKey,
} from "@/lib/auth/permissions";

const authorizeApi = async (
  pageKey: PermissionPageKey,
  actions: readonly PermissionAction[],
) => {
  const user = await getCurrentUser();

  if (!user) {
    return {
      authorized: false as const,
      response: NextResponse.json(
        {
          success: false,
          error: "Authentication required.",
        },
        { status: 401 },
      ),
    };
  }

  if (!isDashboardRole(user.role)) {
    return {
      authorized: false as const,
      response: NextResponse.json(
        {
          success: false,
          error:
            "You cannot access the main dashboard.",
        },
        { status: 403 },
      ),
    };
  }

  const permissions =
    await getEffectivePermissions(
      user.role,
    );

  const allowed = actions.some(
    (action) =>
      permissions[pageKey][action],
  );

  if (!allowed) {
    return {
      authorized: false as const,
      response: NextResponse.json(
        {
          success: false,
          error:
            "You do not have permission to perform this action.",
        },
        { status: 403 },
      ),
    };
  }

  return {
    authorized: true as const,
    user,
    permissions,
  };
};

export const requirePermissionApi = (
  pageKey: PermissionPageKey,
  action: PermissionAction,
) =>
  authorizeApi(pageKey, [
    action,
  ]);

export const requireAnyPermissionApi = (
  pageKey: PermissionPageKey,
  actions: readonly PermissionAction[],
) =>
  authorizeApi(
    pageKey,
    actions,
  );

export async function requirePermissionPage(
  pageKey: PermissionPageKey,
  action: PermissionAction = "view",
  deniedRedirect = "/dashboard",
) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (!isDashboardRole(user.role)) {
    redirect(
      getRoleHome(user.role),
    );
  }

  const permissions =
    await getEffectivePermissions(
      user.role,
    );

  if (
    !permissions[pageKey][action]
  ) {
    redirect(deniedRedirect);
  }

  return {
    user,
    permissions,
  };
}