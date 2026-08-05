import {
  NextRequest,
  NextResponse,
} from "next/server";
import type {
  RowDataPacket,
} from "mysql2";

import { pool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

type OrderRow =
  RowDataPacket & {
    id: number | string;
    order_number: string;
    status: string;
    special_instructions:
      | string
      | null;
    rejection_reason:
      | string
      | null;
    created_at: Date | string;
  };

type ItemRow =
  RowDataPacket & {
    id: number | string;
    food_item_id:
      | number
      | string;
    item_name: string;
    category: string;
    variant_key: string;
    variant_label: string;
    quantity:
      | number
      | string;
  };

const getOrderId = async (
  context: RouteContext,
) => {
  const { id } =
    await context.params;

  const orderId =
    Number(id);

  return (
    Number.isInteger(
      orderId,
    ) &&
    orderId > 0
      ? orderId
      : null
  );
};

export async function GET(
  _request: NextRequest,
  context: RouteContext,
) {
  try {
    const orderId =
      await getOrderId(
        context,
      );

    if (!orderId) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Invalid food order ID.",
        },
        { status: 400 },
      );
    }

    const [orderRows] =
      await pool.execute<
        OrderRow[]
      >(
        `
          SELECT
            id,
            order_number,
            status,
            special_instructions,
            rejection_reason,
            created_at
          FROM food_orders
          WHERE id = ?
          LIMIT 1
        `,
        [orderId],
      );

    if (
      orderRows.length === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Food order not found.",
        },
        { status: 404 },
      );
    }

    const [itemRows] =
      await pool.execute<
        ItemRow[]
      >(
        `
          SELECT
            id,
            food_item_id,
            item_name,
            category,
            variant_key,
            variant_label,
            quantity
          FROM food_order_items
          WHERE order_id = ?
          ORDER BY id ASC
        `,
        [orderId],
      );

    const row =
      orderRows[0];

    const items =
      itemRows.map(
        (item) => ({
          id: Number(
            item.id,
          ),
          foodItemId:
            Number(
              item.food_item_id,
            ),
          itemName:
            String(
              item.item_name ||
                "",
            ),
          category:
            String(
              item.category ||
                "",
            ),
          variantKey:
            String(
              item.variant_key ||
                "",
            ),
          variantLabel:
            String(
              item.variant_label ||
                "",
            ),
          quantity:
            Number(
              item.quantity ||
                0,
            ),
        }),
      );

    return NextResponse.json(
      {
        success: true,
        order: {
          id: Number(row.id),
          orderNumber:
            String(
              row.order_number ||
                "",
            ),
          status:
            String(
              row.status ||
                "requested",
            ),
          specialInstructions:
            String(
              row.special_instructions ||
                "",
            ),
          rejectionReason:
            String(
              row.rejection_reason ||
                "",
            ),
          createdAt:
            row.created_at,
          itemCount:
            items.length,
          totalQuantity:
            items.reduce(
              (
                total,
                item,
              ) =>
                total +
                item.quantity,
              0,
            ),
          items,
        },
      },
      {
        headers: {
          "Cache-Control":
            "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (
    error: unknown
  ) {
    console.error(
      "GET Kitchen Order Details Error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch the kitchen order.",
      },
      { status: 500 },
    );
  }
}