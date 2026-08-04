import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

import {
  requirePermissionApi,
} from "@/lib/auth/requirePermission";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{
    itemId: string;
    transactionId: string;
  }>;
};

export async function DELETE(
  _request: NextRequest,
  context: RouteContext,
) {
  const authorization =
    await requirePermissionApi(
      "inventory",
      "delete",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  let connection;
  try {
    const { itemId: rawItemId, transactionId: rawTransactionId } =
      await context.params;

    const itemId = Number(rawItemId);
    const transactionId = Number(rawTransactionId);

    if (!Number.isInteger(itemId) || itemId <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid item ID.",
        },
        { status: 400 },
      );
    }

    if (!Number.isInteger(transactionId) || transactionId <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid transaction ID.",
        },
        { status: 400 },
      );
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [rows]: any = await connection.execute(
      `
        SELECT
          se.id,
          se.entry_type,
          se.quantity,
          i.current_stock
        FROM stock_entries se
        INNER JOIN items i ON i.id = se.item_id
        WHERE se.id = ?
          AND se.item_id = ?
        LIMIT 1
        FOR UPDATE
      `,
      [transactionId, itemId],
    );

    if (rows.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: "Inventory transaction not found.",
        },
        { status: 404 },
      );
    }

    const transaction = rows[0];
    const quantity = Number(transaction.quantity || 0);
    const currentStock = Number(transaction.current_stock || 0);

    if (transaction.entry_type === "IN") {
      const [countRows]: any = await connection.execute(
        `
          SELECT COUNT(*) AS total
          FROM stock_entries
          WHERE item_id = ?
            AND entry_type = 'IN'
        `,
        [itemId],
      );

      if (Number(countRows[0]?.total || 0) <= 1) {
        await connection.rollback();

        return NextResponse.json(
          {
            success: false,
            error:
              "The only stock-up transaction cannot be deleted. Delete the inventory item instead.",
          },
          { status: 409 },
        );
      }
    }

    const nextStock =
      transaction.entry_type === "IN"
        ? currentStock - quantity
        : currentStock + quantity;

    if (nextStock < -0.000001) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error:
            "This stock-up transaction cannot be deleted because later stock usage would make current stock negative.",
        },
        { status: 409 },
      );
    }

    await connection.execute(
      `
        DELETE FROM stock_entries
        WHERE id = ?
          AND item_id = ?
      `,
      [transactionId, itemId],
    );

    await connection.execute(
      `
        UPDATE items
        SET
          current_stock = ?,
          updated_at = NOW()
        WHERE id = ?
      `,
      [Math.max(nextStock, 0), itemId],
    );

    await connection.commit();

    return NextResponse.json({
      success: true,
      message: "Transaction deleted and current stock reverted.",
      currentStock: Math.max(nextStock, 0),
    });
  } catch (error: any) {
    if (connection) {
      try {
        await connection.rollback();
      } catch {
        // Preserve the original error.
      }
    }

    console.error("DELETE Inventory Transaction Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to delete inventory transaction.",
      },
      { status: 500 },
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}