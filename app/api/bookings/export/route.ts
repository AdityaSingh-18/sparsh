import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET() {
  try {
    const [rows]: any = await pool.query(`
      SELECT
        b.id,
        b.booking_id,
        b.booking_type,
        b.guest_name,
        b.email,
        b.phone_code,
        b.phone_number,
        b.address,
        b.total_amount,
        b.discount,
        b.grand_total,
        b.created_at,
        b.bill_number,
        b.cgst_amount,
        b.sgst_amount,
        b.total_tax_amount,

        p.payment_method,
        p.payment_status,
        p.transaction_id,

        rb.check_in_date,
        rb.check_out_date,
        rb.room_type,
        rb.room_no,
        rb.rooms_count,
        rb.is_checked_out,

        CASE
          WHEN b.booking_type != 'Room Booking' THEN 'N/A'
          WHEN LOWER(COALESCE(p.payment_status, '')) != 'paid' THEN 'N/A'
          WHEN COALESCE(rb.is_checked_out, 0) = 1 THEN 'Checked Out'
          ELSE 'Not Checked Out'
        END AS checkout_status,

        eb.start_date,
        eb.end_date,
        eb.expected_guests,
        eb.venue_hall,

        db.reservation_date,
        db.reservation_time,
        db.guests_count AS dining_guests_count,
        db.occasion AS dining_occasion,

        pb.booking_date,
        pb.pool_slot,
        pb.guests_count AS pool_guests_count

      FROM bookings b

      LEFT JOIN payments p
        ON b.id = p.booking_id

      LEFT JOIN room_bookings rb
        ON b.id = rb.booking_id

      LEFT JOIN event_bookings eb
        ON b.id = eb.booking_id

      LEFT JOIN dining_bookings db
        ON b.id = db.booking_id

      LEFT JOIN pool_bookings pb
        ON b.id = pb.booking_id

      ORDER BY b.created_at DESC
    `);

    return NextResponse.json({
      success: true,
      data: rows,
    });
  } catch (error: any) {
    console.error("Export Bookings Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch bookings for export",
      },
      { status: 500 },
    );
  }
}