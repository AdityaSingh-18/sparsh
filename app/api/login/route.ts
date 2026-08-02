import { SignJWT } from "jose";
import type { RowDataPacket } from "mysql2";
import { NextResponse } from "next/server";

import { pool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type LoginBody = {
  phone?: unknown;
  password?: unknown;
  rememberMe?: unknown;
};

type LoginRole =
  | "superadmin"
  | "admin"
  | "manager"
  | "housekeeper"
  | "chef";

type UserRow = RowDataPacket & {
  id: number;
  name: string;
  phone: string;
  role: string;
  password: string;
  status: string | null;
};

const normalizeRole = (value: unknown): LoginRole | null => {
  const role = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

  if (
    role === "superadmin" ||
    role === "admin" ||
    role === "manager" ||
    role === "housekeeper" ||
    role === "chef"
  ) {
    return role;
  }
  return null;
};

const getAuthSecret = () => {
  const secret = process.env.AUTH_SECRET || process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("AUTH_SECRET or JWT_SECRET must be configured.");
  }

  return new TextEncoder().encode(secret);
};

const createAuthToken = async ({
  userId,
  role,
  rememberMe,
}: {
  userId: number;
  role: LoginRole;
  rememberMe: boolean;
}) => {
  return new SignJWT({
    userId,
    role,
  })
    .setProtectedHeader({
      alg: "HS256",
      typ: "JWT",
    })
    .setSubject(String(userId))
    .setIssuedAt()
    .setExpirationTime(rememberMe ? "30d" : "8h")
    .sign(getAuthSecret());
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as LoginBody;
    const phone = String(body.phone ?? "").trim();
    const password = String(body.password ?? "");
    const rememberMe = body.rememberMe === true;

    if (!phone || !password) {
      return NextResponse.json(
        {
          status: "Error",
          message: "Phone number and password are required.",
        },
        { status: 400 },
      );
    }

    const [rows] = await pool.execute<UserRow[]>(
      `
          SELECT
            id,
            name,
            phone,
            role,
            password,
            status
          FROM users
          WHERE phone = ?
          LIMIT 1
        `,
      [phone],
    );

    const user = rows[0];

    if (!user) {
      return NextResponse.json(
        {
          status: "Failed",
          message: "Invalid credentials.",
        },
        { status: 401 },
      );
    }

    /*
      This keeps your existing plaintext password behavior unchanged.
      Replace this with bcrypt.compare() after migrating stored passwords.
    */
    const passwordMatches = password === String(user.password);

    if (!passwordMatches) {
      return NextResponse.json(
        {
          status: "Failed",
          message: "Invalid credentials.",
        },
        { status: 401 },
      );
    }

    const normalizedStatus = String(user.status ?? "")
      .trim()
      .toLowerCase();

    if (normalizedStatus && normalizedStatus !== "active") {
      return NextResponse.json(
        {
          status: "Failed",
          message: "This account is inactive.",
        },
        { status: 403 },
      );
    }

    const role = normalizeRole(user.role);
    if (!role) {
      return NextResponse.json(
        {
          status: "Failed",
          message: "This account has an invalid role.",
        },
        { status: 403 },
      );
    }

    const authToken = await createAuthToken({
      userId: Number(user.id),
      role,
      rememberMe,
    });

    const maxAge = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 8;

    const response = NextResponse.json({
      status: "Success",
      message: "Login successful.",
      user: {
        id: Number(user.id),
        name: user.name,
        phone: user.phone,
        role,
      },
    });

    /*
     This signed, HTTP-only cookie is what middleware, requireAdminPage() and requireAdminApi() use.
    */
    response.cookies.set({
      name: "authToken",
      value: authToken,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge,
    });

    /*
     Keep the role cookie for existing layouts/components that still read it.
     Authorization must not rely on this unsigned cookie.
    */
    response.cookies.set({
      name: "role",
      value: role,
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge,
    });

    return response;
  } catch (error: unknown) {
    console.error("Login API Error:", error);

    return NextResponse.json(
      {
        status: "Error",
        message: error instanceof Error ? error.message : "Server error.",
      },
      { status: 500 },
    );
  }
}