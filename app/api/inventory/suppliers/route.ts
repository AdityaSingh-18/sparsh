import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

import {
  requirePermissionApi,
} from "@/lib/auth/requirePermission";

export const dynamic = "force-dynamic";

export async function GET() {
  const authorization =
    await requirePermissionApi(
      "inventory",
      "view",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }
  
  try {
    const [rows]: any = await pool.query(`
      SELECT
        id,
        supplier_code,
        name,
        contact_person,
        phone,
        email
      FROM suppliers
      WHERE is_active = 1
      ORDER BY name ASC
    `);

    return NextResponse.json({
      success: true,
      data: rows.map((row: any) => ({
        id: Number(row.id),
        supplierCode: row.supplier_code,
        name: row.name,
        contactPerson: row.contact_person,
        phone: row.phone,
        email: row.email,
      })),
    });
  } catch (error: any) {
    console.error("GET Suppliers Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to fetch suppliers.",
      },
      { status: 500 },
    );
  }
}