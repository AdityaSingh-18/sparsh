import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { NextResponse } from "next/server";

import { pool } from "@/lib/db";
import { 
  requirePermissionApi 
} from "@/lib/auth/requirePermission";

export const dynamic = "force-dynamic";
export const revalidate = 0;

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

type RouteContext = {
  params: Promise<{ id: string }> | { id: string };
};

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

const getFoodItemId = async (context: RouteContext): Promise<number | null> => {
  const params = await context.params;
  const id = Number(params.id);

  return Number.isInteger(id) && id > 0 ? id : null;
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

export async function GET(_request: Request, context: RouteContext) {
  const authorization =
    await requirePermissionApi(
      "food_menu",
      "view",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const id = await getFoodItemId(context);

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid food item ID.",
        },
        { status: 400 },
      );
    }

    const [rows] = await pool.execute<FoodItemRow[]>(
      `
          SELECT
            id,
            item_name,
            category,
            full_plate_price,
            half_plate_price,
            large_price,
            medium_price,
            small_price,
            piece_price,
            description,
            image_url,
            created_at,
            updated_at
          FROM food_items
          WHERE id = ?
          LIMIT 1
        `,
      [id],
    );

    if (rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Food item not found.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      foodItem: serializeFoodItem(rows[0]),
    });
  } catch (error: unknown) {
    console.error("GET Food Item Error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to fetch food item.",
      },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request, context: RouteContext) {
  const authorization =
    await requirePermissionApi(
      "food_menu",
      "edit",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const id = await getFoodItemId(context);

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid food item ID.",
        },
        { status: 400 },
      );
    }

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
          UPDATE food_items
          SET
            item_name = ?,
            category = ?,
            full_plate_price = ?,
            half_plate_price = ?,
            large_price = ?,
            medium_price = ?,
            small_price = ?,
            piece_price = ?,
            description = ?,
            image_url = ?
          WHERE id = ?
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
        id,
      ],
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Food item not found.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Food item updated successfully.",
    });
  } catch (error: unknown) {
    console.error("PUT Food Item Error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to update food item.",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const authorization =
    await requirePermissionApi(
      "food_menu",
      "delete",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const id = await getFoodItemId(context);

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid food item ID.",
        },
        { status: 400 },
      );
    }

    const [result] = await pool.execute<ResultSetHeader>(
      `
          DELETE FROM food_items
          WHERE id = ?
        `,
      [id],
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Food item not found.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Food item deleted successfully.",
    });
  } catch (error: unknown) {
    console.error("DELETE Food Item Error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to delete food item.",
      },
      { status: 500 },
    );
  }
}