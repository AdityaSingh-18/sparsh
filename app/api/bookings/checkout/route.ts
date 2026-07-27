import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { bookingDbId } = await req.json();

    if (!bookingDbId) {
      return NextResponse.json(
        { success: false, error: "Booking DB ID is missing" },
        { status: 400 },
      );
    }

    // 1. Is booking se jude saare room_ids nikal lo (ताकि single ya multiple saare rooms mil sakein)
    const [rooms]: any = await pool.query(
      "SELECT room_id FROM room_bookings WHERE booking_id = ?",
      [bookingDbId],
    );

    // 2. room_bookings table mein is booking ke saare records checked out (1) mark karo
    await pool.query(
      "UPDATE room_bookings SET is_checked_out = 1 WHERE booking_id = ?",
      [bookingDbId],
    );

    // 3. Un saare rooms ka cleaning status 'Pending' (ganda) kar do
    if (rooms.length > 0) {
      const roomIds = rooms.map((r: any) => r.room_id);

      // SQL IN (?) query array pass karne ke liye
      await pool.query(
        "UPDATE rooms SET cleaning_status = 'Pending' WHERE id IN (?)",
        [roomIds],
      );
    }

    return NextResponse.json({
      success: true,
      message: "Checked out successfully!",
    });
  } catch (error: any) {
    console.error("Checkout API Error:", error.message);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }
}