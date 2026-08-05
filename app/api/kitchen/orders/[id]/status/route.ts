import { NextRequest, NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";

import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { pool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteParams = {
  id?: string;
  orderId?: string;
  foodOrderId?: string;
};

type RouteContext = {
  params: RouteParams | Promise<RouteParams>;
};

type FoodOrderStatus =
  | "requested"
  | "approved"
  | "rejected"
  | "processing"
  | "delivering"
  | "delivered";

type KitchenNextStatus = "approved" | "rejected" | "processing" | "delivering";

type StatusRow = RowDataPacket & {
  status: FoodOrderStatus;
};

const TRANSITIONS: Record<FoodOrderStatus, KitchenNextStatus[]> = {
  requested: ["approved", "rejected"],
  approved: ["processing"],
  rejected: [],
  processing: ["delivering"],
  delivering: [],
  delivered: [],
};

const NEXT_STATUSES: KitchenNextStatus[] = [
  "approved",
  "rejected",
  "processing",
  "delivering",
];

const isKitchenNextStatus = (value: unknown): value is KitchenNextStatus =>
  NEXT_STATUSES.includes(value as KitchenNextStatus);

const getOrderId = async (context: RouteContext) => {
  const params = await Promise.resolve(context.params);

  const rawOrderId = params.id ?? params.orderId ?? params.foodOrderId;

  const orderId = Number(rawOrderId);

  return Number.isInteger(orderId) && orderId > 0 ? orderId : null;
};

export async function PATCH(request: NextRequest, context: RouteContext) {
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    return NextResponse.json(
      {
        success: false,
        error: "Authentication required.",
      },
      { status: 401 },
    );
  }

  if (currentUser.role !== "chef") {
    return NextResponse.json(
      {
        success: false,
        error: "Only chefs can update kitchen order statuses.",
      },
      { status: 403 },
    );
  }

  const actorId = currentUser.id;

  const actorRole = currentUser.role;

  const orderId = await getOrderId(context);

  if (!orderId) {
    return NextResponse.json(
      {
        success: false,
        error: "Invalid food order ID.",
      },
      { status: 400 },
    );
  }

  let connection: Awaited<ReturnType<typeof pool.getConnection>> | undefined;

  try {
    let body: Record<string, unknown>;

    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid JSON request body.",
        },
        { status: 400 },
      );
    }

    const nextStatus = body.status;

    const note = String(body.note || "").trim();

    if (!isKitchenNextStatus(nextStatus)) {
      return NextResponse.json(
        {
          success: false,
          error: "Select a valid kitchen order status.",
        },
        { status: 400 },
      );
    }

    if (nextStatus === "rejected" && !note) {
      return NextResponse.json(
        {
          success: false,
          error: "A rejection reason is required.",
        },
        { status: 400 },
      );
    }

    connection = await pool.getConnection();

    await connection.beginTransaction();

    const [rows] = await connection.execute<StatusRow[]>(
      `
          SELECT status
          FROM food_orders
          WHERE id = ?
          FOR UPDATE
        `,
      [orderId],
    );

    if (rows.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: "Food order not found.",
        },
        { status: 404 },
      );
    }

    const currentStatus = rows[0].status;

    if (!TRANSITIONS[currentStatus].includes(nextStatus)) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: `The kitchen cannot change this order from ${currentStatus} to ${nextStatus}.`,
        },
        { status: 409 },
      );
    }

    if (nextStatus === "approved") {
      await connection.execute(
        `
          UPDATE food_orders
          SET
            status = 'approved',
            approved_at = NOW(),
            approved_by = ?,
            rejection_reason = NULL
          WHERE id = ?
        `,
        [actorId, orderId],
      );
    } else if (nextStatus === "rejected") {
      await connection.execute(
        `
          UPDATE food_orders
          SET
            status = 'rejected',
            rejected_at = NOW(),
            rejected_by = ?,
            rejection_reason = ?
          WHERE id = ?
        `,
        [actorId, note, orderId],
      );
    } else if (nextStatus === "processing") {
      await connection.execute(
        `
          UPDATE food_orders
          SET
            status = 'processing',
            processing_at = NOW(),
            processing_by = ?
          WHERE id = ?
        `,
        [actorId, orderId],
      );
    } else {
      await connection.execute(
        `
          UPDATE food_orders
          SET
            status = 'delivering',
            delivering_at = NOW(),
            delivering_by = ?
          WHERE id = ?
        `,
        [actorId, orderId],
      );
    }

    await connection.execute(
      `
        INSERT INTO food_order_status_history (
          order_id,
          from_status,
          to_status,
          changed_by,
          changed_by_role,
          note
        )
        VALUES (?, ?, ?, ?, ?, ?)
      `,
      [orderId, currentStatus, nextStatus, actorId, actorRole, note || null],
    );

    await connection.commit();

    return NextResponse.json({
      success: true,
      message:
        nextStatus === "approved"
          ? "Food order approved successfully."
          : nextStatus === "rejected"
            ? "Food order rejected successfully."
            : nextStatus === "processing"
              ? "Food preparation started successfully."
              : "Food order sent for serving successfully.",
      status: nextStatus,
    });
  } catch (error: unknown) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError: unknown) {
        console.error("Kitchen status rollback error:", rollbackError);
      }
    }

    console.error("PATCH Kitchen Order Status Error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to update the kitchen order status.",
      },
      { status: 500 },
    );
  } finally {
    connection?.release();
  }
}