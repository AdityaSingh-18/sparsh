"use client";

import { useMemo } from "react";
import type { PartySelectedMenu } from "@/lib/partyBooking";
import {
  BedDouble,
  CalendarDays,
  IndianRupee,
  ReceiptText,
  Users,
} from "lucide-react";

type BookingType =
  | "Room Booking"
  | "Wedding & Event Booking"
  | "Party Booking";

// Disabled booking types preserved for future use.
// | "Dining Reservation"
// | "Pool Booking";

type RoomOption = {
  id: number | string;
  room_no?: string;
  room_name?: string;
  name?: string;
  price?: number;
  base_price?: number;
  max_adults?: number;
  max_children?: number;
};

type BookingSummaryProps = {
  bookingType: BookingType;
  needRoom: boolean;
  roomType?: string;
  adults: number;
  children?: number;
  checkInDate: string;
  checkOutDate: string;
  calculatedNights: number;
  getRoomCharges: () => number;
  getDiscount: () => number;
  grandTotalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  transactionId: string;
  roomIds: string[];
  roomOptions: RoomOption[];
  eventName?: string;
  totalGuests?: string;
  occasion?: string;

  partyGuests?: string;
  partyVenue?: string;
  partyOccasion?: string;
  partyPricePerHead?: number;
  partySelectedMenu?: PartySelectedMenu;

  // Dining and pool props are disabled for now.
  // reservationTime?: string;
  // poolSlot?: string;
  // tableSize?: string;

  manualTotalAmount?: string;
  taxableAmount: number;
  taxDetails: {
    percent: number;
    cgst: number;
    sgst: number;
    totalTax: number;
  };
  sticky?: boolean;
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

export default function BookingSummary({
  bookingType,
  needRoom,
  adults,
  children,
  checkInDate,
  checkOutDate,
  calculatedNights,
  getRoomCharges,
  getDiscount,
  grandTotalAmount,
  paymentMethod,
  paymentStatus,
  transactionId,
  roomIds,
  roomOptions,
  eventName,
  totalGuests,
  occasion,

  partyGuests,
  partyVenue,
  partyOccasion,
  partyPricePerHead,
  partySelectedMenu,

  // Dining and pool props are disabled for now.
  // reservationTime,
  // poolSlot,
  // tableSize,

  manualTotalAmount,
  taxableAmount,
  taxDetails,
  sticky,
}: BookingSummaryProps) {
  const selectedRooms = useMemo(
    () => roomOptions.filter((room) => roomIds.includes(String(room.id))),
    [roomIds, roomOptions],
  );

  const usesRooms = bookingType === "Room Booking" || needRoom;

  const title =
    bookingType === "Room Booking"
      ? "Room stay"
      : bookingType === "Party Booking"
        ? partyOccasion || "Party booking"
        : eventName || "Event booking";

  // Disabled title cases preserved for future use:
  // bookingType === "Dining Reservation" ? "Dining reservation"
  // bookingType === "Pool Booking" ? "Pool booking"

  const scheduleLabel =
    bookingType === "Party Booking"
      ? "Party date"
      : bookingType === "Room Booking" || needRoom
        ? "Arrival"
        : "Event start";

  const automaticBaseAmount =
    bookingType === "Party Booking"
      ? Math.max(Number(partyGuests) || 0, 0) *
        Math.max(Number(partyPricePerHead) || 0, 0)
      : usesRooms
        ? getRoomCharges()
        : 0;

  const baseAmount =
    Number(manualTotalAmount) > 0
      ? Number(manualTotalAmount)
      : automaticBaseAmount;

  const statusClass =
    paymentStatus === "Paid"
      ? "bg-emerald-100 text-emerald-700"
      : paymentStatus === "Refunded" || paymentStatus === "Cancelled"
        ? "bg-red-100 text-red-700"
        : "bg-amber-100 text-amber-700";

  return (
    <aside className="w-full">
      <div
        className={`overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm ${
          sticky === false ? "" : "sticky top-24"
        }`}
      >
        <div className="bg-[#0F2C23] px-6 py-5 text-white">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#d5bd96]">
            Live summary
          </p>
          <h2 className="mt-1 text-xl font-bold">{title}</h2>
          <p className="mt-1 text-sm text-white/65">
            Review the booking before submission.
          </p>
        </div>

        <div className="space-y-5 p-6">
          <div className="space-y-3 rounded-2xl bg-gray-50 p-4">
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="flex items-center gap-2 text-gray-500">
                <CalendarDays size={16} />
                {scheduleLabel}
              </span>
              <span className="font-semibold text-gray-800">
                {checkInDate || "Not selected"}
              </span>
            </div>

            {(bookingType === "Room Booking" ||
              needRoom ||
              bookingType === "Wedding & Event Booking") && (
              <div className="flex items-center justify-between gap-4 text-sm">
                <span className="text-gray-500">
                  {bookingType === "Wedding & Event Booking"
                    ? "Event end"
                    : "Departure"}
                </span>
                <span className="font-semibold text-gray-800">
                  {checkOutDate || "Not selected"}
                </span>
              </div>
            )}

            {usesRooms && (
              <div className="flex items-center justify-between gap-4 text-sm">
                <span className="text-gray-500">Stay period</span>
                <span className="font-semibold text-gray-800">
                  {calculatedNights} night
                  {calculatedNights !== 1 ? "s" : ""}
                </span>
              </div>
            )}
          </div>

          {usesRooms && (
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-2 text-sm font-bold text-[#0F2C23]">
                  <BedDouble size={17} />
                  Selected rooms
                </h3>
                <span className="rounded-full bg-[#eef5f1] px-2.5 py-1 text-xs font-bold text-[#0F2C23]">
                  {selectedRooms.length}
                </span>
              </div>

              {selectedRooms.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-300 px-4 py-5 text-center text-sm text-gray-400">
                  No room selected
                </div>
              ) : (
                <div className="space-y-2">
                  {selectedRooms.map((room) => (
                    <div
                      key={room.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 bg-gray-50 px-3 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-800">
                          {room.room_name || room.name || "Room"} ·{" "}
                          {room.room_no || "—"}
                        </p>
                        <p className="mt-0.5 text-xs text-gray-500">
                          Up to {Number(room.max_adults ?? 2)} adults and{" "}
                          {Number(room.max_children ?? 0)} children
                        </p>
                      </div>

                      <span className="shrink-0 text-xs font-bold text-emerald-700">
                        ₹
                        {Number(
                          room.price || room.base_price || 0,
                        ).toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {selectedRooms.length > 0 && (
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                  <Users size={15} />
                  {adults} adult
                  {adults !== 1 ? "s" : ""}
                  {Number(children || 0) > 0 ? ` · ${children} children` : ""}
                </div>
              )}
            </div>
          )}

          {bookingType === "Wedding & Event Booking" && (
            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 text-sm">
              <p className="font-semibold text-gray-800">
                {occasion || "Venue not selected"}
              </p>
              <p className="mt-1 text-gray-500">
                {totalGuests || 0} expected guests
              </p>
            </div>
          )}

          {bookingType === "Party Booking" && (
            <div className="space-y-3 rounded-xl border border-[#eadbc4] bg-[#fffaf5] p-4 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-gray-500">
                  Venue
                </span>
                <span className="text-right font-semibold text-gray-800">
                  {partyVenue || "Not selected"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-gray-500">
                  Guests
                </span>
                <span className="font-semibold text-gray-800">
                  {Number(
                    partyGuests || 0,
                  ).toLocaleString("en-IN")}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4">
                <span className="text-gray-500">
                  Price / head
                </span>
                <span className="font-semibold text-[#0F2C23]">
                  {formatCurrency(
                    Number(
                      partyPricePerHead || 0,
                    ),
                  )}
                </span>
              </div>

              {partyOccasion && (
                <div className="flex items-center justify-between gap-4">
                  <span className="text-gray-500">
                    Occasion
                  </span>
                  <span className="text-right font-semibold text-gray-800">
                    {partyOccasion}
                  </span>
                </div>
              )}

              <div className="border-t border-[#eadbc4] pt-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8c6b3f]">
                  Selected Menu
                </p>

                {Object.entries(
                  partySelectedMenu || {},
                ).filter(
                  ([, items]) =>
                    Array.isArray(items) &&
                    items.length > 0,
                ).length === 0 ? (
                  <p className="mt-2 text-xs text-gray-400">
                    No menu items selected yet.
                  </p>
                ) : (
                  <div className="mt-2 space-y-2">
                    {Object.entries(
                      partySelectedMenu || {},
                    )
                      .filter(
                        ([, items]) =>
                          Array.isArray(items) &&
                          items.length > 0,
                      )
                      .map(
                        ([
                          category,
                          items,
                        ]) => (
                          <div
                            key={
                              category
                            }
                          >
                            <p className="text-xs font-bold text-gray-700">
                              {
                                category
                              }
                            </p>

                            <p className="mt-0.5 text-xs leading-5 text-gray-500">
                              {items.join(
                                ", ",
                              )}
                            </p>
                          </div>
                        ),
                      )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Dining summary is disabled for now.
          {bookingType === "Dining Reservation" && (
            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 text-sm">
              <p className="font-semibold text-gray-800">
                {reservationTime
                  ? `Reserved at ${reservationTime}`
                  : "Time not selected"}
              </p>
              <p className="mt-1 text-gray-500">
                {tableSize || 1} table
                {Number(tableSize || 1) !== 1 ? "s" : ""} ·{" "}
                {totalGuests || 0} guests
              </p>
            </div>
          )}
          */}

          {/* Pool summary is disabled for now.
          {bookingType === "Pool Booking" && (
            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 text-sm">
              <p className="font-semibold text-gray-800">
                {poolSlot || "Session not selected"}
              </p>
              <p className="mt-1 text-gray-500">
                {totalGuests || 0} guests
              </p>
            </div>
          )}
          */}

          <div className="space-y-3 border-t border-gray-100 pt-5 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-gray-500">Base amount</span>
              <span className="font-semibold text-gray-800">
                {formatCurrency(baseAmount)}
              </span>
            </div>

            {getDiscount() > 0 && (
              <div className="flex justify-between gap-4 text-emerald-700">
                <span>Discount</span>
                <span className="font-semibold">
                  - {formatCurrency(getDiscount())}
                </span>
              </div>
            )}

            <div className="flex justify-between gap-4">
              <span className="text-gray-500">Taxable amount</span>
              <span className="font-semibold text-gray-800">
                {formatCurrency(taxableAmount)}
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-gray-500">GST ({taxDetails.percent}%)</span>
              <span className="font-semibold text-gray-800">
                {formatCurrency(taxDetails.totalTax)}
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#f4f8f6] p-4">
            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-2 font-bold text-[#0F2C23]">
                <IndianRupee size={18} />
                Grand total
              </span>
              <span className="text-2xl font-bold text-[#0F2C23]">
                {formatCurrency(grandTotalAmount)}
              </span>
            </div>
          </div>

          <div className="space-y-3 border-t border-gray-100 pt-5">
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-gray-500">Payment method</span>
              <span className="font-semibold text-gray-800">
                {paymentMethod || "Not selected"}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-gray-500">Payment status</span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${statusClass}`}
              >
                {paymentStatus || "Pending"}
              </span>
            </div>

            {transactionId && (
              <div className="rounded-xl border border-gray-100 bg-gray-50 p-3">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-gray-500">
                  <ReceiptText size={14} />
                  Reference
                </p>
                <p className="mt-1 break-all text-sm font-semibold text-gray-800">
                  {transactionId}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}