import { NextResponse } from "next/server";
import type {
  ResultSetHeader,
  RowDataPacket,
} from "mysql2";

import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type RoomStatus =
  | "Active"
  | "Maintenance"
  | "Inactive";

type RoomRow = RowDataPacket & {
  id: number;
  price: number | string | null;
  max_adults: number | string | null;
  max_children: number | string | null;
  status: string | null;
  gallery: unknown;
  amenities: unknown;
};

type StatsRow = RowDataPacket & {
  total: number | string;
  available: number | string;
  maintenance: number | string;
  maxPrice: number | string;
};

const normalizeRoomStatus = (
  value: unknown,
): RoomStatus => {
  const normalized = String(value || "")
    .trim()
    .toLowerCase();

  if (normalized === "maintenance") {
    return "Maintenance";
  }

  if (normalized === "inactive") {
    return "Inactive";
  }

  return "Active";
};

const generateSlug = (text: string) => {
  return text
    ? text
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/[\s_]+/g, "-")
        .replace(/-+/g, "-")
    : "";
};

const parseJsonArray = (
  value: unknown,
): string[] => {
  if (Array.isArray(value)) {
    return value.filter(
      (item): item is string =>
        typeof item === "string" &&
        item.trim() !== "",
    );
  }

  if (!value) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(
      String(value),
    );

    return Array.isArray(parsed)
      ? parsed.filter(
          (item): item is string =>
            typeof item === "string" &&
            item.trim() !== "",
        )
      : [];
  } catch {
    return [];
  }
};

const normalizeStringArray = (
  value: unknown,
): string[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter(
      (item): item is string =>
        typeof item === "string",
    )
    .map((item) => item.trim())
    .filter(Boolean);
};

export async function GET() {
  try {
    const [roomsResult, statsResult] =
      await Promise.all([
        pool.execute<RoomRow[]>(`
          SELECT *
          FROM rooms
          ORDER BY created_at DESC
        `),
        pool.execute<StatsRow[]>(`
          SELECT
            COUNT(*) AS total,

            COALESCE(
              SUM(
                CASE
                  WHEN LOWER(
                    TRIM(
                      COALESCE(status, '')
                    )
                  ) = 'active'
                    THEN 1
                  ELSE 0
                END
              ),
              0
            ) AS available,

            COALESCE(
              SUM(
                CASE
                  WHEN LOWER(
                    TRIM(
                      COALESCE(status, '')
                    )
                  ) = 'maintenance'
                    THEN 1
                  ELSE 0
                END
              ),
              0
            ) AS maintenance,

            COALESCE(MAX(price), 0) AS maxPrice

          FROM rooms
        `),
      ]);

    const [rows] = roomsResult;
    const [statsRows] = statsResult;

    const formattedRooms = rows.map((room) => ({
      ...room,
      id: Number(room.id),
      status: normalizeRoomStatus(
        room.status,
      ),
      price: Number(room.price || 0),
      max_adults: Number(
        room.max_adults ?? 2,
      ),
      max_children: Number(
        room.max_children ?? 0,
      ),
      gallery: parseJsonArray(room.gallery),
      amenities: parseJsonArray(
        room.amenities,
      ),
    }));

    const rawStats = statsRows?.[0];

    return NextResponse.json({
      success: true,
      rooms: formattedRooms,
      stats: {
        total: Number(rawStats?.total || 0),
        available: Number(
          rawStats?.available || 0,
        ),
        maintenance: Number(
          rawStats?.maintenance || 0,
        ),
        maxPrice: Number(
          rawStats?.maxPrice || 0,
        ),
      },
    });
  } catch (error: unknown) {
    console.error("GET Rooms Error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch rooms.",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body: Record<string, unknown> =
      await request.json();

    const roomNo = String(
      body.room_no ?? "",
    ).trim();

    const roomName = String(
      body.room_name ?? "",
    ).trim();

    const price = Number(body.price);

    if (
      !roomNo ||
      !roomName ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Room number, room name and a valid price are required.",
        },
        { status: 400 },
      );
    }

    const roomType =
      String(body.room_type ?? "").trim() ||
      "Deluxe Room";

    const floor =
      String(body.floor ?? "").trim() ||
      "Ground Floor";

    const status = normalizeRoomStatus(
      body.status,
    );

    const cleaningStatus =
      String(
        body.cleaning_status ?? "",
      ).trim() || "Clean";

    const description =
      String(
        body.description ?? "",
      ).trim() || null;

    const sqft =
      String(body.sqft ?? "").trim() ||
      null;

    const policies =
      String(
        body.policies ?? "",
      ).trim() || null;

    const coverImage =
      String(
        body.cover_image ?? "",
      ).trim() || null;

    const gallery = normalizeStringArray(
      body.gallery,
    );

    const amenities =
      normalizeStringArray(body.amenities);

    const parsedAdults = Number.parseInt(
      String(body.max_adults ?? 2),
      10,
    );

    const parsedChildren = Number.parseInt(
      String(body.max_children ?? 0),
      10,
    );

    const maxAdults = Number.isFinite(
      parsedAdults,
    )
      ? Math.max(parsedAdults, 0)
      : 2;

    const maxChildren = Number.isFinite(
      parsedChildren,
    )
      ? Math.max(parsedChildren, 0)
      : 0;

    const slug = generateSlug(
      `${roomName}-${roomNo}`,
    );

    const [result] =
      await pool.execute<ResultSetHeader>(
        `
          INSERT INTO rooms (
            room_no,
            room_name,
            slug,
            room_type,
            floor,
            price,
            status,
            cleaning_status,
            description,
            sqft,
            amenities,
            policies,
            cover_image,
            gallery,
            max_adults,
            max_children,
            created_at,
            updated_at
          )
          VALUES (
            ?, ?, ?, ?, ?, ?, ?, ?, ?,
            ?, ?, ?, ?, ?, ?, ?, NOW(), NOW()
          )
        `,
        [
          roomNo,
          roomName,
          slug,
          roomType,
          floor,
          price,
          status,
          cleaningStatus,
          description,
          sqft,
          JSON.stringify(amenities),
          policies,
          coverImage,
          JSON.stringify(gallery),
          maxAdults,
          maxChildren,
        ],
      );

    return NextResponse.json(
      {
        success: true,
        message:
          "Room created successfully.",
        roomId: result.insertId,
      },
      { status: 201 },
    );
  } catch (error: unknown) {
    console.error("POST Room Error:", error);

    const databaseError =
      error as { code?: string };

    if (
      databaseError.code === "ER_DUP_ENTRY"
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "This room number or slug is already in use.",
        },
        { status: 409 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to create room.",
      },
      { status: 500 },
    );
  }
}