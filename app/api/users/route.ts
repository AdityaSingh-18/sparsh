import {
  NextRequest,
  NextResponse,
} from "next/server";
import type {
  ResultSetHeader,
  RowDataPacket,
} from "mysql2";

import { pool } from "@/lib/db";
import {
  requireAdminApi,
} from "@/lib/auth/requireAdmin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const PAGE_SIZE = 20;

const ALLOWED_ROLES = [
  "manager",
  "housekeeper",
  "chef",
] as const;

type EditableRole =
  (typeof ALLOWED_ROLES)[number];

type StatsRow =
  RowDataPacket & {
    totalUsers:
      | number
      | string;
    activeUsers:
      | number
      | string;
    totalManagers:
      | number
      | string;
    totalHousekeepers:
      | number
      | string;
    totalChefs:
      | number
      | string;
  };

const isEditableRole = (
  value: unknown,
): value is EditableRole =>
  ALLOWED_ROLES.includes(
    value as EditableRole,
  );

const isValidEmail = (
  value: string,
) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    value,
  );

export async function GET(
  request: NextRequest,
) {
  const authorization =
    await requireAdminApi();

  if (
    !authorization.authorized
  ) {
    return authorization.response;
  }

  try {
    const { searchParams } =
      new URL(request.url);

    const requestedPage =
      Math.max(
        Number.parseInt(
          searchParams.get(
            "page",
          ) || "1",
          10,
        ) || 1,
        1,
      );

    const search = String(
      searchParams.get(
        "search",
      ) || "",
    ).trim();

    const role = String(
      searchParams.get(
        "role",
      ) || "All",
    ).trim();

    const status = String(
      searchParams.get(
        "status",
      ) || "All",
    ).trim();

    const conditions = [
      "u.role IN ('manager', 'housekeeper', 'chef')",
    ];

    const filterValues: Array<
      string | number
    > = [];

    if (search) {
      const searchValue =
        `%${search}%`;

      conditions.push(`
        (
          u.name LIKE ?
          OR u.email LIKE ?
          OR u.phone LIKE ?
          OR u.role LIKE ?
        )
      `);

      filterValues.push(
        searchValue,
        searchValue,
        searchValue,
        searchValue,
      );
    }

    if (
      role !== "All" &&
      isEditableRole(role)
    ) {
      conditions.push(
        "u.role = ?",
      );
      filterValues.push(role);
    }

    if (status === "Active") {
      conditions.push(
        "u.status = 'active'",
      );
    } else if (
      status === "Inactive"
    ) {
      conditions.push(
        "u.status = 'inactive'",
      );
    }

    const whereSql =
      `WHERE ${conditions.join(
        " AND ",
      )}`;

    /*
     * These stats use the exact same search,
     * role and status filters as the table.
     */
    const [statsRows] =
      await pool.execute<
        StatsRow[]
      >(
        `
          SELECT
            COUNT(*) AS totalUsers,

            COALESCE(
              SUM(
                CASE
                  WHEN u.status = 'active'
                    THEN 1
                  ELSE 0
                END
              ),
              0
            ) AS activeUsers,

            COALESCE(
              SUM(
                CASE
                  WHEN u.role = 'manager'
                    THEN 1
                  ELSE 0
                END
              ),
              0
            ) AS totalManagers,

            COALESCE(
              SUM(
                CASE
                  WHEN u.role = 'housekeeper'
                    THEN 1
                  ELSE 0
                END
              ),
              0
            ) AS totalHousekeepers,

            COALESCE(
              SUM(
                CASE
                  WHEN u.role = 'chef'
                    THEN 1
                  ELSE 0
                END
              ),
              0
            ) AS totalChefs

          FROM users u
          ${whereSql}
        `,
        filterValues,
      );

    const rawStats =
      statsRows[0];

    const totalItems =
      Number(
        rawStats?.totalUsers ||
          0,
      );

    const totalPages =
      Math.ceil(
        totalItems /
          PAGE_SIZE,
      );

    const currentPage =
      totalPages > 0
        ? Math.min(
            requestedPage,
            totalPages,
          )
        : 1;

    const offset =
      (currentPage - 1) *
      PAGE_SIZE;

    const [rows] =
      await pool.execute<
        RowDataPacket[]
      >(
        `
          SELECT
            u.id,
            u.name,
            u.email,
            u.phone,
            u.role,
            u.status,

            DATE_FORMAT(
              u.created_at,
              '%Y-%m-%d'
            ) AS created_at,

            DATE_FORMAT(
              u.updated_at,
              '%Y-%m-%d'
            ) AS updated_at

          FROM users u
          ${whereSql}
          ORDER BY u.id DESC
          LIMIT ${PAGE_SIZE}
          OFFSET ${offset}
        `,
        filterValues,
      );

    return NextResponse.json(
      {
        success: true,

        data: rows.map(
          (row) => ({
            id: Number(
              row.id,
            ),
            name: String(
              row.name || "",
            ),
            email: String(
              row.email || "",
            ),
            phoneNumber:
              String(
                row.phone || "",
              ),
            role:
              row.role as EditableRole,
            isActive:
              String(
                row.status || "",
              ).toLowerCase() ===
              "active",
            createdAt:
              String(
                row.created_at ||
                  "",
              ),
            updatedAt:
              String(
                row.updated_at ||
                  "",
              ),
          }),
        ),

        stats: {
          totalUsers:
            totalItems,
          activeUsers: Number(
            rawStats
              ?.activeUsers || 0,
          ),
          totalManagers: Number(
            rawStats
              ?.totalManagers || 0,
          ),
          totalHousekeepers:
            Number(
              rawStats
                ?.totalHousekeepers ||
                0,
            ),
          totalChefs: Number(
            rawStats
              ?.totalChefs || 0,
          ),
        },

        pagination: {
          currentPage,
          pageSize: PAGE_SIZE,
          totalItems,
          totalPages,
        },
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
      "GET Users Error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch panel users.",
      },
      { status: 500 },
    );
  }
}

export async function POST(
  request: NextRequest,
) {
  const authorization =
    await requireAdminApi();

  if (
    !authorization.authorized
  ) {
    return authorization.response;
  }

  try {
    const data =
      await request.json();

    const name = String(
      data.name || "",
    ).trim();

    const email = String(
      data.email || "",
    )
      .trim()
      .toLowerCase();

    const phoneNumber = String(
      data.phoneNumber || "",
    ).trim();

    const password = String(
      data.password || "",
    );

    const role = data.role;

    const isActive =
      data.isActive ===
      undefined
        ? true
        : Boolean(
            data.isActive,
          );

    if (
      !name ||
      !email ||
      !phoneNumber ||
      !password ||
      !isEditableRole(role)
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Name, email, phone number, role and password are required.",
        },
        { status: 400 },
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Enter a valid email address.",
        },
        { status: 400 },
      );
    }

    if (
      phoneNumber.length < 7 ||
      phoneNumber.length > 20
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Phone number must contain between 7 and 20 characters.",
        },
        { status: 400 },
      );
    }

    if (
      password.length < 8
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Password must be at least 8 characters.",
        },
        { status: 400 },
      );
    }

    const [duplicateRows] =
      await pool.execute<
        RowDataPacket[]
      >(
        `
          SELECT id
          FROM users
          WHERE
            LOWER(email) =
              LOWER(?)
            OR phone = ?
          LIMIT 1
        `,
        [
          email,
          phoneNumber,
        ],
      );

    if (
      duplicateRows.length > 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "A user already uses this email or phone number.",
        },
        { status: 409 },
      );
    }

    /*
     * This matches the current login route,
     * which compares plaintext passwords.
     */
    const [result] =
      await pool.execute<
        ResultSetHeader
      >(
        `
          INSERT INTO users (
            name,
            email,
            phone,
            role,
            password,
            status,
            password_changed_at
          )
          VALUES (
            ?, ?, ?, ?, ?, ?, NOW()
          )
        `,
        [
          name,
          email,
          phoneNumber,
          role,
          password,
          isActive
            ? "active"
            : "inactive",
        ],
      );

    return NextResponse.json(
      {
        success: true,
        message:
          "Panel user added successfully.",
        user: {
          id: result.insertId,
          name,
          email,
          phoneNumber,
          role,
          isActive,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error(
      "POST User Error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to add panel user.",
      },
      { status: 500 },
    );
  }
}