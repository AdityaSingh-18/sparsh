import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const month = searchParams.get("month"); // format: 'YYYY-MM'

    if (!id || !month) {
      return NextResponse.json(
        { status: "Error", message: "ID and Month required" },
        { status: 400 },
      );
    }

    const connection = await pool.getConnection();
    try {
      // 1. Employee Detail laao
      const [empRows]: any = await connection.query(
        "SELECT * FROM employees WHERE id = ?",
        [id],
      );

      // 2. Us mahine ki Attendance history laao (LIKE '2026-06-%')
      const [attRows]: any = await connection.query(
        "SELECT * FROM attendance WHERE employee_id = ? AND attendance_date LIKE ?",
        [id, `${month}-%`],
      );

      return NextResponse.json({
        status: "Success",
        employee: empRows[0] || null,
        history: attRows,
      });
    } finally {
      connection.release();
    }
  } catch (error: any) {
    return NextResponse.json(
      { status: "Error", message: error.message },
      { status: 500 },
    );
  }
}