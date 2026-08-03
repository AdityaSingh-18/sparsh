import "server-only";

import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import type { RowDataPacket } from "mysql2";

import { pool } from "@/lib/db";
import {
  normalizeUserRole,
  type AuthenticatedUser,
} from "@/lib/auth/authTypes";

type UserRow = RowDataPacket & {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  avatar_url: string | null;
  status: string;
};

const getAuthSecret = () => {
  const secret =
    process.env.AUTH_SECRET ||
    process.env.JWT_SECRET;

  if (!secret) {
    throw new Error(
      "AUTH_SECRET or JWT_SECRET must be configured.",
    );
  }

  return new TextEncoder().encode(secret);
};

export async function getCurrentUser(): Promise<
  AuthenticatedUser | null
> {
  try {
    const cookieStore = await cookies();

    const token =
      cookieStore.get("authToken")?.value;

    if (!token) {
      return null;
    }

    const { payload } = await jwtVerify(
      token,
      getAuthSecret(),
    );

    const userId = Number(
      payload.userId ??
        payload.sub,
    );

    if (
      !Number.isInteger(userId) ||
      userId <= 0
    ) {
      return null;
    }

    const [rows] =
      await pool.execute<UserRow[]>(
        `
          SELECT
            id,
            name,
            email,
            phone,
            role,
            avatar_url,
            status
          FROM users
          WHERE id = ?
          LIMIT 1
        `,
        [userId],
      );

    const user = rows[0];

    if (!user) {
      return null;
    }

    const isActive =
      String(user.status || "")
        .trim()
        .toLowerCase() === "active";

    if (!isActive) {
      return null;
    }

    const role = normalizeUserRole(
      user.role,
    );

    if (!role) {
      return null;
    }

    return {
      id: Number(user.id),
      name: user.name,
      email: user.email,
      phone: user.phone,
      role,
      avatarUrl:
        user.avatar_url || null,
    };
  } catch (error) {
    console.error(
      "Get Current User Error:",
      error,
    );

    return null;
  }
}
