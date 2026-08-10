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

type PartyMenuCategoryRow = RowDataPacket & {
  id: number;
  category_name: string;
  max_selection: number;
  items: string;
  sort_order: number;
  is_active: number;
};

type SelectedMenu = Record<string, string[]>;

type PartyQuotationMenuEntry = {
  categoryId: number;
  category: string;
  sortOrder: number;
  items: string[];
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

const normalizeCategoryName = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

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

    const cleanCategory = String(category || "").trim();

    if (!cleanCategory) {
      continue;
    }

    result[cleanCategory] = items
      .map((item) => String(item ?? "").trim())
      .filter(Boolean);
  }

  return result;
};

const buildQuotationMenu = (
  categories: PartyMenuCategoryRow[],
  selectedMenu: SelectedMenu,
): PartyQuotationMenuEntry[] => {
  const selectedByCategory = new Map<string, string[]>();

  for (const [category, items] of Object.entries(selectedMenu)) {
    selectedByCategory.set(
      normalizeCategoryName(category),
      items,
    );
  }

  return categories
    .map((category) => ({
      categoryId: Number(category.id),
      category: String(
        category.category_name || "",
      ).trim(),
      sortOrder: Number(
        category.sort_order || 0,
      ),
      items:
        selectedByCategory.get(
          normalizeCategoryName(
            category.category_name,
          ),
        ) || [],
    }))
    .filter(
      (category) =>
        category.category.length > 0,
    );
};

export async function GET(request: NextRequest) {
  const authorization =
    await requirePermissionApi(
      "bookings",
      "view",
    );

  if (!authorization.authorized) {
    return authorization.response;
  }

  try {
    const { searchParams } = new URL(
      request.url,
    );

    const bookingId = Number(
      searchParams.get("bookingId"),
    );

    if (
      !Number.isInteger(bookingId) ||
      bookingId <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "A valid booking ID is required.",
        },
        {
          status: 400,
        },
      );
    }

    /*
     * Fetch the booking and the live menu-category configuration.
     *
     * party_menu_categories is the source of truth for:
     * - category_name
     * - sort_order
     * - is_active
     *
     * party_bookings.selected_menu only stores the selections
     * made for this specific booking.
     */
    const [
      bookingResult,
      categoryResult,
    ] = await Promise.all([
      pool.query<PartyQuotationRow[]>(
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
            ) AS party_date,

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
      ),

      pool.query<PartyMenuCategoryRow[]>(
        `
          SELECT
            id,
            category_name,
            max_selection,
            items,
            sort_order,
            is_active

          FROM party_menu_categories

          WHERE is_active = 1

          ORDER BY
            sort_order ASC,
            id ASC
        `,
      ),
    ]);

    const rows = bookingResult[0];
    const categories =
      categoryResult[0];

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

    if (
      booking.booking_type !==
      "Party Booking"
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Party quotation is available only for Party Booking.",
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
          error:
            "Party booking details were not found.",
        },
        {
          status: 409,
        },
      );
    }

    const selectedMenu =
      parseSelectedMenu(
        booking.selected_menu,
      );

    const menu =
      buildQuotationMenu(
        categories,
        selectedMenu,
      );

    const savedGrandTotal =
      Number(
        booking.grand_total || 0,
      ) || 0;

    const savedTotalAmount =
      Number(
        booking.total_amount || 0,
      ) || 0;

    const guests = Math.max(
      Number(
        booking.expected_guests || 0,
      ) || 0,
      0,
    );

    const pricePerHead = Math.max(
      Number(
        booking.price_per_head || 0,
      ) || 0,
      0,
    );

    const calculatedPartyTotal =
      guests * pricePerHead;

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
          bookingId: String(
            booking.booking_id ||
              booking.id,
          ),

          partyType: String(
            booking.occasion ||
              "Party Booking",
          ),

          guestName: String(
            booking.guest_name || "-",
          ),

          eventDate: formatDate(
            booking.party_date,
          ),

          /*
           * Raw number on purpose.
           * The modal renders the single ₹ symbol.
           */
          totalPrice: finalTotal,

          menu,
        },
      },
      {
        headers: {
          "Cache-Control":
            "no-store, no-cache, must-revalidate",
        },
      },
    );
  } catch (error) {
    console.error(
      "GET Party Quotation Error:",
      error,
    );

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