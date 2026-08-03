import "server-only";

import { redirect } from "next/navigation";
import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { getRoleHome } from "@/lib/auth/authTypes";

export async function requireAdminPage() {
  const user =
    await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "admin") {
    redirect(
      getRoleHome(user.role),
    );
  }

  return user;
}

export async function requireAdminApi() {
  const user =
    await getCurrentUser();

  if (!user) {
    return {
      authorized: false as const,
      response:
        NextResponse.json(
          {
            success: false,
            error:
              "Authentication required.",
          },
          { status: 401 },
        ),
    };
  }

  if (user.role !== "admin") {
    return {
      authorized: false as const,
      response:
        NextResponse.json(
          {
            success: false,
            error:
              "Administrator access is required.",
          },
          { status: 403 },
        ),
    };
  }

  return {
    authorized: true as const,
    user,
  };
}
