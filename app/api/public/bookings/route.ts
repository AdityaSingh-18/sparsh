import { NextResponse } from "next/server";

import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const toNullableString = (value: unknown) => {
  const normalized = String(value ?? "").trim();
  return normalized || null;
};

const normalizeRoomIds = (value: unknown): number[] => {
  if (!Array.isArray(value)) return [];

  return Array.from(
    new Set(
      value
        .map((item) => Number(item))
        .filter((item) => Number.isInteger(item) && item > 0),
    ),
  );
};

const getIndiaDateValue = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
};

const isValidDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

const addOneDay = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(Date.UTC(year, month - 1, day + 1));

  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0"),
  ].join("-");
};

const getStayNights = (checkInDate: string, checkOutDate: string) => {
  const [inYear, inMonth, inDay] = checkInDate.split("-").map(Number);

  const [outYear, outMonth, outDay] = checkOutDate.split("-").map(Number);

  const checkIn = Date.UTC(inYear, inMonth - 1, inDay);

  const checkOut = Date.UTC(outYear, outMonth - 1, outDay);

  const difference = (checkOut - checkIn) / (1000 * 60 * 60 * 24);

  return difference > 0 ? difference : 1;
};

const createReference = (prefix: "BK" | "BILL") => {
  const now = new Date();
  const year = String(now.getFullYear()).slice(-2);

  const month = String(now.getMonth() + 1).padStart(2, "0");

  const randomPart = Math.floor(100000 + Math.random() * 900000);

  return `${prefix}-${year}${month}-${randomPart}`;
};

export async function POST(request: Request) {
  let connection: any;

  try {
    const data = await request.json();

    const guestName = String(data.guestName || "").trim();

    const email = String(data.email || "").trim();

    const phoneCode = String(data.phoneCode || "+91").trim() || "+91";

    const phoneNumber = String(data.phoneNumber || "")
      .replace(/\D/g, "")
      .trim();

    const checkInDate = String(data.checkInDate || "")
      .trim()
      .slice(0, 10);

    const checkOutDate = String(data.checkOutDate || "")
      .trim()
      .slice(0, 10);

    const roomIds = normalizeRoomIds(data.roomIds);

    const adultsCount = Math.max(Number(data.adultsCount) || 1, 1);

    const childrenCount = Math.max(Number(data.childrenCount) || 0, 0);

    if (!guestName || !email || !phoneNumber || !checkInDate || !checkOutDate) {
      return NextResponse.json(
        {
          success: false,
          error: "Guest name, email, phone and booking dates are required.",
        },
        { status: 400 },
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        {
          success: false,
          error: "Please enter a valid email address.",
        },
        { status: 400 },
      );
    }

    if (!/^\d{10}$/.test(phoneNumber)) {
      return NextResponse.json(
        {
          success: false,
          error: "Please enter a valid 10-digit phone number.",
        },
        { status: 400 },
      );
    }

    if (!isValidDate(checkInDate) || !isValidDate(checkOutDate)) {
      return NextResponse.json(
        {
          success: false,
          error: "Please provide valid booking dates.",
        },
        { status: 400 },
      );
    }

    if (checkInDate < getIndiaDateValue()) {
      return NextResponse.json(
        {
          success: false,
          error: "Arrival date cannot be in the past.",
        },
        { status: 400 },
      );
    }

    if (checkOutDate < checkInDate) {
      return NextResponse.json(
        {
          success: false,
          error: "Check-out date cannot be before check-in date.",
        },
        { status: 400 },
      );
    }

    if (roomIds.length !== 1) {
      return NextResponse.json(
        {
          success: false,
          error: "Please select exactly one room.",
        },
        { status: 400 },
      );
    }

    connection = await pool.getConnection();

    await connection.beginTransaction();

    const [roomRows]: any = await connection.query(
      `
          SELECT
            id,
            room_no,
            room_name,
            room_type,
            price,
            status,
            max_adults,
            max_children
          FROM rooms
          WHERE id IN (?)
          FOR UPDATE
        `,
      [roomIds],
    );

    if (roomRows.length !== roomIds.length) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: "The selected room no longer exists.",
        },
        { status: 404 },
      );
    }

    const inactiveRoom = roomRows.find(
      (room: any) =>
        String(room.status || "Active")
          .trim()
          .toLowerCase() !== "active",
    );

    if (inactiveRoom) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: "This room is currently unavailable.",
        },
        { status: 409 },
      );
    }

    const maximumAdults = roomRows.reduce(
      (total: number, room: any) =>
        total + Math.max(Number(room.max_adults ?? 2), 0),
      0,
    );

    const maximumChildren = roomRows.reduce(
      (total: number, room: any) =>
        total + Math.max(Number(room.max_children ?? 0), 0),
      0,
    );

    if (adultsCount > maximumAdults) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: `The selected room allows a maximum of ${maximumAdults} adults.`,
        },
        { status: 400 },
      );
    }

    if (childrenCount > maximumChildren) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: `The selected room allows a maximum of ${maximumChildren} children.`,
        },
        { status: 400 },
      );
    }

    const effectiveCheckOut =
      checkOutDate === checkInDate ? addOneDay(checkOutDate) : checkOutDate;

    const [conflicts]: any = await connection.query(
      `
          SELECT DISTINCT
            rb.room_no
          FROM room_bookings rb
          INNER JOIN bookings b
            ON b.id = rb.booking_id
          INNER JOIN payments p
            ON p.booking_id = b.id
          WHERE rb.room_id IN (?)
            AND LOWER(
              TRIM(
                COALESCE(
                  p.payment_status,
                  ''
                )
              )
            ) = 'paid'
            AND LOWER(
              TRIM(
                COALESCE(
                  b.booking_status,
                  ''
                )
              )
            ) IN (
              'booked',
              'checked in'
            )
            AND COALESCE(
              rb.is_checked_out,
              0
            ) = 0
            AND rb.check_in_date < ?
            AND (
              CASE
                WHEN rb.check_out_date <= rb.check_in_date
                THEN DATE_ADD(
                  rb.check_in_date,
                  INTERVAL 1 DAY
                )
                ELSE rb.check_out_date
              END
            ) > ?
        `,
      [roomIds, effectiveCheckOut, checkInDate],
    );

    if (conflicts.length > 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: "This room has already been booked for the selected dates.",
        },
        { status: 409 },
      );
    }

    const nights = getStayNights(checkInDate, checkOutDate);

    const baseAmount =
      roomRows.reduce(
        (total: number, room: any) =>
          total + Math.max(Number(room.price || 0), 0),
        0,
      ) * nights;

    const taxPercentage = baseAmount <= 0 ? 0 : baseAmount > 5500 ? 12 : 5;

    const totalTaxAmount = (baseAmount * taxPercentage) / 100;

    const cgstAmount = totalTaxAmount / 2;

    const sgstAmount = totalTaxAmount / 2;

    const grandTotal = baseAmount + totalTaxAmount;

    const bookingId = createReference("BK");

    const billNumber = createReference("BILL");

    const [bookingResult]: any = await connection.query(
      `
          INSERT INTO bookings (
            booking_id,
            bill_number,
            guest_name,
            email,
            phone_code,
            phone_number,
            address,
            id_proof_type,
            id_proof_number,
            id_proof_file,
            booking_type,
            booking_status,
            check_in_date,
            check_out_date,
            need_room,
            special_requests,
            discount,
            tax_percentage,
            cgst_amount,
            sgst_amount,
            total_tax_amount,
            total_amount,
            grand_total
          )
          VALUES (
            ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
            ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
          )
        `,
      [
        bookingId,
        billNumber,
        guestName,
        email,
        phoneCode,
        phoneNumber,
        null,
        null,
        null,
        null,
        "Room Booking",
        null,
        checkInDate,
        checkOutDate,
        1,
        null,
        0,
        taxPercentage,
        cgstAmount,
        sgstAmount,
        totalTaxAmount,
        baseAmount,
        grandTotal,
      ],
    );

    const masterId = Number(bookingResult.insertId);

    await connection.query(
      `
        INSERT INTO payments (
          booking_id,
          payment_method,
          payment_status,
          transaction_id,
          paid_at
        )
        VALUES (?, ?, ?, ?, ?)
      `,
      [masterId, "Manual (WhatsApp)", "Pending", null, null],
    );

    const selectedRoom = roomRows[0];

    await connection.query(
      `
        INSERT INTO room_bookings (
          booking_id,
          room_id,
          room_no,
          room_name,
          check_in_date,
          check_out_date,
          room_type,
          rooms_count,
          adults_count,
          children_count,
          meal_plan,
          is_checked_out
        )
        VALUES (
          ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
        )
      `,
      [
        masterId,
        Number(selectedRoom.id),
        selectedRoom.room_no,
        selectedRoom.room_name,
        checkInDate,
        checkOutDate,
        selectedRoom.room_type,
        1,
        adultsCount,
        childrenCount,
        null,
        0,
      ],
    );

    await connection.commit();

    return NextResponse.json(
      {
        success: true,
        message: "Booking request created successfully.",
        bookingId,
        billNumber,
        financials: {
          nights,
          baseAmount,
          discount: 0,
          taxPercentage,
          cgstAmount,
          sgstAmount,
          totalTaxAmount,
          grandTotal,
        },
      },
      { status: 201 },
    );
  } catch (error: any) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Public Booking Rollback Error:", rollbackError);
      }
    }

    console.error("Public Booking POST Error:", error);

    const duplicate = error?.code === "ER_DUP_ENTRY";

    return NextResponse.json(
      {
        success: false,
        error: duplicate
          ? "Could not create booking reference. Please try again."
          : "Failed to create booking request.",
      },
      {
        status: duplicate ? 409 : 500,
      },
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}