import "server-only";

import type { RowDataPacket } from "mysql2";
import type { PoolConnection } from "mysql2/promise";

import { pool } from "@/lib/db";
import type { UserRole } from "@/lib/auth/authTypes";
import {
  PERMISSION_DEFINITIONS,
  createEmptyPermissionMap,
  getPermissionDefinition,
  normalizePermissionInput,
  type PermissionInput,
  type PermissionMap,
  type PermissionPageKey,
  type PermissionRow,
} from "@/lib/auth/permissions";

type PermissionDbRow = RowDataPacket & {
  page_key: string;
  can_view: number | boolean;
  can_add: number | boolean;
  can_edit: number | boolean;
  can_delete: number | boolean;
  supports_add: number | boolean;
  supports_edit: number | boolean;
  supports_delete: number | boolean;
  is_active: number | boolean;
};

const loadPermissionDbRows =
  async (): Promise<PermissionDbRow[]> => {
    const [rows] =
      await pool.query<
        PermissionDbRow[]
      >(
        `
          SELECT
            page_key,
            can_view,
            can_add,
            can_edit,
            can_delete,
            supports_add,
            supports_edit,
            supports_delete,
            is_active
          FROM permissions
          WHERE is_active = 1
        `,
      );

    return rows;
  };

export async function getManagerPermissionRows(): Promise<
  PermissionRow[]
> {
  const rows =
    await loadPermissionDbRows();

  const rowMap =
    new Map<string, PermissionDbRow>(
      rows.map((row) => [
        row.page_key,
        row,
      ]),
    );

  return PERMISSION_DEFINITIONS.map(
    (definition) => {
      const row = rowMap.get(
        definition.pageKey,
      );

      const view = Boolean(
        row?.can_view,
      );

      return {
        pageKey:
          definition.pageKey,
        pageName:
          definition.pageName,
        route: definition.route,
        description:
          definition.description,
        view,
        add:
          view &&
          definition.supportsAdd &&
          Boolean(row?.can_add),
        edit:
          view &&
          definition.supportsEdit &&
          Boolean(row?.can_edit),
        delete:
          view &&
          definition.supportsDelete &&
          Boolean(row?.can_delete),
        supportsAdd:
          definition.supportsAdd,
        supportsEdit:
          definition.supportsEdit,
        supportsDelete:
          definition.supportsDelete,
        sortOrder:
          definition.sortOrder,
      };
    },
  );
}

export async function getEffectivePermissions(
  role: UserRole,
): Promise<PermissionMap> {
  const permissions =
    createEmptyPermissionMap();

  if (role === "admin") {
    for (const definition of PERMISSION_DEFINITIONS) {
      permissions[
        definition.pageKey
      ] = {
        view: true,
        add:
          definition.supportsAdd,
        edit:
          definition.supportsEdit,
        delete:
          definition.supportsDelete,
      };
    }

    return permissions;
  }

  if (role !== "manager") {
    return permissions;
  }

  const managerPermissions =
    await getManagerPermissionRows();

  for (const permission of managerPermissions) {
    permissions[
      permission.pageKey
    ] = {
      view: permission.view,
      add: permission.add,
      edit: permission.edit,
      delete:
        permission.delete,
    };
  }

  return permissions;
}

const upsertPermission = async (
  connection: PoolConnection,
  input: PermissionInput,
) => {
  const definition =
    getPermissionDefinition(
      input.pageKey,
    );

  if (!definition) {
    throw new Error(
      `Unknown permission page: ${String(
        input.pageKey || "",
      )}`,
    );
  }

  const normalized =
    normalizePermissionInput(
      input,
      definition,
    );

  await connection.query(
    `
      INSERT INTO permissions (
        page_key,
        page_name,
        page_route,
        can_view,
        can_add,
        can_edit,
        can_delete,
        supports_add,
        supports_edit,
        supports_delete,
        sort_order,
        is_active
      )
      VALUES (
        ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, 1
      )
      ON DUPLICATE KEY UPDATE
        page_name =
          VALUES(page_name),
        page_route =
          VALUES(page_route),
        can_view =
          VALUES(can_view),
        can_add =
          VALUES(can_add),
        can_edit =
          VALUES(can_edit),
        can_delete =
          VALUES(can_delete),
        supports_add =
          VALUES(supports_add),
        supports_edit =
          VALUES(supports_edit),
        supports_delete =
          VALUES(supports_delete),
        sort_order =
          VALUES(sort_order),
        is_active = 1
    `,
    [
      definition.pageKey,
      definition.pageName,
      definition.route,
      normalized.view ? 1 : 0,
      normalized.add ? 1 : 0,
      normalized.edit ? 1 : 0,
      normalized.delete ? 1 : 0,
      definition.supportsAdd
        ? 1
        : 0,
      definition.supportsEdit
        ? 1
        : 0,
      definition.supportsDelete
        ? 1
        : 0,
      definition.sortOrder,
    ],
  );
};

export async function saveManagerPermissions(
  inputs: PermissionInput[],
): Promise<PermissionRow[]> {
  const seenPageKeys =
    new Set<PermissionPageKey>();

  for (const input of inputs) {
    const definition =
      getPermissionDefinition(
        input.pageKey,
      );

    if (!definition) {
      throw new Error(
        `Unknown permission page: ${String(
          input.pageKey || "",
        )}`,
      );
    }

    if (
      seenPageKeys.has(
        definition.pageKey,
      )
    ) {
      throw new Error(
        `Duplicate permission page: ${definition.pageKey}`,
      );
    }

    seenPageKeys.add(
      definition.pageKey,
    );
  }

  const connection =
    await pool.getConnection();

  try {
    await connection.beginTransaction();

    for (const input of inputs) {
      await upsertPermission(
        connection,
        input,
      );
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }

  return getManagerPermissionRows();
}
