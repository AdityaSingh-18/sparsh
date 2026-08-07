import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

import {
  requirePermissionApi,
} from "@/lib/auth/requirePermission";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const PAGE_SIZE = 20;

const SORT_COLUMNS = {
  latestBooking: "b.created_at",
  latestCheckIn: "b.check_in_date",
  latestCheckOut: "b.check_out_date",
} as const;

type SortBy = keyof typeof SORT_COLUMNS;

const isValidDateValue = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);

type BookingType = "Room Booking" | "Wedding & Event Booking";

const BOOKING_STATUSES = ["Booked", "Checked In", "Checked Out"] as const;

type BookingStatus = (typeof BOOKING_STATUSES)[number];

const isBookingStatus = (value: unknown): value is BookingStatus =>
  BOOKING_STATUSES.includes(String(value) as BookingStatus);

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

// Disabled booking types preserved for future use.
// | "Dining Reservation"
// | "Pool Booking";

const isSupportedBookingType = (value: string): value is BookingType =>
  value === "Room Booking" || value === "Wedding & Event Booking";

const toNumber = (value: string | null, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};

const toNullableString = (value: string | null) => {
  const result = String(value ?? "").trim();
  return result || null;
};

const normalizeRoomIds = (value: any): number[] => {
  if (!Array.isArray(value)) return [];

  return Array.from(
    new Set(
      value
        .map((item) => Number(item))
        .filter((item) => Number.isInteger(item) && item > 0),
    ),
  );
};

const getStayNights = (checkInDate: string, checkOutDate: string) => {
  const checkIn = new Date(`${checkInDate}T00:00:00`).getTime();
  const checkOut = new Date(`${checkOutDate}T00:00:00`).getTime();
  const difference = (checkOut - checkIn) / (1000 * 60 * 60 * 24);

  return difference > 0 ? difference : 1;
};

const createReference = (prefix: "BK" | "BILL") => {
  const now = new Date();

  const datePart = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");

  const uniquePart = `${Date.now().toString().slice(-6)}${Math.floor(
    100 + Math.random() * 900,
  )}`;

  return `${prefix}-${datePart}-${uniquePart}`;
};

const loadSelectedRooms = async (connection: any, roomIds: number[]) => {
  if (roomIds.length === 0) return [];

  const [rows]: any = await connection.query(
    `
      SELECT *
      FROM rooms
      WHERE id IN (?)
      FOR UPDATE
    `,
    [roomIds],
  );

  if (rows.length !== roomIds.length) {
    throw new Error("One or more selected rooms no longer exist.");
  }

  return rows;
};

const validateRoomCapacity = (
  rooms: any[],
  adultsCount: string | null,
  childrenCount: string | null,
) => {
  if (rooms.length === 0) return;

  const adults = Math.max(toNumber(adultsCount, 1), 1);

  const children = Math.max(toNumber(childrenCount, 0), 0);

  const maximumAdults = rooms.reduce(
    (total, room) => total + Math.max(toNumber(room.max_adults, 2), 0),
    0,
  );

  const maximumChildren = rooms.reduce(
    (total, room) => total + Math.max(toNumber(room.max_children, 0), 0),
    0,
  );

  if (adults > maximumAdults) {
    throw new Error(
      `The selected rooms allow a maximum of ${maximumAdults} adults.`,
    );
  }

  if (children > maximumChildren) {
    throw new Error(
      `The selected rooms allow a maximum of ${maximumChildren} children.`,
    );
  }
};

const calculateServerFinancials = (
  data: any,
  selectedRooms: any[],
  checkOutDate: string,
) => {
  const manualAmount = Math.max(toNumber(data.manualTotalAmount), 0);

  const usesRooms =
    data.bookingType === "Room Booking" || Boolean(data.needRoom);

  const roomAmount = usesRooms
    ? selectedRooms.reduce(
        (total, room) =>
          total + Math.max(toNumber(room.price || room.base_price), 0),
        0,
      ) * getStayNights(data.checkInDate, checkOutDate)
    : 0;

  const baseAmount = manualAmount > 0 ? manualAmount : roomAmount;
  const discount = Math.max(toNumber(data.discount), 0);
  const taxableAmount = Math.max(baseAmount - discount, 0);
  const taxPercentage = taxableAmount <= 0 ? 0 : taxableAmount > 5500 ? 12 : 5;
  const totalTaxAmount = (taxableAmount * taxPercentage) / 100;

  return {
    baseAmount,
    discount,
    taxPercentage,
    cgstAmount: totalTaxAmount / 2,
    sgstAmount: totalTaxAmount / 2,
    totalTaxAmount,
    grandTotal: taxableAmount + totalTaxAmount,
  };
};

const requiresEndDate = (bookingType: string, needRoom: boolean) =>
  bookingType === "Room Booking" ||
  bookingType === "Wedding & Event Booking" ||
  needRoom;

const validateBookingPayload = (data: any) => {
  const bookingType = String(data.bookingType || "").trim();
  const needRoom = Boolean(data.needRoom);
  const roomIds = normalizeRoomIds(data.roomIds);

  if (!isSupportedBookingType(bookingType)) {
    return "Only room and wedding/event bookings are supported.";
  }

  // Dining validation is disabled for now.
  // if (
  //   bookingType === "Dining Reservation" &&
  //   (
  //     !String(data.reservationTime || "").trim() ||
  //     !toNumber(data.totalGuests)
  //   )
  // ) {
  //   return "Dining reservation time and guest count are required.";
  // }

  // Pool validation is disabled for now.
  // if (
  //   bookingType === "Pool Booking" &&
  //   (
  //     !String(data.poolSlot || "").trim() ||
  //     !toNumber(data.totalGuests)
  //   )
  // ) {
  //   return "Pool slot and guest count are required.";
  // }

  if (
    !String(data.guestName || "").trim() ||
    !String(data.email || "").trim() ||
    !String(data.phoneNumber || "").trim() ||
    !bookingType ||
    !String(data.checkInDate || "").trim()
  ) {
    return "Guest name, email, phone, booking type and booking date are required.";
  }

  if (
    requiresEndDate(bookingType, needRoom) &&
    !String(data.checkOutDate || "").trim()
  ) {
    return "Checkout or event end date is required.";
  }

  if ((bookingType === "Room Booking" || needRoom) && roomIds.length === 0) {
    return "Please select at least one room.";
  }

  if (
    bookingType === "Wedding & Event Booking" &&
    (!toNumber(data.totalGuests) || !String(data.occasion || "").trim())
  ) {
    return "Expected guests and event venue are required.";
  }

  const checkIn = new Date(`${String(data.checkInDate).slice(0, 10)}T00:00:00`);

  const checkOutValue =
    String(data.checkOutDate || "").trim() ||
    String(data.checkInDate || "").trim();

  const checkOut = new Date(`${checkOutValue.slice(0, 10)}T00:00:00`);

  if (Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime())) {
    return "Please provide valid booking dates.";
  }

  if (requiresEndDate(bookingType, needRoom) && checkOut < checkIn) {
    return "Checkout or event end date cannot be before the start date.";
  }

  return null;
};

/* const lockSelectedRooms = async (connection: any, roomIds: number[]) => {
  if (roomIds.length === 0) return;

  await connection.query(
    `
      SELECT id
      FROM rooms
      WHERE id IN (?)
      FOR UPDATE
    `,
    [roomIds],
  );
}; */

const addOneDayToDate = (value: string) => {
  const [year, month, day] = value
    .slice(0, 10)
    .split("-")
    .map(Number);

  const date = new Date(
    Date.UTC(
      year,
      month - 1,
      day + 1,
    ),
  );

  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0"),
  ].join("-");
};

const checkRoomConflicts = async (
  connection: any,
  roomIds: number[],
  checkInDate: string,
  checkOutDate: string,
  excludedBookingId?: number,
) => {
  if (roomIds.length === 0) {
    return [];
  }

  const normalizedCheckIn =
    String(checkInDate).slice(0, 10);

  const normalizedCheckOut =
    String(checkOutDate).slice(0, 10);

  /*
   * Same-day booking:
   *
   * 07 Aug -> 07 Aug
   *
   * For conflict checking only,
   * treat it as:
   *
   * 07 Aug -> 08 Aug
   *
   * Actual database dates remain 07 -> 07.
   */
  const effectiveCheckOut =
    normalizedCheckOut === normalizedCheckIn
      ? addOneDayToDate(normalizedCheckOut)
      : normalizedCheckOut;

  const exclusionSql = excludedBookingId
    ? "AND rb.booking_id != ?"
    : "";

  const params: Array<
    number | number[] | string
  > = [roomIds];

  if (excludedBookingId) {
    params.push(excludedBookingId);
  }

  params.push(
    effectiveCheckOut,
    normalizedCheckIn,
  );

  const [rows]: any =
    await connection.query(
      `
        SELECT DISTINCT
          rb.room_no

        FROM room_bookings rb

        INNER JOIN bookings b
          ON b.id = rb.booking_id

        INNER JOIN payments p
          ON p.booking_id = rb.booking_id

        WHERE rb.room_id IN (?)

          ${exclusionSql}

          /*
           * Only paid bookings reserve a room.
           */
          AND LOWER(
            TRIM(
              COALESCE(
                p.payment_status,
                ''
              )
            )
          ) = 'paid'

          /*
           * Only confirmed/active bookings
           * reserve a room.
           *
           * NULL / "-" / pending does not.
           */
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

          /*
           * If the booking was manually
           * checked out early, it no longer
           * blocks the room.
           */
          AND COALESCE(
            rb.is_checked_out,
            0
          ) = 0

          /*
           * Requested booking:
           *
           * normal:
           * 07 -> 10 = [07, 10)
           *
           * same day:
           * 07 -> 07 = [07, 08)
           */
          AND rb.check_in_date < ?

          /*
           * Existing same-day bookings
           * must also be treated as one day.
           *
           * Existing:
           * 07 -> 07
           *
           * becomes:
           * [07, 08)
           */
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
      params,
    );

  return rows;
};

const checkEventConflict = async (
  connection: any,
  venue: string,
  checkInDate: string,
  checkOutDate: string,
  excludedBookingId?: number,
) => {
  const exclusionSql = excludedBookingId ? "AND booking_id != ?" : "";

  const params: Array<string | number> = [venue];

  if (excludedBookingId) {
    params.push(excludedBookingId);
  }

  params.push(checkOutDate, checkInDate);

  const [rows]: any = await connection.query(
    `
      SELECT id
      FROM event_bookings
      WHERE venue_hall = ?
        ${exclusionSql}
        AND start_date < ?
        AND end_date > ?
      LIMIT 1
    `,
    params,
  );

  return rows.length > 0;
};

// Dining conflict helper is disabled for now.
// const checkDiningConflict = async (
//   connection: any,
//   reservationDate: string,
//   reservationTime: string,
//   excludedBookingId?: number,
// ) => {
//   const exclusionSql = excludedBookingId
//     ? "AND booking_id != ?"
//     : "";
//
//   const params: Array<string | number> = [
//     reservationDate,
//     reservationTime,
//   ];
//
//   if (excludedBookingId) {
//     params.push(excludedBookingId);
//   }
//
//   const [rows]: any = await connection.query(
//     `
//       SELECT id
//       FROM dining_bookings
//       WHERE reservation_date = ?
//         AND reservation_time = ?
//         ${exclusionSql}
//       LIMIT 1
//     `,
//     params,
//   );
//
//   return rows.length > 0;
// };

const insertRoomBookings = async (
  connection: any,
  data: any,
  masterId: number,
  roomIds: number[],
  checkedOut = 0,
) => {
  for (const roomId of roomIds) {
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
        SELECT
          ?, ?, room_no, room_name, ?, ?, ?, ?, ?, ?, ?, ?
        FROM rooms
        WHERE id = ?
      `,
      [
        masterId,
        roomId,
        data.checkInDate,
        data.checkOutDate,
        toNullableString(data.roomType),
        Math.max(toNumber(data.roomsCount, roomIds.length), 1),
        Math.max(toNumber(data.adultsCount, 1), 0),
        Math.max(toNumber(data.childrenCount, 0), 0),
        toNullableString(data.mealPlan),
        checkedOut,
        roomId,
      ],
    );
  }
};

const insertSubtypeRecords = async (
  connection: any,
  data: any,
  masterId: number,
  checkedOut = 0,
) => {
  const roomIds = normalizeRoomIds(data.roomIds);

  if (data.bookingType === "Room Booking") {
    await insertRoomBookings(connection, data, masterId, roomIds, checkedOut);
    return;
  }

  if (data.bookingType === "Wedding & Event Booking") {
    await connection.query(
      `
        INSERT INTO event_bookings (
          booking_id,
          event_name,
          start_date,
          end_date,
          expected_guests,
          venue_hall,
          food_package,
          decoration_package,
          need_room,
          rooms_required
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        masterId,
        toNullableString(data.eventName),
        data.checkInDate,
        data.checkOutDate,
        toNumber(data.totalGuests),
        toNullableString(data.occasion),
        toNullableString(data.foodPackage),
        toNullableString(data.decorationPackage),
        Boolean(data.needRoom) ? 1 : 0,
        toNumber(data.roomsRequired),
      ],
    );

    if (data.needRoom) {
      await insertRoomBookings(connection, data, masterId, roomIds, checkedOut);
    }

    return;
  }

  // Dining subtype insert is disabled for now.
  // if (data.bookingType === "Dining Reservation") {
  //   await connection.query(
  //     `
  //       INSERT INTO dining_bookings (
  //         booking_id,
  //         reservation_date,
  //         reservation_time,
  //         table_count,
  //         guests_count,
  //         occasion
  //       )
  //       VALUES (?, ?, ?, ?, ?, ?)
  //     `,
  //     [
  //       masterId,
  //       data.checkInDate,
  //       data.reservationTime,
  //       Math.max(toNumber(data.tableSize, 1), 1),
  //       toNumber(data.totalGuests),
  //       toNullableString(data.occasion),
  //     ],
  //   );
  //
  //   if (data.needRoom) {
  //     await insertRoomBookings(
  //       connection,
  //       data,
  //       masterId,
  //       roomIds,
  //       checkedOut,
  //     );
  //   }
  //
  //   return;
  // }

  // Pool subtype insert is disabled for now.
  // if (data.bookingType === "Pool Booking") {
  //   await connection.query(
  //     `
  //       INSERT INTO pool_bookings (
  //         booking_id,
  //         booking_date,
  //         pool_slot,
  //         guests_count
  //       )
  //       VALUES (?, ?, ?, ?)
  //     `,
  //     [
  //       masterId,
  //       data.checkInDate,
  //       data.poolSlot,
  //       toNumber(data.totalGuests),
  //     ],
  //   );
  //
  //   if (data.needRoom) {
  //     await insertRoomBookings(
  //       connection,
  //       data,
  //       masterId,
  //       roomIds,
  //       checkedOut,
  //     );
  //   }
  // }
};

export async function GET(req: Request) {
  const authorization =
    await requirePermissionApi(
      "bookings",
      "view",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const { searchParams } = new URL(req.url);

    const requestedPage = Math.max(
      Number.parseInt(searchParams.get("page") || "1", 10) || 1,
      1,
    );

    const bookingType = searchParams.get("bookingType") || "All";

    const paymentStatus = searchParams.get("paymentStatus") || "All";

    const search = (searchParams.get("search") || "").trim();

    const requestedSortBy = (
      searchParams.get("sortBy") || "latestBooking"
    ).trim();

    const sortBy: SortBy =
      requestedSortBy in SORT_COLUMNS
        ? (requestedSortBy as SortBy)
        : "latestBooking";

    const fromDate = (searchParams.get("fromDate") || "").trim();
    const toDate = (searchParams.get("toDate") || "").trim();

    if (
      (fromDate && !isValidDateValue(fromDate)) ||
      (toDate && !isValidDateValue(toDate))
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid date range.",
        },
        { status: 400 },
      );
    }

    if (fromDate && toDate && toDate < fromDate) {
      return NextResponse.json(
        {
          success: false,
          error: "End date cannot be before start date.",
        },
        { status: 400 },
      );
    }

    const sortColumn = SORT_COLUMNS[sortBy];

    const conditions: string[] = [];
    const filterValues: Array<string | number> = [];

    if (bookingType !== "All") {
      conditions.push("b.booking_type = ?");
      filterValues.push(bookingType);
    }

    if (paymentStatus !== "All") {
      conditions.push(`
        LOWER(
          COALESCE(
            NULLIF(TRIM(p.payment_status), ''),
            'pending'
          )
        ) = LOWER(?)
      `);

      filterValues.push(paymentStatus);
    }

    if (fromDate) {
      conditions.push(`DATE(${sortColumn}) >= ?`);
      filterValues.push(fromDate);
    }

    if (toDate) {
      conditions.push(`DATE(${sortColumn}) <= ?`);
      filterValues.push(toDate);
    }

    if (search) {
      const searchValue = `%${search}%`;

      conditions.push(`
        (
          b.guest_name LIKE ?
          OR b.booking_id LIKE ?
          OR b.phone_number LIKE ?
          OR COALESCE(b.bill_number, '') LIKE ?
        )
      `);

      filterValues.push(searchValue, searchValue, searchValue, searchValue);
    }

    const whereSql =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    // Booking lifecycle status is updated manually by panel users.
    // Dates only control filters and when check-in becomes available.

    // Stats are calculated in SQL over the complete booking database.
    const [statsRows]: any = await pool.query(
      `
      SELECT
        COUNT(DISTINCT b.id) AS totalBookings,

        COUNT(
          DISTINCT CASE
            WHEN LOWER(COALESCE(p.payment_status, '')) = 'paid'
            THEN b.id
          END
        ) AS paid,

        COUNT(
          DISTINCT CASE
            WHEN LOWER(
              COALESCE(p.payment_status, 'pending')
            ) = 'pending'
            THEN b.id
          END
        ) AS pending,

        COUNT(
          DISTINCT CASE
            WHEN LOWER(COALESCE(p.payment_status, ''))
              IN ('cancelled', 'refunded')
            THEN b.id
          END
        ) AS cancelled,

        COALESCE(
          SUM(
            CASE
              WHEN LOWER(
                COALESCE(p.payment_status, '')
              ) = 'paid'
              THEN
                CASE
                  WHEN COALESCE(b.grand_total, 0) > 0
                  THEN b.grand_total
                  ELSE COALESCE(b.total_amount, 0)
                END
              ELSE 0
            END
          ),
          0
        ) AS totalRevenue

      FROM bookings b
      LEFT JOIN payments p
        ON b.id = p.booking_id
      
        ${whereSql}
      `,
      filterValues,
    );

    const [countRows]: any = await pool.query(
      `
        SELECT COUNT(DISTINCT b.id) AS totalItems
        FROM bookings b
        LEFT JOIN payments p
          ON p.booking_id = b.id
        ${whereSql}
      `,
      filterValues,
    );

    const totalItems = Number(countRows[0]?.totalItems || 0);
    const totalPages = Math.ceil(totalItems / PAGE_SIZE);
    const currentPage =
      totalPages > 0 ? Math.min(requestedPage, totalPages) : 1;

    const offset = (currentPage - 1) * PAGE_SIZE;

    // Select only the IDs for the requested page first. Joined room rows
    // are loaded only for these twenty bookings.
    const [bookingIdRows]: any = await pool.query(
      `
        SELECT DISTINCT b.id
        FROM bookings b
        LEFT JOIN payments p
          ON p.booking_id = b.id
        ${whereSql}
        ORDER BY ${sortColumn} DESC, b.id DESC
        LIMIT ? OFFSET ?
      `,
      [...filterValues, PAGE_SIZE, offset],
    );

    const bookingIds = bookingIdRows.map((row: any) => Number(row.id));
    let rows: any[] = [];

    if (bookingIds.length > 0) {
      const placeholders = bookingIds.map(() => "?").join(",");

      const [bookingRows]: any = await pool.query(
        `
          SELECT
            b.id,
            b.booking_id,
            b.booking_type,
            b.booking_status,
            b.guest_name,
            b.email,
            b.phone_code,
            b.phone_number,
            b.address,
            b.id_proof_type,
            b.id_proof_number,
            b.id_proof_file,
            b.need_room,
            b.total_amount,
            b.discount,
            b.grand_total,
            b.special_requests,
            b.created_at,
            b.bill_number,
            b.tax_percentage,
            b.cgst_amount,
            b.sgst_amount,
            b.total_tax_amount,

            p.payment_method,
            p.payment_status,
            p.transaction_id,
            p.paid_at,

            rb.check_in_date,
            rb.check_out_date,
            rb.room_type,
            rb.room_no,
            rb.rooms_count,
            rb.adults_count,
            rb.children_count,
            rb.meal_plan,
            rb.is_checked_out,

            CASE
              WHEN LOWER(
                COALESCE(p.payment_status, '')
              ) != 'paid'
              THEN 'N/A'
              WHEN b.booking_status IS NULL
              THEN 'N/A'
              ELSE b.booking_status
            END AS checkout_status,

            eb.event_name,
            eb.start_date,
            eb.end_date,
            eb.expected_guests,
            eb.venue_hall,
            eb.food_package,
            eb.decoration_package,
            eb.need_room,
            eb.rooms_required,

            db.reservation_date,
            db.reservation_time,
            db.table_count,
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

          WHERE b.id IN (${placeholders})

          ORDER BY ${sortColumn} DESC, b.id DESC, rb.id ASC
        `,
        bookingIds,
      );

      rows = bookingRows;
    }

    const stats = statsRows[0] || {};

    return NextResponse.json(
      {
        success: true,
        data: rows,

        stats: {
          totalBookings: Number(stats.totalBookings || 0),
          paid: Number(stats.paid || 0),
          pending: Number(stats.pending || 0),
          cancelled: Number(stats.cancelled || 0),
          totalRevenue: Number(stats.totalRevenue || 0),
        },

        pagination: {
          currentPage,
          pageSize: PAGE_SIZE,
          totalItems,
          totalPages,
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error: any) {
    console.error("GET Bookings Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to fetch bookings.",
      },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  const authorization =
    await requirePermissionApi(
      "bookings",
      "add",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  let connection: any;

  try {
    const data = await req.json();
    const validationError = validateBookingPayload(data);

    if (validationError) {
      return NextResponse.json(
        {
          success: false,
          error: validationError,
        },
        { status: 400 },
      );
    }

    const bookingType = String(data.bookingType).trim();
    const needRoom = Boolean(data.needRoom);
    const roomIds = normalizeRoomIds(data.roomIds);

    const checkOutDate =
      String(data.checkOutDate || "").trim() || String(data.checkInDate).trim();

    const normalizedData = {
      ...data,
      bookingType,
      needRoom,
      roomIds,
      checkOutDate,
    };

    const paymentStatus =
      String(data.paymentStatus || "Pending").trim() || "Pending";

    const isPaidBooking = paymentStatus.toLowerCase() === "paid";

    connection = await pool.getConnection();

    // Dining conflict check is disabled for now.
    // if (bookingType === "Dining Reservation") {
    //   const diningConflict = await checkDiningConflict(
    //     connection,
    //     data.checkInDate,
    //     data.reservationTime,
    //   );
    //
    //   if (diningConflict) {
    //     throw new Error(
    //       "A dining reservation already exists for this date and time.",
    //     );
    //   }
    // }

    await connection.beginTransaction();

    const selectedRoomRows = await loadSelectedRooms(connection, roomIds);

    if (bookingType === "Room Booking" || needRoom) {
      validateRoomCapacity(
        selectedRoomRows,
        data.adultsCount,
        data.childrenCount,
      );

      if (isPaidBooking) {
        const conflicts = await checkRoomConflicts(
          connection,
          roomIds,
          data.checkInDate,
          checkOutDate,
        );

        if (conflicts.length > 0) {
          throw new Error(
            `Room ${conflicts
              .map((row: any) => row.room_no)
              .join(
                ", ",
              )} was booked by another paid booking. Please select another room before completing payment.`,
          );
        }
      }
    }

    if (bookingType === "Wedding & Event Booking" && data.occasion) {
      const venueConflict = await checkEventConflict(
        connection,
        data.occasion,
        data.checkInDate,
        checkOutDate,
      );

      if (venueConflict) {
        throw new Error(
          `The selected venue (${data.occasion}) is already booked for these dates.`,
        );
      }
    }

    const financials = calculateServerFinancials(
      normalizedData,
      selectedRoomRows,
      checkOutDate,
    );

    const initialBookingStatus: BookingStatus | null =
      paymentStatus.toLowerCase() === "paid" ? "Booked" : null;

    const now = new Date();
    const year = String(now.getFullYear()).slice(-2);
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const datePart = `${year}${month}`;

    const bookingId = `BK-${datePart}-${Math.floor(1000 + Math.random() * 9000)}`;
    const billNumber = `BILL-${datePart}-${Math.floor(1000 + Math.random() * 9000)}`;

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
        String(data.guestName).trim(),
        String(data.email).trim(),
        toNullableString(data.phoneCode),
        String(data.phoneNumber).trim(),
        toNullableString(data.address),
        toNullableString(data.idProofType),
        toNullableString(data.idProofNumber),
        toNullableString(data.idProofFile),
        bookingType,
        initialBookingStatus,
        data.checkInDate,
        checkOutDate,
        needRoom ? 1 : 0,
        toNullableString(data.specialRequests),
        financials.discount,
        financials.taxPercentage,
        financials.cgstAmount,
        financials.sgstAmount,
        financials.totalTaxAmount,
        financials.baseAmount,
        financials.grandTotal,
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
        VALUES (
          ?, ?, ?, ?,
          CASE
            WHEN LOWER(?) = 'paid'
            THEN NOW()
            ELSE NULL
          END
        )
      `,
      [
        masterId,
        toNullableString(data.paymentMethod),
        paymentStatus,
        toNullableString(data.transactionId),
        paymentStatus,
      ],
    );

    await insertSubtypeRecords(connection, normalizedData, masterId);
    await connection.commit();

    return NextResponse.json(
      {
        success: true,
        message: "Booking created successfully.",
        bookingId: bookingId,
        billNumber: billNumber,
        financials,
      },
      { status: 201 },
    );
  } catch (error: any) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("POST Booking Rollback Error:", rollbackError);
      }
    }

    console.error("POST Booking Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Database error while creating booking.",
      },
      {
        status:
          String(error.message || "").includes("already") ||
          String(error.message || "").includes("booked by another paid booking")
            ? 409
            : 500,
      },
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

export async function PUT(req: Request) {
   const authorization =
    await requirePermissionApi(
      "bookings",
      "edit",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  let connection: any;

  try {
    const data = await req.json();
    const bookingId = Number(data.id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Booking ID is missing.",
        },
        { status: 400 },
      );
    }

    const validationError = validateBookingPayload(data);

    if (validationError) {
      return NextResponse.json(
        {
          success: false,
          error: validationError,
        },
        { status: 400 },
      );
    }

    const bookingType = String(data.bookingType).trim();
    const needRoom = Boolean(data.needRoom);
    const roomIds = normalizeRoomIds(data.roomIds);

    const checkOutDate =
      String(data.checkOutDate || "").trim() || String(data.checkInDate).trim();

    const normalizedData = {
      ...data,
      bookingType,
      needRoom,
      roomIds,
      checkOutDate,
    };

    connection = await pool.getConnection();

    // Dining conflict check is disabled for now.
    // if (bookingType === "Dining Reservation") {
    //   const diningConflict = await checkDiningConflict(
    //     connection,
    //     data.checkInDate,
    //     data.reservationTime,
    //     bookingId,
    //   );
    //
    //   if (diningConflict) {
    //     throw new Error(
    //       "Another dining reservation already exists for this date and time.",
    //     );
    //   }
    // }

    await connection.beginTransaction();

    const [bookingRows]: any = await connection.query(
      `
        SELECT
          id,
          booking_status
        FROM bookings
        WHERE id = ?
        LIMIT 1
        FOR UPDATE
      `,
      [bookingId],
    );

    if (bookingRows.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: "Booking not found.",
        },
        { status: 404 },
      );
    }

    const existingBookingStatus = isBookingStatus(
      bookingRows[0]?.booking_status,
    )
      ? bookingRows[0].booking_status
      : null;

    const paymentStatus =
      String(data.paymentStatus || "Pending").trim() || "Pending";

    const isPaidBooking = paymentStatus.toLowerCase() === "paid";

    const nextBookingStatus: BookingStatus | null =
      paymentStatus.toLowerCase() === "paid"
        ? existingBookingStatus || "Booked"
        : null;

    const checkedOutValue = nextBookingStatus === "Checked Out" ? 1 : 0;

    const selectedRoomRows = await loadSelectedRooms(connection, roomIds);

    if (bookingType === "Room Booking" || needRoom) {
      validateRoomCapacity(
        selectedRoomRows,
        data.adultsCount,
        data.childrenCount,
      );

      /*
       * Pending bookings do not reserve the room.
       *
       * When this request changes the payment to
       * Paid, loadSelectedRooms() has already locked
       * the selected room rows with FOR UPDATE.
       * Simultaneous payment attempts for the same
       * room are therefore processed one at a time.
       */
      if (isPaidBooking) {
        const conflicts = await checkRoomConflicts(
          connection,
          roomIds,
          data.checkInDate,
          checkOutDate,
          bookingId,
        );

        if (conflicts.length > 0) {
          throw new Error(
            `Room ${conflicts
              .map((row: any) => row.room_no)
              .join(
                ", ",
              )} was already booked by another paid booking. Payment was not completed; please select another room.`,
          );
        }
      }
    }

    if (bookingType === "Wedding & Event Booking" && data.occasion) {
      const venueConflict = await checkEventConflict(
        connection,
        data.occasion,
        data.checkInDate,
        checkOutDate,
        bookingId,
      );

      if (venueConflict) {
        throw new Error(
          `The selected venue (${data.occasion}) is already booked for these dates.`,
        );
      }
    }

    const financials = calculateServerFinancials(
      normalizedData,
      selectedRoomRows,
      checkOutDate,
    );

    await connection.query(
      `
        UPDATE bookings
        SET
          guest_name = ?,
          email = ?,
          phone_code = ?,
          phone_number = ?,
          address = ?,
          id_proof_type = ?,
          id_proof_number = ?,
          id_proof_file = COALESCE(?, id_proof_file),
          booking_type = ?,
          booking_status = ?,
          check_in_date = ?,
          check_out_date = ?,
          need_room = ?,
          special_requests = ?,
          discount = ?,
          tax_percentage = ?,
          cgst_amount = ?,
          sgst_amount = ?,
          total_tax_amount = ?,
          total_amount = ?,
          grand_total = ?
        WHERE id = ?
      `,
      [
        String(data.guestName).trim(),
        String(data.email).trim(),
        toNullableString(data.phoneCode),
        String(data.phoneNumber).trim(),
        toNullableString(data.address),
        toNullableString(data.idProofType),
        toNullableString(data.idProofNumber),
        toNullableString(data.idProofFile),
        bookingType,
        nextBookingStatus,
        data.checkInDate,
        checkOutDate,
        needRoom ? 1 : 0,
        toNullableString(data.specialRequests),
        financials.discount,
        financials.taxPercentage,
        financials.cgstAmount,
        financials.sgstAmount,
        financials.totalTaxAmount,
        financials.baseAmount,
        financials.grandTotal,
        bookingId,
      ],
    );

    const [paymentResult]: any = await connection.query(
      `
          UPDATE payments
          SET
            payment_method = ?,
            payment_status = ?,
            transaction_id = ?,
            paid_at = CASE
              WHEN LOWER(?) = 'paid'
              THEN COALESCE(paid_at, NOW())
              ELSE NULL
            END
          WHERE booking_id = ?
        `,
      [
        toNullableString(data.paymentMethod),
        paymentStatus,
        toNullableString(data.transactionId),
        paymentStatus,
        bookingId,
      ],
    );

    if (Number(paymentResult.affectedRows || 0) === 0) {
      await connection.query(
        `
          INSERT INTO payments (
            booking_id,
            payment_method,
            payment_status,
            transaction_id,
            paid_at
          )
          VALUES (
            ?, ?, ?, ?,
            CASE
              WHEN LOWER(?) = 'paid'
              THEN NOW()
              ELSE NULL
            END
          )
        `,
        [
          bookingId,
          toNullableString(data.paymentMethod),
          paymentStatus,
          toNullableString(data.transactionId),
          paymentStatus,
        ],
      );
    }

    // Recreate the subtype records so booking-type changes and removing all
    // rooms are handled consistently.
    await connection.query(
      `
        DELETE FROM room_bookings
        WHERE booking_id = ?
      `,
      [bookingId],
    );

    await connection.query(
      `
        DELETE FROM event_bookings
        WHERE booking_id = ?
      `,
      [bookingId],
    );

    // Legacy subtype cleanup is disabled for now.
    // await connection.query(
    //   `
    //     DELETE FROM dining_bookings
    //     WHERE booking_id = ?
    //   `,
    //   [bookingId],
    // );
    //
    // await connection.query(
    //   `
    //     DELETE FROM pool_bookings
    //     WHERE booking_id = ?
    //   `,
    //   [bookingId],
    // );

    await insertSubtypeRecords(
      connection,
      normalizedData,
      bookingId,
      checkedOutValue,
    );

    await connection.commit();

    return NextResponse.json({
      success: true,
      message: "Booking updated successfully.",
    });
  } catch (error: any) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("PUT Booking Rollback Error:", rollbackError);
      }
    }

    console.error("PUT Booking Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to update booking.",
      },
      {
        status:
          String(error.message || "").includes("already") ||
          String(error.message || "").includes("booked by another paid booking")
            ? 409
            : 500,
      },
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

export async function PATCH(req: Request) {
  const authorization =
    await requirePermissionApi(
      "bookings",
      "edit",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  let connection: any;

  try {
    const data = await req.json();
    const bookingId = Number(data.id);
    const nextStatus = String(data.status || "").trim();

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: "A valid booking ID is required.",
        },
        { status: 400 },
      );
    }

    if (!isBookingStatus(nextStatus)) {
      return NextResponse.json(
        {
          success: false,
          error: "A valid booking status is required.",
        },
        { status: 400 },
      );
    }

    connection = await pool.getConnection();

    await connection.beginTransaction();

    const [bookingRows]: any = await connection.query(
      `
          SELECT
            b.id,
            b.booking_type,
            b.need_room,
            DATE_FORMAT(
              b.check_in_date,
              '%Y-%m-%d'
            ) AS check_in_date_value,
            b.booking_status,
            LOWER(
              COALESCE(
                p.payment_status,
                'pending'
              )
            ) AS payment_status
          FROM bookings b
          LEFT JOIN payments p
            ON p.booking_id = b.id
          WHERE b.id = ?
          LIMIT 1
          FOR UPDATE
        `,
      [bookingId],
    );

    if (bookingRows.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: "Booking not found.",
        },
        { status: 404 },
      );
    }

    const booking = bookingRows[0];

    if (booking.payment_status !== "paid") {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: "Complete the payment before updating the booking status.",
        },
        { status: 400 },
      );
    }

    const isEventBooking =
      booking.booking_type === "Wedding & Event Booking";

    const usesRoom =
      booking.booking_type === "Room Booking" ||
      Boolean(Number(booking.need_room || 0));

    const supportsStatusLifecycle =
      usesRoom || isEventBooking;

    if (!supportsStatusLifecycle) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: "Status updates are not available for this booking type.",
        },
        { status: 400 },
      );
    }

    const currentStatus: BookingStatus = isBookingStatus(booking.booking_status)
      ? booking.booking_status
      : "Booked";

    if (currentStatus === nextStatus) {
      await connection.commit();

      return NextResponse.json({
        success: true,
        message: `Booking is already ${nextStatus}.`,
        status: nextStatus,
      });
    }

    const canCheckIn =
      currentStatus === "Booked" && nextStatus === "Checked In";

    const canReturnToBooked =
      currentStatus === "Checked In" && nextStatus === "Booked";

    const canCheckOut =
      currentStatus === "Checked In" && nextStatus === "Checked Out";

    const canReturnToCheckedIn =
      currentStatus === "Checked Out" && nextStatus === "Checked In";

    if (
      !canCheckIn &&
      !canReturnToBooked &&
      !canCheckOut &&
      !canReturnToCheckedIn
    ) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: `Cannot change booking status from ${currentStatus} to ${nextStatus}.`,
        },
        { status: 400 },
      );
    }

    if (canCheckIn) {
      const startDate = String(booking.check_in_date_value || "").trim();

      if (!isValidDateValue(startDate) || startDate > getIndiaDateValue()) {
        await connection.rollback();

        return NextResponse.json(
          {
            success: false,
            error: isEventBooking
              ? "The event cannot be started before its start date."
              : "This booking cannot be checked in before its check-in date.",
          },
          { status: 400 },
        );
      }
    }

    if (canReturnToCheckedIn && usesRoom) {
      const [assignedRoomRows]: any = await connection.query(
        `
            SELECT DISTINCT
              room_id,
              DATE_FORMAT(
                check_in_date,
                '%Y-%m-%d'
              ) AS check_in_date,
              DATE_FORMAT(
                check_out_date,
                '%Y-%m-%d'
              ) AS check_out_date
            FROM room_bookings
            WHERE booking_id = ?
            FOR UPDATE
          `,
        [bookingId],
      );

      const roomIds = Array.from(
        new Set(
          assignedRoomRows
            .map((row: any) => Number(row.room_id))
            .filter((roomId: number) => Number.isInteger(roomId) && roomId > 0),
        ),
      ) as number[];

      if (roomIds.length === 0 || assignedRoomRows.length === 0) {
        await connection.rollback();

        return NextResponse.json(
          {
            success: false,
            error: "The assigned rooms could not be found for this booking.",
          },
          { status: 409 },
        );
      }

      const originalCheckInDate = String(
        assignedRoomRows[0].check_in_date || "",
      ).trim();

      const originalCheckOutDate = String(
        assignedRoomRows[0].check_out_date || "",
      ).trim();

      await loadSelectedRooms(connection, roomIds);

      const conflicts = await checkRoomConflicts(
        connection,
        roomIds,
        originalCheckInDate,
        originalCheckOutDate,
        bookingId,
      );

      if (conflicts.length > 0) {
        await connection.rollback();

        return NextResponse.json(
          {
            success: false,
            error: `Cannot revert to Checked In because room ${conflicts
              .map((row: any) => row.room_no)
              .join(
                ", ",
              )} is already assigned to another booking for these dates.`,
          },
          { status: 409 },
        );
      }
    }

    await connection.query(
      `
        UPDATE bookings
        SET booking_status = ?
        WHERE id = ?
      `,
      [nextStatus, bookingId],
    );

    if (usesRoom) {
      if (nextStatus === "Checked Out") {
        await connection.query(
          `
            UPDATE rooms r
            INNER JOIN room_bookings rb
              ON rb.room_id = r.id
            SET r.cleaning_status = 'Pending'
            WHERE rb.booking_id = ?
          `,
          [bookingId],
        );

        await connection.query(
          `
            UPDATE room_bookings
            SET is_checked_out = 1
            WHERE booking_id = ?
          `,
          [bookingId],
        );
      } else {
        await connection.query(
          `
            UPDATE room_bookings
            SET is_checked_out = 0
            WHERE booking_id = ?
          `,
          [bookingId],
        );
      }
    }

    await connection.commit();

    let message = "";

    if (isEventBooking) {
      if (nextStatus === "Checked In") {
        message =
          currentStatus === "Checked Out"
            ? "Event reverted to Ongoing successfully."
            : "Event started successfully.";
      } else if (nextStatus === "Checked Out") {
        message = "Event completed successfully.";
      } else {
        message = "Event status changed back to Booked.";
      }
    } else if (nextStatus === "Checked In") {
      message =
        currentStatus === "Checked Out"
          ? "Booking reverted to Checked In successfully."
          : "Guest checked in successfully.";
    } else if (nextStatus === "Checked Out") {
      message = "Guest checked out and the room was sent for cleaning.";
    } else {
      message = "Booking status changed back to Booked.";
    }

    return NextResponse.json({
      success: true,
      message,
      status: nextStatus,
    });
  } catch (error: any) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("PATCH Booking Status Rollback Error:", rollbackError);
      }
    }

    console.error("PATCH Booking Status Error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to update booking status.",
      },
      { status: 500 },
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

export async function DELETE(req: Request) {
  const authorization =
    await requirePermissionApi(
      "bookings",
      "delete",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }
  
  let connection: any;

  try {
    const data = await req.json();
    const bookingId = Number(data.id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: "A valid booking ID is required.",
        },
        { status: 400 },
      );
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [bookingRows]: any = await connection.query(
      `
        SELECT id, booking_id
        FROM bookings
        WHERE id = ?
        LIMIT 1
        FOR UPDATE
      `,
      [bookingId],
    );

    if (bookingRows.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          error: "Booking not found.",
        },
        { status: 404 },
      );
    }

    await connection.query(
      `
        DELETE FROM room_bookings
        WHERE booking_id = ?
      `,
      [bookingId],
    );

    await connection.query(
      `
        DELETE FROM event_bookings
        WHERE booking_id = ?
      `,
      [bookingId],
    );

    await connection.query(
      `
        DELETE FROM dining_bookings
        WHERE booking_id = ?
      `,
      [bookingId],
    );

    await connection.query(
      `
        DELETE FROM pool_bookings
        WHERE booking_id = ?
      `,
      [bookingId],
    );

    await connection.query(
      `
        DELETE FROM payments
        WHERE booking_id = ?
      `,
      [bookingId],
    );

    const [deleteResult]: any = await connection.query(
      `
        DELETE FROM bookings
        WHERE id = ?
      `,
      [bookingId],
    );

    if (Number(deleteResult.affectedRows || 0) === 0) {
      throw new Error("Booking could not be deleted.");
    }

    await connection.commit();

    return NextResponse.json({
      success: true,
      message: "Booking deleted successfully.",
      bookingId: bookingRows[0].booking_id,
    });
  } catch (error: any) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("DELETE Booking Rollback Error:", rollbackError);
      }
    }

    console.error("DELETE Booking Error:", error);

    const databaseError = error as {
      code?: string;
    };

    if (
      databaseError.code === "ER_ROW_IS_REFERENCED_2" ||
      databaseError.code === "ER_ROW_IS_REFERENCED"
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "This booking is referenced by another record and cannot be deleted.",
        },
        { status: 409 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to delete booking.",
      },
      { status: 500 },
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}