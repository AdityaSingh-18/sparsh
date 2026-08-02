import {
  NextRequest,
  NextResponse,
} from "next/server";
import type {
  ResultSetHeader,
} from "mysql2";

import { pool } from "@/lib/db";
import {
  requireAdminApi,
} from "@/lib/auth/requireAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    userId: string;
  }>;
};

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  const authorization =
    await requireAdminApi();

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const { userId: rawUserId } =
      await context.params;

    const userId =
      Number(rawUserId);

    if (
      !Number.isInteger(userId) ||
      userId <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid user ID.",
        },
        { status: 400 },
      );
    }

    const data =
      await request.json();

    if (
      typeof data.isActive !==
      "boolean"
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "isActive must be a boolean value.",
        },
        { status: 400 },
      );
    }

    const [result] =
      await pool.query<
        ResultSetHeader
      >(
        `
          UPDATE users
          SET status = ?
          WHERE id = ?
            AND role IN (
              'manager',
              'housekeeper',
              'chef'
            )
        `,
        [
          data.isActive
            ? "active"
            : "inactive",
          userId,
        ],
      );

    if (
      result.affectedRows === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Panel user not found.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: data.isActive
        ? "User activated successfully."
        : "User deactivated successfully.",
    });
  } catch (error) {
    console.error(
      "PATCH Panel User Status Error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to update user status.",
      },
      { status: 500 },
    );
  }
}