import {
  NextRequest,
  NextResponse,
} from "next/server";
import type { RowDataPacket } from "mysql2";

import { pool } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

type OrderStatus =
  | "requested"
  | "approved"
  | "rejected"
  | "processing"
  | "delivering"
  | "delivered";

const STATUS_COLUMNS: Record<
  Exclude<OrderStatus, "requested">,
  string
> = {
  approved: "approved_at",
  rejected: "rejected_at",
  processing: "processing_at",
  delivering: "delivering_at",
  delivered: "delivered_at",
};

const isOrderStatus = (
  value: unknown,
): value is OrderStatus =>
  [
    "requested",
    "approved",
    "rejected",
    "processing",
    "delivering",
    "delivered",
  ].includes(String(value));

const getAllowedTransitions = (
  currentStatus: OrderStatus,
): OrderStatus[] => {
  if (currentStatus === "requested") {
    return ["approved", "rejected"];
  }

  if (currentStatus === "approved") {
    return ["processing"];
  }

  if (currentStatus === "processing") {
    return ["delivering"];
  }

  if (currentStatus === "delivering") {
    return ["delivered"];
  }

  return [];
};

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  const { id: rawId } = await context.params;
  const orderId = Number(rawId);

  if (
    !Number.isInteger(orderId) ||
    orderId <= 0
  ) {
    return NextResponse.json(
      {
        success: false,
        error: "Invalid food order ID.",
      },
      { status: 400 },
    );
  }

  let connection:
    | Awaited<
        ReturnType<
          typeof pool.getConnection
        >
      >
    | undefined;

  try {
    const data = (await request.json()) as {
      status?: unknown;
      note?: unknown;
    };

    const nextStatus = String(
      data.status || "",
    ).trim();

    const note = String(
      data.note || "",
    ).trim();

    if (!isOrderStatus(nextStatus)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "A valid next order status is required.",
        },
        { status: 400 },
      );
    }

    if (nextStatus === "requested") {
      return NextResponse.json(
        {
          success: false,
          error:
            "An order cannot be moved back to requested status.",
        },
        { status: 400 },
      );
    }

    connection =
      await pool.getConnection();

    await connection.beginTransaction();

    const [rows] =
      await connection.execute<
        RowDataPacket[]
      >(
        `
          SELECT
            id,
            status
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

    const currentStatusValue = String(
      rows[0].status || "",
    );

    if (
      !isOrderStatus(currentStatusValue)
    ) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error:
            "The order has an invalid current status.",
        },
        { status: 409 },
      );
    }

    const currentStatus =
      currentStatusValue;

    const allowedTransitions =
      getAllowedTransitions(currentStatus);

    if (
      !allowedTransitions.includes(
        nextStatus,
      )
    ) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: `An order cannot be moved from ${currentStatus} to ${nextStatus}.`,
        },
        { status: 409 },
      );
    }

    const actionableStatus =
      nextStatus as Exclude<
        OrderStatus,
        "requested"
      >;

    const timestampColumn =
      STATUS_COLUMNS[actionableStatus];

    const rejectionReason =
      nextStatus === "rejected"
        ? note ||
          "Rejected by the kitchen."
        : null;

    await connection.execute(
      `
        UPDATE food_orders
        SET
          status = ?,
          ${timestampColumn} = NOW(),
          rejection_reason = CASE
            WHEN ? = 'rejected'
              THEN ?
            ELSE rejection_reason
          END
        WHERE id = ?
      `,
      [
        nextStatus,
        nextStatus,
        rejectionReason,
        orderId,
      ],
    );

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
        VALUES (?, ?, ?, NULL, 'system', ?)
      `,
      [
        orderId,
        currentStatus,
        nextStatus,
        note || null,
      ],
    );

    await connection.commit();

    const statusMessages: Record<
      Exclude<OrderStatus, "requested">,
      string
    > = {
      approved:
        "Order approved successfully.",
      rejected:
        "Order rejected successfully.",
      processing:
        "Order preparation started.",
      delivering:
        "Order is out for serving.",
      delivered:
        "Order marked as delivered.",
    };

    return NextResponse.json({
      success: true,
      message:
        statusMessages[actionableStatus],
      status: actionableStatus,
    });
  } catch (error: unknown) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error(
          "Food order rollback error:",
          rollbackError,
        );
      }
    }

    console.error(
      "PATCH Food Order Status Error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to update food order status.",
      },
      { status: 500 },
    );
  } finally {
    connection?.release();
  }
}