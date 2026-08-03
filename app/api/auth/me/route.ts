import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { isDashboardRole } from "@/lib/auth/authTypes";
import { getEffectivePermissions } from "@/lib/auth/permissions.server";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      {
        success: false,
        error: "Authentication required.",
      },
      { status: 401 },
    );
  }

  const permissions = await getEffectivePermissions(user.role);
  return NextResponse.json(
    {
      success: true,
      user,
      canAccessDashboard: isDashboardRole(user.role),
      permissions,
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    },
  );
}