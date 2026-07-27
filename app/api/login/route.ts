import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";

import { pool } from "@/lib/db";

type LoginBody = {
  phone?: unknown;
  password?: unknown;
};

type UserRow = RowDataPacket & {
  id: number;
  name: string;
  phone: string;
  role: string;
  password: string;
  status: string | null;
};

export async function POST(request: Request) {
  try {
    const body =
      (await request.json()) as LoginBody;

    const phone = String(
      body.phone ?? "",
    ).trim();

    const password = String(
      body.password ?? "",
    );

    if (!phone || !password) {
      return NextResponse.json(
        {
          status: "Error",
          message:
            "Phone number and password are required.",
        },
        { status: 400 },
      );
    }

    const [rows] =
      await pool.execute<UserRow[]>(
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
          message:
            "Invalid credentials.",
        },
        { status: 401 },
      );
    }

    const passwordMatches =
      password === String(user.password);

    if (!passwordMatches) {
      return NextResponse.json(
        {
          status: "Failed",
          message:
            "Invalid credentials.",
        },
        { status: 401 },
      );
    }

    if (
      user.status &&
      user.status
        .trim()
        .toLowerCase() !== "active"
    ) {
      return NextResponse.json(
        {
          status: "Failed",
          message:
            "This account is inactive.",
        },
        { status: 403 },
      );
    }

    return NextResponse.json({
      status: "Success",
      user: {
        id: Number(user.id),
        name: user.name,
        phone: user.phone,
        role: String(user.role)
          .trim()
          .toLowerCase(),
      },
    });
  } catch (error: unknown) {
    console.error(
      "Login API Error:",
      error,
    );

    return NextResponse.json(
      {
        status: "Error",
        message: "Server error.",
      },
      { status: 500 },
    );
  }
}