import {
  NextRequest,
  NextResponse,
} from "next/server";
import type { ResultSetHeader } from "mysql2";

import { pool } from "@/lib/db";
import { requireAdminApi } from "@/lib/auth/requireAdmin";
import {
  getManagerPageDefinition,
  getManagerPermissions,
  normalizeManagerPermission,
} from "@/lib/auth/managerPermissions";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type PermissionInput = {
  pageKey?: unknown;
  view?: unknown;
  add?: unknown;
  edit?: unknown;
  delete?: unknown;
};

export async function GET() {
  const authorization = await requireAdminApi();

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const permissions =
      await getManagerPermissions();

    return NextResponse.json(
      {
        success: true,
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
      "GET Manager Permissions Error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch manager permissions.",
      },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: NextRequest,
) {
  const authorization = await requireAdminApi();

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const data = await request.json();

    if (!Array.isArray(data.permissions)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Permissions must be an array.",
        },
        { status: 400 },
      );
    }

    const permissions =
      data.permissions as PermissionInput[];

    const connection =
      await pool.getConnection();

    try {
      await connection.beginTransaction();

      for (const permission of permissions) {
        const pageKey = String(
          permission.pageKey || "",
        );

        const definition =
          getManagerPageDefinition(pageKey);

        if (!definition) {
          throw new Error(
            `Unknown manager page: ${pageKey}`,
          );
        }

        const normalized =
          normalizeManagerPermission(
            permission,
            definition,
          );

        await connection.query<ResultSetHeader>(
          `
            INSERT INTO manager_permissions (
              page_key,
              can_view,
              can_add,
              can_edit,
              can_delete
            )
            VALUES (?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
              can_view = VALUES(can_view),
              can_add = VALUES(can_add),
              can_edit = VALUES(can_edit),
              can_delete = VALUES(can_delete)
          `,
          [
            definition.pageKey,
            normalized.view,
            normalized.add,
            normalized.edit,
            normalized.delete,
          ],
        );
      }

      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

    const updatedPermissions =
      await getManagerPermissions();

    return NextResponse.json({
      success: true,
      message:
        "Manager permissions updated successfully.",
      permissions: updatedPermissions,
    });
  } catch (error) {
    console.error(
      "PUT Manager Permissions Error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to update manager permissions.",
      },
      { status: 500 },
    );
  }
}
