import { NextResponse } from "next/server";

import {
  requirePermissionApi,
} from "@/lib/auth/requirePermission";
import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const cleanText = (value: unknown) =>
  String(value ?? "").trim();

const normalizeItems = (value: unknown): string[] => {
  const source = Array.isArray(value)
    ? value
    : String(value ?? "").split(/\r?\n|,/g);

  return Array.from(
    new Set(
      source
        .map((item) => cleanText(item))
        .filter(Boolean),
    ),
  );
};

const parseItems = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return normalizeItems(value);
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);

      return Array.isArray(parsed)
        ? normalizeItems(parsed)
        : [];
    } catch {
      return [];
    }
  }

  return [];
};

const serializeCategory = (row: any) => ({
  id: Number(row.id),
  categoryName: cleanText(row.category_name),
  maxSelection: Math.max(
    Number(row.max_selection || 1),
    1,
  ),
  items: parseItems(row.items),
  sortOrder: Number(row.sort_order || 0),
  isActive:
    row.is_active === true ||
    Number(row.is_active) === 1,
  createdAt: row.created_at || null,
  updatedAt: row.updated_at || null,
});

/*
 * Ensures the stored order is always continuous:
 *
 * 1, 2, 3, 4, ...
 *
 * If older data contains duplicate/gapped positions such as
 * 1, 2, 2, 5, it becomes 1, 2, 3, 4 before a write.
 */
const normalizeSortOrders = async (
  connection: any,
) => {
  const [rows]: any = await connection.query(
    `
      SELECT
        id,
        sort_order
      FROM party_menu_categories
      ORDER BY
        sort_order ASC,
        id ASC
      FOR UPDATE
    `,
  );

  for (
    let index = 0;
    index < rows.length;
    index += 1
  ) {
    const expectedOrder = index + 1;

    if (
      Number(rows[index].sort_order) !==
      expectedOrder
    ) {
      await connection.query(
        `
          UPDATE party_menu_categories
          SET sort_order = ?
          WHERE id = ?
        `,
        [
          expectedOrder,
          rows[index].id,
        ],
      );
    }
  }

  return rows.length;
};

const validateRequestedOrder = (
  value: unknown,
  minimum: number,
  maximum: number,
  fallback: number,
) => {
  const text = cleanText(value);

  if (!text) {
    return {
      valid: true,
      value: fallback,
    };
  }

  const parsed = Number(text);

  if (
    !Number.isInteger(parsed) ||
    parsed < minimum ||
    parsed > maximum
  ) {
    return {
      valid: false,
      value: fallback,
    };
  }

  return {
    valid: true,
    value: parsed,
  };
};

export async function GET() {
  const authorization =
    await requirePermissionApi(
      "party_menu",
      "view",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const [settingsRows]: any =
      await pool.query(
        `
          SELECT
            id,
            price_per_head,
            updated_at
          FROM party_settings
          WHERE id = 1
          LIMIT 1
        `,
      );

    const [categoryRows]: any =
      await pool.query(
        `
          SELECT
            id,
            category_name,
            max_selection,
            items,
            sort_order,
            is_active,
            created_at,
            updated_at
          FROM party_menu_categories
          ORDER BY
            sort_order ASC,
            id ASC
        `,
      );

    return NextResponse.json(
      {
        success: true,
        pricePerHead: Number(
          settingsRows[0]?.price_per_head || 0,
        ),
        categories:
          categoryRows.map(serializeCategory),
      },
      {
        headers: {
          "Cache-Control":
            "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error: unknown) {
    console.error(
      "GET Party Menu Error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to load party menu.",
      },
      { status: 500 },
    );
  }
}

export async function POST(
  request: Request,
) {
  const authorization =
    await requirePermissionApi(
      "party_menu",
      "add",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  let connection: any;

  try {
    const data = await request.json();

    const categoryName =
      cleanText(data.categoryName);
    const maxSelection =
      Number(data.maxSelection);
    const items =
      normalizeItems(data.items);

    if (!categoryName) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Category name is required.",
        },
        { status: 400 },
      );
    }

    if (items.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Add at least one menu item.",
        },
        { status: 400 },
      );
    }

    if (
      !Number.isInteger(maxSelection) ||
      maxSelection <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Maximum selection must be a positive whole number.",
        },
        { status: 400 },
      );
    }

    if (maxSelection > items.length) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Maximum selection cannot be greater than the number of items.",
        },
        { status: 400 },
      );
    }

    connection =
      await pool.getConnection();

    await connection.beginTransaction();

    const categoryCount =
      await normalizeSortOrders(
        connection,
      );

    /*
     * When there are 4 existing categories,
     * a new category may be placed at 1..5.
     * If no order is supplied, it defaults to 5.
     */
    const maximumOrder =
      categoryCount + 1;

    const requested =
      validateRequestedOrder(
        data.sortOrder,
        1,
        maximumOrder,
        maximumOrder,
      );

    if (!requested.valid) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error:
            `Display order must be between 1 and ${maximumOrder}.`,
        },
        { status: 400 },
      );
    }

    const requestedOrder =
      requested.value;

    /*
     * Insert at a position by shifting everything
     * at that position and below down by one.
     *
     * 1 A
     * 2 B
     * 3 C
     * 4 D
     *
     * Insert NEW at 2:
     *
     * 1 A
     * 2 NEW
     * 3 B
     * 4 C
     * 5 D
     */
    await connection.query(
      `
        UPDATE party_menu_categories
        SET sort_order = sort_order + 1
        WHERE sort_order >= ?
        ORDER BY sort_order DESC
      `,
      [requestedOrder],
    );

    const [result]: any =
      await connection.query(
        `
          INSERT INTO party_menu_categories (
            category_name,
            max_selection,
            items,
            sort_order,
            is_active
          )
          VALUES (?, ?, ?, ?, 1)
        `,
        [
          categoryName,
          maxSelection,
          JSON.stringify(items),
          requestedOrder,
        ],
      );

    await connection.commit();

    return NextResponse.json(
      {
        success: true,
        message:
          "Party menu category added successfully.",
        id: Number(
          result.insertId,
        ),
        sortOrder:
          requestedOrder,
      },
      { status: 201 },
    );
  } catch (error: any) {
    if (connection) {
      try {
        await connection.rollback();
      } catch {
        // Ignore rollback failure.
      }
    }

    console.error(
      "POST Party Menu Error:",
      error,
    );

    const duplicate =
      String(
        error?.code || "",
      ) === "ER_DUP_ENTRY";

    return NextResponse.json(
      {
        success: false,
        error: duplicate
          ? "A category with this name already exists."
          : error?.message ||
            "Failed to add party menu category.",
      },
      {
        status:
          duplicate
            ? 409
            : 500,
      },
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

export async function PUT(
  request: Request,
) {
  const authorization =
    await requirePermissionApi(
      "party_menu",
      "edit",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  let connection: any;

  try {
    const data = await request.json();

    if (data.type === "price") {
      const pricePerHead =
        Number(
          data.pricePerHead,
        );

      if (
        !Number.isFinite(
          pricePerHead,
        ) ||
        pricePerHead <= 0
      ) {
        return NextResponse.json(
          {
            success: false,
            error:
              "Price per head must be greater than zero.",
          },
          { status: 400 },
        );
      }

      await pool.query(
        `
          INSERT INTO party_settings (
            id,
            price_per_head
          )
          VALUES (1, ?)
          ON DUPLICATE KEY UPDATE
            price_per_head =
              VALUES(price_per_head)
        `,
        [pricePerHead],
      );

      return NextResponse.json({
        success: true,
        message:
          "Party price per head updated successfully.",
      });
    }

    const id =
      Number(data.id);
    const categoryName =
      cleanText(data.categoryName);
    const maxSelection =
      Number(data.maxSelection);
    const items =
      normalizeItems(data.items);

    const isActive =
      data.isActive === false ||
      data.isActive === 0 ||
      data.isActive === "0"
        ? 0
        : 1;

    if (
      !Number.isInteger(id) ||
      id <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "A valid category ID is required.",
        },
        { status: 400 },
      );
    }

    if (!categoryName) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Category name is required.",
        },
        { status: 400 },
      );
    }

    if (items.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Add at least one menu item.",
        },
        { status: 400 },
      );
    }

    if (
      !Number.isInteger(maxSelection) ||
      maxSelection <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Maximum selection must be a positive whole number.",
        },
        { status: 400 },
      );
    }

    if (maxSelection > items.length) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Maximum selection cannot be greater than the number of items.",
        },
        { status: 400 },
      );
    }

    connection =
      await pool.getConnection();

    await connection.beginTransaction();

    const categoryCount =
      await normalizeSortOrders(
        connection,
      );

    const [existingRows]: any =
      await connection.query(
        `
          SELECT
            id,
            sort_order
          FROM party_menu_categories
          WHERE id = ?
          LIMIT 1
          FOR UPDATE
        `,
        [id],
      );

    if (
      existingRows.length === 0
    ) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error:
            "Party menu category not found.",
        },
        { status: 404 },
      );
    }

    const oldOrder =
      Number(
        existingRows[0]
          .sort_order,
      );

    /*
     * Existing categories can only occupy 1..N.
     * Missing sortOrder means "keep current position".
     */
    const requested =
      validateRequestedOrder(
        data.sortOrder,
        1,
        Math.max(
          categoryCount,
          1,
        ),
        oldOrder,
      );

    if (!requested.valid) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error:
            `Display order must be between 1 and ${Math.max(
              categoryCount,
              1,
            )}.`,
        },
        { status: 400 },
      );
    }

    const requestedOrder =
      requested.value;

    /*
     * Move upward:
     *
     * 1 A
     * 2 B
     * 3 C
     * 4 D
     *
     * D: 4 -> 2
     *
     * B: 2 -> 3
     * C: 3 -> 4
     */
    if (
      requestedOrder <
      oldOrder
    ) {
      await connection.query(
        `
          UPDATE party_menu_categories
          SET sort_order = sort_order + 1
          WHERE
            id != ?
            AND sort_order >= ?
            AND sort_order < ?
          ORDER BY sort_order DESC
        `,
        [
          id,
          requestedOrder,
          oldOrder,
        ],
      );
    }

    /*
     * Move downward:
     *
     * A: 1 -> 3
     *
     * B: 2 -> 1
     * C: 3 -> 2
     */
    if (
      requestedOrder >
      oldOrder
    ) {
      await connection.query(
        `
          UPDATE party_menu_categories
          SET sort_order = sort_order - 1
          WHERE
            id != ?
            AND sort_order > ?
            AND sort_order <= ?
          ORDER BY sort_order ASC
        `,
        [
          id,
          oldOrder,
          requestedOrder,
        ],
      );
    }

    await connection.query(
      `
        UPDATE party_menu_categories
        SET
          category_name = ?,
          max_selection = ?,
          items = ?,
          sort_order = ?,
          is_active = ?
        WHERE id = ?
      `,
      [
        categoryName,
        maxSelection,
        JSON.stringify(items),
        requestedOrder,
        isActive,
        id,
      ],
    );

    await connection.commit();

    return NextResponse.json({
      success: true,
      message:
        "Party menu category updated successfully.",
      sortOrder:
        requestedOrder,
    });
  } catch (error: any) {
    if (connection) {
      try {
        await connection.rollback();
      } catch {
        // Ignore rollback failure.
      }
    }

    console.error(
      "PUT Party Menu Error:",
      error,
    );

    const duplicate =
      String(
        error?.code || "",
      ) === "ER_DUP_ENTRY";

    return NextResponse.json(
      {
        success: false,
        error: duplicate
          ? "A category with this name already exists."
          : error?.message ||
            "Failed to update party menu category.",
      },
      {
        status:
          duplicate
            ? 409
            : 500,
      },
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

export async function DELETE(
  request: Request,
) {
  const authorization =
    await requirePermissionApi(
      "party_menu",
      "delete",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  let connection: any;

  try {
    const { searchParams } =
      new URL(
        request.url,
      );

    const id =
      Number(
        searchParams.get(
          "id",
        ),
      );

    if (
      !Number.isInteger(id) ||
      id <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "A valid category ID is required.",
        },
        { status: 400 },
      );
    }

    connection =
      await pool.getConnection();

    await connection.beginTransaction();

    await normalizeSortOrders(
      connection,
    );

    const [rows]: any =
      await connection.query(
        `
          SELECT
            id,
            sort_order
          FROM party_menu_categories
          WHERE id = ?
          LIMIT 1
          FOR UPDATE
        `,
        [id],
      );

    if (rows.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error:
            "Party menu category not found.",
        },
        { status: 404 },
      );
    }

    const deletedOrder =
      Number(
        rows[0].sort_order,
      );

    await connection.query(
      `
        DELETE FROM party_menu_categories
        WHERE id = ?
      `,
      [id],
    );

    /*
     * Close the gap after deletion.
     *
     * 1 A
     * 2 B
     * 3 C
     * 4 D
     *
     * Delete B:
     *
     * 1 A
     * 2 C
     * 3 D
     */
    await connection.query(
      `
        UPDATE party_menu_categories
        SET sort_order = sort_order - 1
        WHERE sort_order > ?
        ORDER BY sort_order ASC
      `,
      [deletedOrder],
    );

    await connection.commit();

    return NextResponse.json({
      success: true,
      message:
        "Party menu category deleted successfully.",
    });
  } catch (error: unknown) {
    if (connection) {
      try {
        await connection.rollback();
      } catch {
        // Ignore rollback failure.
      }
    }

    console.error(
      "DELETE Party Menu Error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to delete party menu category.",
      },
      { status: 500 },
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}