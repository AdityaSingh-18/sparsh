import { NextResponse } from "next/server";
import type {
  ResultSetHeader,
  RowDataPacket,
} from "mysql2";

import { pool } from "@/lib/db";

import {
  requirePermissionApi,
} from "@/lib/auth/requirePermission";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const PAGE_SIZE = 10;

type RoomStatus =
  | "Active"
  | "Maintenance"
  | "Inactive";

type RoomRow = RowDataPacket & {
  id: number;
  price: number | string | null;
  floor: number | string | null;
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

export async function GET(
  request: Request,
) {
  const authorization =
    await requirePermissionApi(
      "rooms",
      "view",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const { searchParams } = new URL(
      request.url,
    );

    const requestedPage = Math.max(
      Number.parseInt(
        searchParams.get("page") || "1",
        10,
      ) || 1,
      1,
    );

    const search = String(
      searchParams.get("search") || "",
    ).trim();

    const roomType = String(
      searchParams.get("roomType") || "All",
    ).trim();

    const status = String(
      searchParams.get("status") || "All",
    ).trim();

    const conditions: string[] = [];
    const filterValues: Array<
      string | number
    > = [];

    if (roomType !== "All") {
      conditions.push(
        "LOWER(TRIM(room_type)) = LOWER(?)",
      );
      filterValues.push(roomType);
    }

    if (status !== "All") {
      conditions.push(
        "LOWER(TRIM(status)) = LOWER(?)",
      );
      filterValues.push(status);
    }

    if (search) {
      const searchValue = `%${search}%`;

      conditions.push(`
        (
          room_name LIKE ?
          OR room_no LIKE ?
          OR room_type LIKE ?
          OR CAST(floor AS CHAR) LIKE ?
        )
      `);

      filterValues.push(
        searchValue,
        searchValue,
        searchValue,
        searchValue,
      );
    }

    const whereSql =
      conditions.length > 0
        ? `WHERE ${conditions.join(
            " AND ",
          )}`
        : "";

    /*
     * Stats use the complete filtered result,
     * not only the current paginated page.
     */
    const [statsRows] =
      await pool.execute<StatsRow[]>(
        `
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

            COALESCE(
              MAX(price),
              0
            ) AS maxPrice

          FROM rooms
          ${whereSql}
        `,
        filterValues,
      );

    const rawStats = statsRows?.[0];
    const totalItems = Number(
      rawStats?.total || 0,
    );

    const totalPages = Math.ceil(
      totalItems / PAGE_SIZE,
    );

    const currentPage =
      totalPages > 0
        ? Math.min(
            requestedPage,
            totalPages,
          )
        : 1;

    const offset =
      (currentPage - 1) * PAGE_SIZE;

    /*
     * Only the requested page is returned,
     * after filtering the full rooms table.
     */
    const [rows] =
      await pool.execute<RoomRow[]>(
        `
          SELECT *
          FROM rooms
          ${whereSql}
          ORDER BY created_at DESC
          LIMIT ? OFFSET ?
        `,
        [
          ...filterValues,
          PAGE_SIZE,
          offset,
        ],
      );

    const formattedRooms = rows.map(
      (room) => ({
        ...room,
        id: Number(room.id),

        status: normalizeRoomStatus(
          room.status,
        ),

        price: Number(
          room.price || 0,
        ),

        floor:
          room.floor === null ||
          room.floor === undefined ||
          String(room.floor).trim() === ""
            ? null
            : Number(room.floor),

        max_adults: Number(
          room.max_adults ?? 2,
        ),

        max_children: Number(
          room.max_children ?? 0,
        ),

        gallery: parseJsonArray(
          room.gallery,
        ),

        amenities: parseJsonArray(
          room.amenities,
        ),
      }),
    );

    return NextResponse.json({
      success: true,
      rooms: formattedRooms,

      stats: {
        total: totalItems,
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

      pagination: {
        currentPage,
        pageSize: PAGE_SIZE,
        totalItems,
        totalPages,
      },
    });
  } catch (error: any) {
    console.error(
      "GET Rooms Error:",
      error,
    );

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

export async function POST(
  request: Request,
) {
  const authorization =
    await requirePermissionApi(
      "rooms",
      "add",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }
  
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
      String(
        body.room_type ?? "",
      ).trim() || "Deluxe Room";

    const rawFloor = body.floor;

    const floor =
      rawFloor === null ||
      rawFloor === undefined ||
      String(rawFloor).trim() === ""
        ? null
        : Number(rawFloor);

    if (
      floor !== null &&
      (
        !Number.isInteger(floor) ||
        floor < 0 ||
        floor > 3
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Floor must be Ground, 1st, 2nd, 3rd, or left unselected.",
        },
        { status: 400 },
      );
    }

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
      String(
        body.sqft ?? "",
      ).trim() || null;

    const policies =
      String(
        body.policies ?? "",
      ).trim() || null;

    const coverImage =
      String(
        body.cover_image ?? "",
      ).trim() || null;

    const gallery =
      normalizeStringArray(
        body.gallery,
      );

    const amenities =
      normalizeStringArray(
        body.amenities,
      );

    const parsedAdults =
      Number.parseInt(
        String(
          body.max_adults ?? 2,
        ),
        10,
      );

    const parsedChildren =
      Number.parseInt(
        String(
          body.max_children ?? 0,
        ),
        10,
      );

    const maxAdults =
      Number.isFinite(parsedAdults)
        ? Math.max(
            parsedAdults,
            0,
          )
        : 2;

    const maxChildren =
      Number.isFinite(parsedChildren)
        ? Math.max(
            parsedChildren,
            0,
          )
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
          JSON.stringify(
            amenities,
          ),
          policies,
          coverImage,
          JSON.stringify(
            gallery,
          ),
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
  } catch (error: any) {
    console.error(
      "POST Room Error:",
      error,
    );

    const databaseError =
      error as { code?: string };

    if (
      databaseError.code ===
      "ER_DUP_ENTRY"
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