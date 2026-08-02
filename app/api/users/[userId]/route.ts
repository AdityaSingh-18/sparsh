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

type RouteContext = {
  params: Promise<{
    userId: string;
  }>;
};

const ALLOWED_ROLES = [
  "manager",
  "housekeeper",
  "chef",
] as const;

type EditableRole =
  (typeof ALLOWED_ROLES)[number];

const isEditableRole = (
  value: unknown,
): value is EditableRole =>
  ALLOWED_ROLES.includes(
    value as EditableRole,
  );

const getUserId = async (
  context: RouteContext,
) => {
  const { userId } =
    await context.params;

  return Number(userId);
};

const isValidEmail = (
  value: string,
) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    value,
  );

export async function GET(
  _request: NextRequest,
  context: RouteContext,
) {
  const authorization =
    await requireAdminApi();

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const userId =
      await getUserId(context);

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

    const [rows] =
      await pool.query<
        RowDataPacket[]
      >(
        `
          SELECT
            id,
            name,
            email,
            phone,
            role,
            status,
            DATE_FORMAT(
              created_at,
              '%Y-%m-%d'
            ) AS created_at
          FROM users
          WHERE id = ?
            AND role IN (
              'manager',
              'housekeeper',
              'chef'
            )
          LIMIT 1
        `,
        [userId],
      );

    if (rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Panel user not found.",
        },
        { status: 404 },
      );
    }

    const row = rows[0];

    return NextResponse.json({
      success: true,
      user: {
        id: Number(row.id),
        name: String(
          row.name || "",
        ),
        email: String(
          row.email || "",
        ),
        phoneNumber: String(
          row.phone || "",
        ),
        role:
          row.role as EditableRole,
        isActive:
          String(
            row.status || "",
          ).toLowerCase() ===
          "active",
        createdAt: String(
          row.created_at || "",
        ),
      },
    });
  } catch (error) {
    console.error(
      "GET Panel User Details Error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch panel user.",
      },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: NextRequest,
  context: RouteContext,
) {
  const authorization =
    await requireAdminApi();

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const userId =
      await getUserId(context);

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

    const role = data.role;

    const isActive =
      Boolean(data.isActive);

    const newPassword = String(
      data.newPassword || "",
    );

    if (
      !name ||
      !email ||
      !phoneNumber ||
      !isEditableRole(role)
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Name, email, phone number and role are required.",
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
      newPassword &&
      newPassword.length < 8
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "New password must be at least 8 characters.",
        },
        { status: 400 },
      );
    }

    const [existingRows] =
      await pool.query<
        RowDataPacket[]
      >(
        `
          SELECT id
          FROM users
          WHERE id = ?
            AND role IN (
              'manager',
              'housekeeper',
              'chef'
            )
          LIMIT 1
        `,
        [userId],
      );

    if (
      existingRows.length === 0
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

    const [duplicateRows] =
      await pool.query<
        RowDataPacket[]
      >(
        `
          SELECT id
          FROM users
          WHERE id != ?
            AND (
              LOWER(email) =
                LOWER(?)
              OR phone = ?
            )
          LIMIT 1
        `,
        [
          userId,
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
            "Another user already uses this email or phone number.",
        },
        { status: 409 },
      );
    }

    if (newPassword) {
      await pool.query<
        ResultSetHeader
      >(
        `
          UPDATE users
          SET
            name = ?,
            email = ?,
            phone = ?,
            role = ?,
            status = ?,
            password = ?,
            password_changed_at =
              NOW()
          WHERE id = ?
            AND role IN (
              'manager',
              'housekeeper',
              'chef'
            )
        `,
        [
          name,
          email,
          phoneNumber,
          role,
          isActive
            ? "active"
            : "inactive",
          newPassword,
          userId,
        ],
      );
    } else {
      await pool.query<
        ResultSetHeader
      >(
        `
          UPDATE users
          SET
            name = ?,
            email = ?,
            phone = ?,
            role = ?,
            status = ?
          WHERE id = ?
            AND role IN (
              'manager',
              'housekeeper',
              'chef'
            )
        `,
        [
          name,
          email,
          phoneNumber,
          role,
          isActive
            ? "active"
            : "inactive",
          userId,
        ],
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "Panel user updated successfully.",
    });
  } catch (error) {
    console.error(
      "PUT Panel User Error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to update panel user.",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: RouteContext,
) {
  const authorization =
    await requireAdminApi();

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const userId =
      await getUserId(context);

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

    const [result] =
      await pool.query<
        ResultSetHeader
      >(
        `
          DELETE FROM users
          WHERE id = ?
            AND role IN (
              'manager',
              'housekeeper',
              'chef'
            )
        `,
        [userId],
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
      message:
        "Panel user deleted successfully.",
    });
  } catch (error) {
    console.error(
      "DELETE Panel User Error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to delete panel user.",
      },
      { status: 500 },
    );
  }
}