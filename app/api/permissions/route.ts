import { NextRequest, NextResponse } from "next/server";

import { requireAdminApi } from "@/lib/auth/requireAdmin";
import {
  getManagerPermissionRows,
  saveManagerPermissions,
} from "@/lib/auth/permissions.server";
import type { PermissionInput } from "@/lib/auth/permissions";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const authorization = await requireAdminApi();

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const permissions = await getManagerPermissionRows();

    return NextResponse.json(
      {
        success: true,
        permissions,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error) {
    console.error("GET Permissions Error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch permissions.",
      },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  const authorization = await requireAdminApi();

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid JSON request body.",
        },
        { status: 400 },
      );
    }

    const permissions = (
      body as {
        permissions?: unknown;
      }
    ).permissions;

    if (!Array.isArray(permissions)) {
      return NextResponse.json(
        {
          success: false,
          error: "Permissions must be an array.",
        },
        { status: 400 },
      );
    }

    const updatedPermissions = await saveManagerPermissions(
      permissions as PermissionInput[],
    );

    return NextResponse.json({
      success: true,
      message: "Manager permissions updated successfully.",
      permissions: updatedPermissions,
    });
  } catch (error) {
    console.error("PUT Permissions Error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to update permissions.",
      },
      { status: 500 },
    );
  }
}