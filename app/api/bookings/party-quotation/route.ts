import { NextRequest, NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";

import { pool } from "@/lib/db";
import { requirePermissionApi } from "@/lib/auth/requirePermission";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type PartyQuotationRow = RowDataPacket & {
  id: number;
  booking_id: string | null;
  booking_type: string | null;
  guest_name: string | null;
  total_amount: number | string | null;
  grand_total: number | string | null;

  party_date: string | null;
  expected_guests: number | string | null;
  venue_area: string | null;
  occasion: string | null;
  price_per_head: number | string | null;
  selected_menu: string | Record<string, unknown> | null;
};

type SelectedMenu = Record<string, string[]>;

const formatCurrency = (value: unknown) => {
  const parsed = Number(value);

  const safeValue = Number.isFinite(parsed) ? parsed : 0;

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(safeValue);
};

const formatDate = (value: unknown) => {
  const raw = String(value || "")
    .trim()
    .slice(0, 10);

  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (!match) {
    return raw || "-";
  }

  const [, year, month, day] = match;

  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  return `${day} ${monthNames[Number(month) - 1] || month} ${year}`;
};

const parseSelectedMenu = (value: unknown): SelectedMenu => {
  if (typeof value === "string" && value.trim()) {
    try {
      return parseSelectedMenu(JSON.parse(value));
    } catch {
      return {};
    }
  }

  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }

  const result: SelectedMenu = {};

  for (const [category, items] of Object.entries(
    value as Record<string, unknown>,
  )) {
    if (!Array.isArray(items)) {
      continue;
    }

    result[category] = items
      .map((item) => String(item ?? "").trim())
      .filter(Boolean);
  }

  return result;
};

const normalizeCategoryName = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const getCategoryItems = (menu: SelectedMenu, aliases: string[]) => {
  const normalizedAliases = aliases.map(normalizeCategoryName);

  for (const [category, items] of Object.entries(menu)) {
    const normalizedCategory = normalizeCategoryName(category);

    if (normalizedAliases.includes(normalizedCategory)) {
      return items;
    }
  }

  return [];
};

const joinMenuItems = (items: string[]) =>
  items.length > 0 ? items.join(", ") : "-";

export async function GET(request: NextRequest) {
  const authorization = await requirePermissionApi("bookings", "view");

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const { searchParams } = new URL(request.url);

    const bookingId = Number(searchParams.get("bookingId"));

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return NextResponse.json(
        {
          success: false,
          error: "A valid booking ID is required.",
        },
        {
          status: 400,
        },
      );
    }

    const [rows] = await pool.query<PartyQuotationRow[]>(
      `
          SELECT
            b.id,
            b.booking_id,
            b.booking_type,
            b.guest_name,
            b.total_amount,
            b.grand_total,

            DATE_FORMAT(
              pb.party_date,
              '%Y-%m-%d'
            )
              AS party_date,

            pb.expected_guests,
            pb.venue_area,
            pb.occasion,
            pb.price_per_head,
            pb.selected_menu

          FROM bookings b

          LEFT JOIN party_bookings pb
            ON pb.booking_id = b.id

          WHERE b.id = ?

          LIMIT 1
        `,
      [bookingId],
    );

    if (rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Booking not found.",
        },
        {
          status: 404,
        },
      );
    }

    const booking = rows[0];

    if (booking.booking_type !== "Party Booking") {
      return NextResponse.json(
        {
          success: false,
          error: "Party quotation is available only for Party Booking.",
        },
        {
          status: 409,
        },
      );
    }

    if (!booking.party_date) {
      return NextResponse.json(
        {
          success: false,
          error: "Party booking details were not found.",
        },
        {
          status: 409,
        },
      );
    }

    const selectedMenu = parseSelectedMenu(booking.selected_menu);

    /*
     * CURRENT PARTY MENU CATEGORIES
     *
     * Welcome Drink
     * Starters
     * Paneer
     * Vegetable
     * Dal
     * Rice
     * Bread
     * Dessert
     *
     * These map 1:1 to the quotation artwork.
     */
    const welcomeDrink = getCategoryItems(selectedMenu, [
      "Welcome Drink",
      "Welcome Drinks",
    ]);

    const starters = getCategoryItems(selectedMenu, ["Starters"]);

    let paneer = getCategoryItems(selectedMenu, ["Paneer"]);

    let vegetable = getCategoryItems(selectedMenu, ["Vegetable", "Vegetables"]);

    let dal = getCategoryItems(selectedMenu, ["Dal"]);

    let rice = getCategoryItems(selectedMenu, ["Rice"]);

    const bread = getCategoryItems(selectedMenu, ["Bread", "Breads"]);

    const dessert = getCategoryItems(selectedMenu, ["Dessert", "Desserts"]);

    /*
     * Backward compatibility:
     *
     * Older Party Bookings may have selected_menu saved using:
     *   Main Course / Sabzi
     *   Dal & Rice
     *
     * Only use these old grouped categories when the new direct
     * category is missing.
     */
    if (paneer.length === 0 || vegetable.length === 0) {
      const oldMainCourse = getCategoryItems(selectedMenu, [
        "Main Course / Sabzi",
        "Main Course",
        "Sabzi",
      ]);

      if (paneer.length === 0) {
        paneer = oldMainCourse.filter((item) =>
          item.toLowerCase().includes("paneer"),
        );
      }

      if (vegetable.length === 0) {
        vegetable = oldMainCourse.filter(
          (item) => !item.toLowerCase().includes("paneer"),
        );
      }
    }

    if (dal.length === 0 || rice.length === 0) {
      const oldDalAndRice = getCategoryItems(selectedMenu, [
        "Dal & Rice",
        "Dal and Rice",
      ]);

      if (dal.length === 0) {
        dal = oldDalAndRice.filter((item) =>
          item.toLowerCase().includes("dal"),
        );
      }

      if (rice.length === 0) {
        rice = oldDalAndRice.filter((item) => {
          const normalized = item.toLowerCase();

          return normalized.includes("rice") || normalized.includes("pulao");
        });
      }
    }

    const savedGrandTotal = Number(booking.grand_total || 0) || 0;

    const savedTotalAmount = Number(booking.total_amount || 0) || 0;

    const guests = Math.max(Number(booking.expected_guests || 0) || 0, 0);

    const pricePerHead = Math.max(Number(booking.price_per_head || 0) || 0, 0);

    const calculatedPartyTotal = guests * pricePerHead;

    const finalTotal =
      savedGrandTotal > 0
        ? savedGrandTotal
        : savedTotalAmount > 0
          ? savedTotalAmount
          : calculatedPartyTotal;

    return NextResponse.json(
      {
        success: true,

        data: {
          bookingId: String(booking.booking_id || booking.id),

          partyType: String(booking.occasion || "Party Booking"),

          guestName: String(booking.guest_name || "-"),

          eventDate: formatDate(booking.party_date),

          totalPrice: formatCurrency(finalTotal),

          menu: {
            welcomeDrink: joinMenuItems(welcomeDrink),

            starters: joinMenuItems(starters),

            paneer: joinMenuItems(paneer),

            vegetable: joinMenuItems(vegetable),

            dal: joinMenuItems(dal),

            rice: joinMenuItems(rice),

            bread: joinMenuItems(bread),

            dessert: joinMenuItems(dessert),
          },
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error) {
    console.error("GET Party Quotation Error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to load party quotation.",
      },
      {
        status: 500,
      },
    );
  }
}
