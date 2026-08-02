import { NextResponse } from "next/server";

import {
  getCurrentPanelUser,
} from "@/lib/auth/requireAdmin";
import {
  getManagerPermissions,
} from "@/lib/auth/managerPermissions";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    const user =
      await getCurrentPanelUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: "Not authenticated.",
        },
        { status: 401 },
      );
    }

    const isAdmin =
      user.role === "admin";

    const permissions =
      user.role === "manager"
        ? await getManagerPermissions()
        : {};

    return NextResponse.json(
      {
        success: true,
        user: {
          id: user.id,
          name: user.name || "",
          email: user.email || "",
          phone: user.phone || "",

          /*
           * Keep the original database role
           * for display purposes.
           */
          role:
            user.rawRole ||
            user.role,

          /*
           * Use normalizedRole for access
           * decisions in frontend code.
           */
          normalizedRole: user.role,
        },
        isAdmin,
        permissions,
      },
      {
        headers: {
          "Cache-Control":
            "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error) {
    console.error(
      "GET Current User Access Error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          "Unable to load the current user.",
      },
      { status: 500 },
    );
  }
}