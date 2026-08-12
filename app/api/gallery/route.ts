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

const GALLERY_CATEGORIES = [
  "pool",
  "rooms",
  "events",
  "gaming",
  "weddings",
  "parties",
  "corporate",
] as const;

export async function GET(
  request: NextRequest,
) {
  const authorization =
    await requirePermissionApi(
      "gallery",
      "view",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const { searchParams } =
      new URL(request.url);

    const rawLimit =
      searchParams.get("limit");

    let limit: number | null = null;

    if (rawLimit) {
      const parsedLimit =
        Number.parseInt(
          rawLimit,
          10,
        );

      if (
        Number.isFinite(
          parsedLimit,
        ) &&
        parsedLimit > 0
      ) {
        limit = Math.min(
          parsedLimit,
          100,
        );
      }
    }

    const placeholders =
      GALLERY_CATEGORIES
        .map(() => "?")
        .join(", ");

    let query = `
      SELECT
        id,
        category,
        title,
        subtitle,
        image_url,
        created_at
      FROM gallery_images
      WHERE category IN (${placeholders})
      ORDER BY created_at DESC, id DESC
    `;

    const queryValues:
      Array<string | number> = [
        ...GALLERY_CATEGORIES,
      ];

    if (limit !== null) {
      query += " LIMIT ?";
      queryValues.push(limit);
    }

    const [rows]: any =
      await pool.query(
        query,
        queryValues,
      );

    const formattedData = rows.map(
      (row: any) => ({
        id: Number(row.id),
        category: String(
          row.category,
        ),
        title:
          row.title ||
          "Untitled image",
        subtitle:
          row.subtitle || "",
        src: row.image_url,
        alt:
          row.title ||
          "Gallery image",
      }),
    );

    return NextResponse.json(
      formattedData,
      {
        status: 200,
        headers: {
          "Cache-Control":
            "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error: unknown) {
    console.error(
      "GET Gallery Error:",
      error,
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch gallery images.",
      },
      { status: 500 },
    );
  }
}