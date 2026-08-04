import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { NextRequest, NextResponse } from "next/server";

import { pool } from "@/lib/db";
import {
  requirePermissionApi,
} from "@/lib/auth/requirePermission";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const PAGE_SIZE = 10;

const FOOD_CATEGORIES = [
  "Breakfast",
  "Main Course",
  "Snacks",
  "Beverages",
  "Dessert",
  "Other",
] as const;

type FoodCategory = (typeof FOOD_CATEGORIES)[number];

const VARIANT_PRICE_FIELDS = [
  "full_plate_price",
  "half_plate_price",
  "large_price",
  "medium_price",
  "small_price",
  "piece_price",
] as const;

type VariantPriceField = (typeof VARIANT_PRICE_FIELDS)[number];

type VariantPrices = Record<VariantPriceField, number | null>;

type FoodItemRow = RowDataPacket & {
  id: number;
  item_name: string;
  category: string;
  full_plate_price: number | string | null;
  half_plate_price: number | string | null;
  large_price: number | string | null;
  medium_price: number | string | null;
  small_price: number | string | null;
  piece_price: number | string | null;
  description: string | null;
  image_url: string | null;
  created_at: string | Date | null;
  updated_at: string | Date | null;
};

type StatsRow = RowDataPacket & {
  total: number | string;
  mainCourse: number | string;
  breakfast: number | string;
  beverages: number | string;
  snacks: number | string;
};

type CountRow = RowDataPacket & {
  totalItems: number | string;
};

type NormalizedFoodItem = {
  itemName: string;
  category: FoodCategory;
  imageUrl: string;
  description: string | null;
  variants: VariantPrices;
};

const toNullableString = (value: unknown) => {
  const normalized = String(value ?? "").trim();

  return normalized || null;
};

const normalizeCategory = (value: unknown): FoodCategory | null => {
  const category = String(value ?? "").trim();

  return FOOD_CATEGORIES.includes(category as FoodCategory)
    ? (category as FoodCategory)
    : null;
};

const normalizeVariantPrices = (
  data: Record<string, unknown>,
):
  | {
      success: true;
      prices: VariantPrices;
    }
  | {
      success: false;
      error: string;
    } => {
  const prices = {} as VariantPrices;
  const selectedPrices: number[] = [];

  for (const field of VARIANT_PRICE_FIELDS) {
    const rawValue = data[field];

    if (
      rawValue === null ||
      rawValue === undefined ||
      String(rawValue).trim() === ""
    ) {
      prices[field] = null;
      continue;
    }

    const price = Number(rawValue);

    if (!Number.isFinite(price) || price <= 0) {
      return {
        success: false,
        error: "Every selected variant price must be greater than zero.",
      };
    }

    const roundedPrice = Number(price.toFixed(2));

    prices[field] = roundedPrice;
    selectedPrices.push(roundedPrice);
  }

  if (selectedPrices.length === 0) {
    return {
      success: false,
      error: "Select at least one food variant and enter its price.",
    };
  }

  return {
    success: true,
    prices,
  };
};

const normalizeFoodItem = (
  data: Record<string, unknown>,
):
  | {
      success: true;
      value: NormalizedFoodItem;
    }
  | {
      success: false;
      error: string;
    } => {
  const itemName = String(data.item_name ?? "").trim();

  if (!itemName) {
    return {
      success: false,
      error: "Food item name is required.",
    };
  }

  const category = normalizeCategory(data.category);

  if (!category) {
    return {
      success: false,
      error: "Please select a valid food category.",
    };
  }

  const imageUrl = String(data.image_url ?? "").trim();

  if (!imageUrl) {
    return {
      success: false,
      error: "Food image is required.",
    };
  }

  const variants = normalizeVariantPrices(data);

  if (!variants.success) {
    return variants;
  }

  return {
    success: true,
    value: {
      itemName,
      category,
      imageUrl,
      description: toNullableString(data.description),
      variants: variants.prices,
    },
  };
};

const toNullableNumber = (value: number | string | null) => {
  if (value === null || value === undefined || String(value).trim() === "") {
    return null;
  }

  const number = Number(value);

  return Number.isFinite(number) ? number : null;
};

const serializeFoodItem = (foodItem: FoodItemRow) => ({
  ...foodItem,
  id: Number(foodItem.id),
  full_plate_price: toNullableNumber(foodItem.full_plate_price),
  half_plate_price: toNullableNumber(foodItem.half_plate_price),
  large_price: toNullableNumber(foodItem.large_price),
  medium_price: toNullableNumber(foodItem.medium_price),
  small_price: toNullableNumber(foodItem.small_price),
  piece_price: toNullableNumber(foodItem.piece_price),
});

export async function GET(request: NextRequest) {
  const authorization =
    await requirePermissionApi(
      "food_menu",
      "view",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const { searchParams } = new URL(request.url);

    const requestedPage = Math.max(
      Number.parseInt(searchParams.get("page") || "1", 10) || 1,
      1,
    );

    const search = String(searchParams.get("search") || "").trim();

    const requestedCategory = String(
      searchParams.get("category") || "All",
    ).trim();

    const category =
      requestedCategory === "All"
        ? "All"
        : normalizeCategory(requestedCategory) || "All";

    const conditions: string[] = [];
    const values: Array<string | number> = [];

    if (search) {
      const searchValue = `%${search}%`;

      conditions.push(`
        (
          f.item_name LIKE ?
          OR f.category LIKE ?
          OR COALESCE(f.description, '') LIKE ?
          OR COALESCE(CAST(f.full_plate_price AS CHAR), '') LIKE ?
          OR COALESCE(CAST(f.half_plate_price AS CHAR), '') LIKE ?
          OR COALESCE(CAST(f.large_price AS CHAR), '') LIKE ?
          OR COALESCE(CAST(f.medium_price AS CHAR), '') LIKE ?
          OR COALESCE(CAST(f.small_price AS CHAR), '') LIKE ?
          OR COALESCE(CAST(f.piece_price AS CHAR), '') LIKE ?
        )
      `);

      values.push(
        searchValue,
        searchValue,
        searchValue,
        searchValue,
        searchValue,
        searchValue,
        searchValue,
        searchValue,
        searchValue,
      );
    }

    if (category !== "All") {
      conditions.push("f.category = ?");
      values.push(category);
    }

    const whereSql =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const [statsRows] = await pool.execute<StatsRow[]>(
      `
          SELECT
            COUNT(*) AS total,

            COALESCE(
              SUM(
                CASE
                  WHEN LOWER(TRIM(category)) = 'main course'
                  THEN 1
                  ELSE 0
                END
              ),
              0
            ) AS mainCourse,

            COALESCE(
              SUM(
                CASE
                  WHEN LOWER(TRIM(category)) = 'breakfast'
                  THEN 1
                  ELSE 0
                END
              ),
              0
            ) AS breakfast,

            COALESCE(
              SUM(
                CASE
                  WHEN LOWER(TRIM(category)) = 'beverages'
                  THEN 1
                  ELSE 0
                END
              ),
              0
            ) AS beverages,

            COALESCE(
              SUM(
                CASE
                  WHEN LOWER(TRIM(category)) = 'snacks'
                  THEN 1
                  ELSE 0
                END
              ),
              0
            ) AS snacks

          FROM food_items f
          ${whereSql}
        `,
      values,
    );

    const [countRows] = await pool.execute<CountRow[]>(
      `
          SELECT
            COUNT(*) AS totalItems
          FROM food_items f
          ${whereSql}
        `,
      values,
    );

    const totalItems = Number(countRows[0]?.totalItems || 0);

    const totalPages = Math.ceil(totalItems / PAGE_SIZE);

    const currentPage =
      totalPages > 0 ? Math.min(requestedPage, totalPages) : 1;

    const offset = (currentPage - 1) * PAGE_SIZE;

    const [foodItems] = await pool.execute<FoodItemRow[]>(
      `
          SELECT
            f.id,
            f.item_name,
            f.category,
            f.full_plate_price,
            f.half_plate_price,
            f.large_price,
            f.medium_price,
            f.small_price,
            f.piece_price,
            f.description,
            f.image_url,
            f.created_at,
            f.updated_at
          FROM food_items f
          ${whereSql}
          ORDER BY
            f.created_at DESC,
            f.id DESC
          LIMIT ? OFFSET ?
        `,
      [...values, PAGE_SIZE, offset],
    );

    const rawStats = statsRows[0] || ({} as StatsRow);

    return NextResponse.json(
      {
        success: true,
        foodItems: foodItems.map(serializeFoodItem),
        stats: {
          total: Number(rawStats.total || 0),
          mainCourse: Number(rawStats.mainCourse || 0),
          breakfast: Number(rawStats.breakfast || 0),
          beverages: Number(rawStats.beverages || 0),
          snacks: Number(rawStats.snacks || 0),
        },
        pagination: {
          currentPage,
          pageSize: PAGE_SIZE,
          totalItems,
          totalPages,
        },
        filters: {
          categories: [...FOOD_CATEGORIES],
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error: unknown) {
    console.error("GET Food Items Error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch food items.",
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const authorization =
    await requirePermissionApi(
      "food_menu",
      "add",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const data = (await request.json()) as Record<string, unknown>;

    const normalized = normalizeFoodItem(data);

    if (!normalized.success) {
      return NextResponse.json(
        {
          success: false,
          error: normalized.error,
        },
        { status: 400 },
      );
    }

    const { itemName, category, imageUrl, description, variants } =
      normalized.value;

    const [result] = await pool.execute<ResultSetHeader>(
      `
          INSERT INTO food_items
          (
            item_name,
            category,
            full_plate_price,
            half_plate_price,
            large_price,
            medium_price,
            small_price,
            piece_price,
            description,
            image_url
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
      [
        itemName,
        category,
        variants.full_plate_price,
        variants.half_plate_price,
        variants.large_price,
        variants.medium_price,
        variants.small_price,
        variants.piece_price,
        description,
        imageUrl,
      ],
    );

    return NextResponse.json(
      {
        success: true,
        message: "Food item created successfully.",
        id: Number(result.insertId),
      },
      { status: 201 },
    );
  } catch (error: unknown) {
    console.error("POST Food Item Error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to create food item.",
      },
      { status: 500 },
    );
  }
}