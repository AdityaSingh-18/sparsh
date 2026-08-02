import { NextRequest, NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";

import { pool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const PAGE_SIZE = 12;

const toNullableNumber = (value: unknown) => {
  if (value === null || value === undefined || String(value).trim() === "") {
    return null;
  }

  const amount = Number(value);

  return Number.isFinite(amount) && amount > 0
    ? Number(amount.toFixed(2))
    : null;
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const page = Math.max(
      Number.parseInt(searchParams.get("page") || "1", 10) || 1,
      1,
    );

    const search = String(searchParams.get("search") || "").trim();
    const category = String(searchParams.get("category") || "All").trim();

    const minPrice = Math.max(
      Number(searchParams.get("minPrice") || 0) || 0,
      0,
    );

    const maxPriceRaw = Number(searchParams.get("maxPrice") || 0);

    const maxPrice =
      Number.isFinite(maxPriceRaw) && maxPriceRaw > 0 ? maxPriceRaw : null;

    if (maxPrice !== null && maxPrice < minPrice) {
      return NextResponse.json(
        {
          success: false,
          error: "Maximum price cannot be lower than minimum price.",
        },
        { status: 400 },
      );
    }

    const conditions: string[] = [];
    const values: Array<string | number> = [];

    if (search) {
      const searchValue = `%${search}%`;

      conditions.push(`
        (
          f.item_name LIKE ?
          OR f.category LIKE ?
          OR COALESCE(f.description, '') LIKE ?
        )
      `);

      values.push(searchValue, searchValue, searchValue);
    }

    if (category !== "All") {
      conditions.push("f.category = ?");
      values.push(category);
    }

    const availablePriceExpression = `
      COALESCE(f.full_plate_price, 0) > 0
      OR COALESCE(f.half_plate_price, 0) > 0
      OR COALESCE(f.large_price, 0) > 0
      OR COALESCE(f.medium_price, 0) > 0
      OR COALESCE(f.small_price, 0) > 0
      OR COALESCE(f.piece_price, 0) > 0
    `;

    conditions.push(`(${availablePriceExpression})`);

    if (minPrice > 0) {
      conditions.push(`
        (
          COALESCE(f.full_plate_price, 0) >= ?
          OR COALESCE(f.half_plate_price, 0) >= ?
          OR COALESCE(f.large_price, 0) >= ?
          OR COALESCE(f.medium_price, 0) >= ?
          OR COALESCE(f.small_price, 0) >= ?
          OR COALESCE(f.piece_price, 0) >= ?
        )
      `);

      values.push(minPrice, minPrice, minPrice, minPrice, minPrice, minPrice);
    }

    if (maxPrice !== null) {
      conditions.push(`
        (
          (f.full_plate_price BETWEEN ? AND ?)
          OR (f.half_plate_price BETWEEN ? AND ?)
          OR (f.large_price BETWEEN ? AND ?)
          OR (f.medium_price BETWEEN ? AND ?)
          OR (f.small_price BETWEEN ? AND ?)
          OR (f.piece_price BETWEEN ? AND ?)
        )
      `);

      for (let index = 0; index < 6; index += 1) {
        values.push(minPrice, maxPrice);
      }
    }

    const whereSql = `WHERE ${conditions.join(" AND ")}`;

    const [countRows] = await pool.execute<RowDataPacket[]>(
      `
          SELECT COUNT(*) AS totalItems
          FROM food_items f
          ${whereSql}
        `,
      values,
    );

    const totalItems = Number(countRows[0]?.totalItems || 0);
    const totalPages = Math.ceil(totalItems / PAGE_SIZE);
    const currentPage = totalPages > 0 ? Math.min(page, totalPages) : 1;
    const offset = (currentPage - 1) * PAGE_SIZE;

    const [rows] = await pool.execute<RowDataPacket[]>(
      `
        SELECT
          f.id,
          f.item_name,
          f.category,
          f.description,
          f.image_url,
          f.full_plate_price,
          f.half_plate_price,
          f.large_price,
          f.medium_price,
          f.small_price,
          f.piece_price
        FROM food_items f
        ${whereSql}
        ORDER BY f.item_name ASC, f.id DESC
        LIMIT ${PAGE_SIZE}
        OFFSET ${offset}
      `,
      values,
    );

    const [categoryRows] = await pool.execute<RowDataPacket[]>(`
        SELECT DISTINCT category
        FROM food_items
        WHERE category IS NOT NULL
          AND TRIM(category) != ''
        ORDER BY category ASC
      `);

    return NextResponse.json(
      {
        success: true,

        data: rows.map((row) => {
          const variants = [
            {
              key: "full_plate",
              label: "Full Plate",
              price: toNullableNumber(row.full_plate_price),
            },
            {
              key: "half_plate",
              label: "Half Plate",
              price: toNullableNumber(row.half_plate_price),
            },
            {
              key: "large",
              label: "Large",
              price: toNullableNumber(row.large_price),
            },
            {
              key: "medium",
              label: "Medium",
              price: toNullableNumber(row.medium_price),
            },
            {
              key: "small",
              label: "Small",
              price: toNullableNumber(row.small_price),
            },
            {
              key: "piece",
              label: "Piece",
              price: toNullableNumber(row.piece_price),
            },
          ].filter(
            (variant) =>
              variant.price !== null &&
              variant.price >= minPrice &&
              (maxPrice === null || variant.price <= maxPrice),
          );

          return {
            id: Number(row.id),
            itemName: String(row.item_name),
            category: String(row.category),
            description: String(row.description || ""),
            imageUrl: String(row.image_url || ""),
            variants,
          };
        }),

        categories: categoryRows.map((row) => String(row.category)),

        pagination: {
          currentPage,
          pageSize: PAGE_SIZE,
          totalItems,
          totalPages,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error: unknown) {
    console.error("GET Food Order Menu Error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to load food menu.",
      },
      { status: 500 },
    );
  }
}