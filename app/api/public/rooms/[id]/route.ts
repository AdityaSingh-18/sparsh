import { NextRequest, NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";

import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{ id: string }> | { id: string };
};

type RoomRow = RowDataPacket & {
  id: number;
  room_no: string | number | null;
  room_name: string | null;
  slug: string | null;
  room_type: string | null;
  floor: number | string | null;
  price: number | string | null;
  status: string | null;
  description: string | null;
  sqft: string | number | null;
  amenities: unknown;
  policies: string | null;
  cover_image: string | null;
  gallery: unknown;
  max_adults: number | string | null;
  max_children: number | string | null;
};

const parseJsonArray = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value.filter(
      (item): item is string => typeof item === "string" && item.trim() !== "",
    );
  }

  if (!value) return [];

  try {
    const parsed: unknown = JSON.parse(String(value));

    return Array.isArray(parsed)
      ? parsed.filter(
          (item): item is string =>
            typeof item === "string" && item.trim() !== "",
        )
      : [];
  } catch {
    return [];
  }
};

const normalizeStatus = (value: unknown) => {
  const status = String(value || "")
    .trim()
    .toLowerCase();

  if (status === "maintenance") return "Maintenance";
  if (status === "inactive") return "Inactive";
  return "Active";
};

const normalizeFloor = (value: unknown) => {
  if (value === null || value === undefined || String(value).trim() === "") {
    return null;
  }

  const floor = Number(value);
  return Number.isFinite(floor) ? floor : null;
};

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const params = await context.params;
    const identifier = decodeURIComponent(String(params?.id || "")).trim();

    if (!identifier) {
      return NextResponse.json(
        {
          success: false,
          error: "Room identifier is required.",
        },
        { status: 400 },
      );
    }

    const isNumericId = /^\d+$/.test(identifier);
    const whereClause = isNumericId ? "id = ?" : "slug = ?";

    const [rows] = await pool.query<RoomRow[]>(
      `
        SELECT
          id,
          room_no,
          room_name,
          slug,
          room_type,
          floor,
          price,
          status,
          description,
          sqft,
          amenities,
          policies,
          cover_image,
          gallery,
          max_adults,
          max_children
        FROM rooms
        WHERE ${whereClause}
          AND LOWER(TRIM(COALESCE(status, 'active'))) <> 'inactive'
        LIMIT 1
      `,
      [identifier],
    );

    if (rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Room not found.",
        },
        { status: 404 },
      );
    }

    const room = rows[0];

    return NextResponse.json({
      success: true,
      room: {
        ...room,
        id: Number(room.id),
        price: Number(room.price || 0),
        floor: normalizeFloor(room.floor),
        status: normalizeStatus(room.status),
        max_adults: Number(room.max_adults ?? 2),
        max_children: Number(room.max_children ?? 0),
        amenities: parseJsonArray(room.amenities),
        gallery: parseJsonArray(room.gallery),
      },
    });
  } catch (error) {
    console.error("Public Room GET Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch room.",
      },
      { status: 500 },
    );
  }
}