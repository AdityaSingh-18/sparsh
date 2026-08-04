import type {
  ResultSetHeader,
  RowDataPacket,
} from "mysql2";
import {
  NextRequest,
  NextResponse,
} from "next/server";

import { pool } from "@/lib/db";

import {
  requirePermissionApi,
} from "@/lib/auth/requirePermission";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type RoomStatus =
  | "Active"
  | "Maintenance"
  | "Inactive";

type RouteContext = {
  params:
    | Promise<{ id: string }>
    | { id: string };
};

type RoomRow = RowDataPacket & {
  id: number;
  room_no: string | number | null;
  room_name: string | null;
  room_type: string | null;
  floor: number | string | null;
  price: number | string | null;
  status: string | null;
  cleaning_status: string | null;
  description: string | null;
  sqft: string | number | null;
  policies: string | null;
  cover_image: string | null;
  gallery: unknown;
  amenities: unknown;
  max_adults: number | string | null;
  max_children: number | string | null;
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

const normalizeStoredFloor = (
  value: unknown,
): number | null => {
  if (
    value === null ||
    value === undefined ||
    String(value).trim() === ""
  ) {
    return null;
  }

  const floor = Number(value);

  return Number.isInteger(floor) &&
    floor >= 0 &&
    floor <= 3
    ? floor
    : null;
};

const generateSlug = (text: string) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-");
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

const getIdentifier = async (
  request: Request,
  context: RouteContext,
): Promise<string> => {
  const resolvedParams = await context.params;
  const url = new URL(request.url);

  const fallbackIdentifier =
    url.pathname
      .split("/")
      .filter(Boolean)
      .pop() || "";

  return decodeURIComponent(
    resolvedParams?.id ||
      fallbackIdentifier,
  ).trim();
};

const getLookup = (identifier: string) => {
  const isNumericId = /^\d+$/.test(
    identifier,
  );

  return {
    whereClause: isNumericId
      ? "id = ?"
      : "slug = ?",
    value: identifier,
  };
};

export async function GET(
  request: NextRequest,
  context: RouteContext,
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
    const identifier = await getIdentifier(
      request,
      context,
    );

    if (!identifier) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Room identifier is required.",
        },
        { status: 400 },
      );
    }

    const lookup = getLookup(identifier);

    const [rows] =
      await pool.execute<RoomRow[]>(
        `
          SELECT *
          FROM rooms
          WHERE ${lookup.whereClause}
          LIMIT 1
        `,
        [lookup.value],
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
        floor: normalizeStoredFloor(
          room.floor,
        ),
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
        gallery: parseJsonArray(
          room.gallery,
        ),
        amenities: parseJsonArray(
          room.amenities,
        ),
      },
    });
  } catch (error: any) {
    console.error("GET Room Error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch room.",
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
    await requirePermissionApi(
      "rooms",
      "edit",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const identifier = await getIdentifier(
      request,
      context,
    );

    if (!identifier) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Room identifier is required.",
        },
        { status: 400 },
      );
    }

    const lookup = getLookup(identifier);
    const body: Record<string, unknown> =
      await request.json();

    const [existingRows] =
      await pool.execute<RoomRow[]>(
        `
          SELECT *
          FROM rooms
          WHERE ${lookup.whereClause}
          LIMIT 1
        `,
        [lookup.value],
      );

    if (existingRows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Room not found.",
        },
        { status: 404 },
      );
    }

    const existing = existingRows[0];

    const roomNo = String(
      body.room_no ??
        existing.room_no ??
        "",
    ).trim();

    const roomName = String(
      body.room_name ??
        existing.room_name ??
        "",
    ).trim();

    const price = Number(
      body.price ?? existing.price ?? 0,
    );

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
        body.room_type ??
          existing.room_type ??
          "",
      ).trim() || "Deluxe Room";

    /*
     * Important:
     * - If "floor" is missing from the request, keep the existing value.
     * - If "floor" is explicitly null/empty, save NULL in the database.
     * - Otherwise only allow 0, 1, 2 or 3.
     */
    const hasFloorField =
      Object.prototype.hasOwnProperty.call(
        body,
        "floor",
      );

    const rawFloor = hasFloorField
      ? body.floor
      : existing.floor;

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

    /*
     * Use the request value whenever status is present.
     * This is what allows Maintenance/Inactive rooms to
     * be changed back to Active.
     */
    const status =
      body.status !== undefined
        ? normalizeRoomStatus(body.status)
        : normalizeRoomStatus(
            existing.status,
          );

    const cleaningStatus =
      body.cleaning_status !== undefined
        ? String(
            body.cleaning_status ?? "",
          ).trim() || null
        : existing.cleaning_status;

    const description =
      String(
        body.description ??
          existing.description ??
          "",
      ).trim() || null;

    const sqft =
      String(
        body.sqft ??
          existing.sqft ??
          "",
      ).trim() || null;

    const policies =
      String(
        body.policies ??
          existing.policies ??
          "",
      ).trim() || null;

    const coverImage =
      String(
        body.cover_image ??
          existing.cover_image ??
          "",
      ).trim() || null;

    const gallery = Array.isArray(
      body.gallery,
    )
      ? normalizeStringArray(body.gallery)
      : parseJsonArray(existing.gallery);

    const amenities = Array.isArray(
      body.amenities,
    )
      ? normalizeStringArray(
          body.amenities,
        )
      : parseJsonArray(
          existing.amenities,
        );

    const parsedAdults = Number.parseInt(
      String(
        body.max_adults ??
          existing.max_adults ??
          2,
      ),
      10,
    );

    const parsedChildren =
      Number.parseInt(
        String(
          body.max_children ??
            existing.max_children ??
            0,
        ),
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
          UPDATE rooms
          SET
            room_no = ?,
            room_name = ?,
            slug = ?,
            room_type = ?,
            floor = ?,
            price = ?,
            status = ?,
            cleaning_status = ?,
            description = ?,
            sqft = ?,
            amenities = ?,
            policies = ?,
            cover_image = ?,
            gallery = ?,
            max_adults = ?,
            max_children = ?,
            updated_at = NOW()
          WHERE id = ?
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
          existing.id,
        ],
      );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Room not found.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "Room updated successfully.",
      status,
      floor,
    });
  } catch (error: any) {
    console.error("PUT Room Error:", error);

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
            : "Failed to update room.",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  const authorization =
    await requirePermissionApi(
      "rooms",
      "delete",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const identifier = await getIdentifier(
      request,
      context,
    );

    if (!identifier) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Room identifier is required.",
        },
        { status: 400 },
      );
    }

    const lookup = getLookup(identifier);

    const [result] =
      await pool.execute<ResultSetHeader>(
        `
          DELETE FROM rooms
          WHERE ${lookup.whereClause}
        `,
        [lookup.value],
      );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Room not found.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message:
        "Room deleted successfully.",
    });
  } catch (error: any) {
    console.error(
      "DELETE Room Error:",
      error,
    );

    const databaseError =
      error as { code?: string };

    if (
      databaseError.code ===
        "ER_ROW_IS_REFERENCED_2" ||
      databaseError.code ===
        "ER_ROW_IS_REFERENCED"
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "This room has booking history and cannot be deleted. Mark it inactive instead.",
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
            : "Failed to delete room.",
      },
      { status: 500 },
    );
  }
}