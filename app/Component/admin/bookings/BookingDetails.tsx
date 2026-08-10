"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import PartyBookingFields from "./PartyBookingFields";
import type { PartySelectedMenu } from "@/lib/partyBooking";
import {
  Baby,
  BedDouble,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Minus,
  Plus,
  Sparkles,
  Users,
} from "lucide-react";

type RoomOption = {
  id: number | string;
  room_no?: string;
  room_name?: string;
  name?: string;
  room_type?: string;
  floor?: string;
  price?: number;
  base_price?: number;
  max_adults?: number;
  max_children?: number;
  cover_image?: string;
  description?: string;
  status?: string;
  cleaning_status?: string;
  isBooked?: boolean;
  isOperational?: boolean;
};

type BookingType =
  | "Room Booking"
  | "Wedding & Event Booking"
  | "Party Booking";

// Disabled booking types preserved for future use.
// | "Dining Reservation"
// | "Pool Booking";

type BookingDetailsProps = {
  bookingType: BookingType;
  setBookingType: (value: BookingType) => void;
  checkInDate: string;
  setCheckInDate: (value: string) => void;
  checkOutDate: string;
  setCheckOutDate: (value: string) => void;
  needRoom: boolean;
  setNeedRoom: (value: boolean) => void;

  adults: number;
  setAdults: (value: number) => void;
  children: number;
  setChildren: (value: number) => void;
  roomType: string;
  setRoomType: (value: string) => void;
  roomIds: string[];
  setRoomIds: (value: string[]) => void;
  roomOptions: RoomOption[];
  mealPlan: string;
  setMealPlan: (value: string) => void;
  specialRequests: string;
  setSpecialRequests: (value: string) => void;

  eventName: string;
  setEventName: (value: string) => void;
  totalGuests: string;
  setTotalGuests: (value: string) => void;
  occasion: string;
  setOccasion: (value: string) => void;
  roomsRequired: string;
  setRoomsRequired: (value: string) => void;
  foodPackage: string;
  setFoodPackage: (value: string) => void;
  decorationPackage: string;
  setDecorationPackage: (value: string) => void;

  partyGuests: string;
  setPartyGuests: (value: string) => void;
  partyVenue: string;
  setPartyVenue: (value: string) => void;
  partyOccasion: string;
  setPartyOccasion: (value: string) => void;
  partyPricePerHead: number;
  setPartyPricePerHead: (value: number) => void;
  partySelectedMenu: PartySelectedMenu;
  setPartySelectedMenu: React.Dispatch<
    React.SetStateAction<PartySelectedMenu>
  >;

  // Dining and pool props are disabled for now.
  // tableSize: string;
  // setTableSize: (value: string) => void;
  // reservationTime: string;
  // setReservationTime: (value: string) => void;
  // poolSlot: string;
  // setPoolSlot: (value: string) => void;

  isSearching?: boolean;

  // Legacy props remain optional so the existing edit modal stays compatible.
  rooms?: number;
  setRooms?: (value: number) => void;
  showGuestSelector?: boolean;
  setShowGuestSelector?: (value: boolean) => void;
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#b89565] focus:bg-white focus:ring-2 focus:ring-[#b89565]/10";

const getIndiaDate = () => {
  const parts = new Intl.DateTimeFormat(
    "en-CA",
    {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    },
  ).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [
      part.type,
      part.value,
    ]),
  );

  return `${values.year}-${values.month}-${values.day}`;
};

const formatPickerDate = (value: string) => {
  if (!value) return "Select date";

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) return "Select date";

  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const parseDate = (value: string) => {
  if (!value) return null;

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) return null;

  return new Date(year, month - 1, day);
};

const toDateValue = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const monthLabel = (date: Date) =>
  date.toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });

const isSameDate = (first: Date, second: Date) =>
  first.getFullYear() === second.getFullYear() &&
  first.getMonth() === second.getMonth() &&
  first.getDate() === second.getDate();

function BookingDatePicker({
  value,
  min,
  max,
  disabled = false,
  onChange,
  ariaLabel,
}: {
  value: string;
  min?: string;
  max?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
  ariaLabel: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedDate = parseDate(value);
  const fallbackDate = selectedDate || parseDate(max || "") || new Date();

  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(
    new Date(fallbackDate.getFullYear(), fallbackDate.getMonth(), 1),
  );

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isOpen]);

  useEffect(() => {
    const nextSelectedDate = parseDate(value);

    if (!nextSelectedDate) return;

    setViewDate(
      new Date(nextSelectedDate.getFullYear(), nextSelectedDate.getMonth(), 1),
    );
  }, [value]);

  useEffect(() => {
    if (disabled) {
      setIsOpen(false);
    }
  }, [disabled]);

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(
      viewDate.getFullYear(),
      viewDate.getMonth(),
      1,
    );

    const gridStart = new Date(firstDayOfMonth);
    const mondayBasedOffset = (firstDayOfMonth.getDay() + 6) % 7;

    gridStart.setDate(gridStart.getDate() - mondayBasedOffset);

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(gridStart);

      date.setDate(gridStart.getDate() + index);

      return date;
    });
  }, [viewDate]);

  const minDate = parseDate(min || "");
  const maxDate = parseDate(max || "");

  const isDisabled = (date: Date) => {
    const normalizedDate = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    );

    return Boolean(
      (minDate && normalizedDate < minDate) ||
      (maxDate && normalizedDate > maxDate),
    );
  };

  const changeMonth = (offset: number) => {
    setViewDate(
      (previous) =>
        new Date(previous.getFullYear(), previous.getMonth() + offset, 1),
    );
  };

  return (
    <div ref={containerRef} className="relative z-50 min-w-0">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((previous) => !previous)}
        className={`flex w-full min-w-0 items-center gap-3 rounded-xl border bg-gray-50 px-4 py-3 text-left text-sm transition ${
          disabled
            ? "cursor-not-allowed border-gray-200 bg-gray-100 opacity-60"
            : isOpen
              ? "border-[#b89565] bg-white ring-2 ring-[#b89565]/10"
              : "border-gray-200 hover:border-[#b89565]"
        }`}
        aria-expanded={isOpen}
        aria-label={ariaLabel}
      >
        <CalendarDays size={17} className="shrink-0 text-[#b89565]" />

        <span
          className={`min-w-0 flex-1 truncate font-medium ${
            value ? "text-gray-800" : "text-gray-400"
          }`}
        >
          {formatPickerDate(value)}
        </span>

        <ChevronDown
          size={15}
          className={`shrink-0 text-gray-400 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && !disabled && (
        <div className="absolute right-[-25] top-full z-50 mt-2 w-[290px] rounded-2xl border border-gray-100 bg-white p-4 shadow-2xl">
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:bg-gray-50 hover:text-[#0F2C23]"
              aria-label="Previous month"
            >
              <ChevronLeft size={16} />
            </button>

            <p className="text-sm font-bold text-[#0F2C23]">
              {monthLabel(viewDate)}
            </p>

            <button
              type="button"
              onClick={() => changeMonth(1)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:bg-gray-50 hover:text-[#0F2C23]"
              aria-label="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="mb-2 grid grid-cols-7 text-center">
            {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((day) => (
              <span
                key={day}
                className="py-1 text-[10px] font-bold uppercase text-gray-400"
              >
                {day}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((date) => {
              const dateValue = toDateValue(date);
              const selected = selectedDate
                ? isSameDate(date, selectedDate)
                : false;
              const outsideMonth = date.getMonth() !== viewDate.getMonth();
              const disabled = isDisabled(date);

              return (
                <button
                  key={dateValue}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    onChange(dateValue);
                    setIsOpen(false);
                  }}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold transition-colors ${
                    selected
                      ? "bg-[#0F2C23] text-white shadow-sm"
                      : outsideMonth
                        ? "text-gray-300 hover:bg-gray-50"
                        : "text-gray-700 hover:bg-[#f8f3eb] hover:text-[#0F2C23]"
                  } disabled:cursor-not-allowed disabled:text-gray-200 disabled:hover:bg-transparent`}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-end border-t border-gray-100 pt-3">
            <button
              type="button"
              onClick={() => {
                const todayValue = getIndiaDate();
                const nextValue =
                  max && max < todayValue
                    ? max
                    : min && min > todayValue
                      ? min
                      : todayValue;
                const nextDate = parseDate(nextValue);

                if (nextDate && !isDisabled(nextDate)) {
                  onChange(nextValue);
                }

                setIsOpen(false);
              }}
              className="text-xs font-bold text-[#0F2C23] transition-colors hover:text-[#b89565]"
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const getCapacity = (
  room: RoomOption,
  field: "max_adults" | "max_children",
  fallback: number,
) => Math.max(Number(room[field] ?? fallback) || 0, 0);

export default function BookingDetails({
  bookingType,
  setBookingType,
  checkInDate,
  setCheckInDate,
  checkOutDate,
  setCheckOutDate,
  needRoom,
  setNeedRoom,
  adults,
  setAdults,
  children,
  setChildren,
  setRoomType,
  roomIds,
  setRoomIds,
  roomOptions,
  mealPlan,
  setMealPlan,
  specialRequests,
  setSpecialRequests,
  eventName,
  setEventName,
  totalGuests,
  setTotalGuests,
  occasion,
  setOccasion,
  setRoomsRequired,
  foodPackage,
  setFoodPackage,
  decorationPackage,
  setDecorationPackage,

  partyGuests,
  setPartyGuests,
  partyVenue,
  setPartyVenue,
  partyOccasion,
  setPartyOccasion,
  partyPricePerHead,
  setPartyPricePerHead,
  partySelectedMenu,
  setPartySelectedMenu,

  // Dining and pool props are disabled for now.
  // tableSize,
  // setTableSize,
  // reservationTime,
  // setReservationTime,
  // poolSlot,
  // setPoolSlot,

  isSearching,
  setRooms,
}: BookingDetailsProps) {
  const usesRooms = bookingType === "Room Booking" || needRoom;

  const selectedRooms = useMemo(
    () => roomOptions.filter((room) => roomIds.includes(String(room.id))),
    [roomIds, roomOptions],
  );

  const maximumAdults = useMemo(
    () =>
      selectedRooms.reduce(
        (total, room) => total + getCapacity(room, "max_adults", 2),
        0,
      ),
    [selectedRooms],
  );

  const maximumChildren = useMemo(
    () =>
      selectedRooms.reduce(
        (total, room) => total + getCapacity(room, "max_children", 0),
        0,
      ),
    [selectedRooms],
  );

  const availableRooms = roomOptions.filter(
    (room) => !room.isBooked && room.isOperational !== false,
  );

  useEffect(() => {
    if (!usesRooms) return;

    if (selectedRooms.length === 0) {
      if (adults !== 1) setAdults(1);
      if (children !== 0) setChildren(0);
      return;
    }

    const clampedAdults = Math.min(
      Math.max(adults, 1),
      Math.max(maximumAdults, 1),
    );

    const clampedChildren = Math.min(Math.max(children, 0), maximumChildren);

    if (clampedAdults !== adults) {
      setAdults(clampedAdults);
    }

    if (clampedChildren !== children) {
      setChildren(clampedChildren);
    }
  }, [
    maximumAdults,
    maximumChildren,
    adults,
    children,
    setAdults,
    setChildren,
    selectedRooms.length,
    usesRooms,
  ]);

  const toggleRoom = (room: RoomOption) => {
    const id = String(room.id);

    if (room.isBooked || room.isOperational === false) {
      return;
    }

    const isSelected = roomIds.includes(id);

    const nextIds = isSelected
      ? roomIds.filter((roomId) => roomId !== id)
      : [...roomIds, id];

    setRoomIds(nextIds);

    const nextSelectedRooms = roomOptions.filter((item) =>
      nextIds.includes(String(item.id)),
    );

    setRoomType(
      nextSelectedRooms
        .map((item) => item.room_type || item.room_name || item.name)
        .filter(Boolean)
        .join(", "),
    );

    setRooms?.(nextIds.length);
    setRoomsRequired(String(nextIds.length));
  };

  const sameDayStay = Boolean(checkInDate) && checkInDate === checkOutDate;

  return (
    <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm mb-6">
      <div className="border-b border-gray-100 bg-gradient-to-r from-[#f5f8f6] to-white px-6 py-5 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#b89565]">
          Step 2
        </p>
        <h2 className="mt-1 text-xl font-bold text-[#0F2C23]">
          Booking requirements
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Choose the booking category, schedule and resources required.
        </p>
      </div>

      <div className="space-y-7 p-4 sm:p-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-gray-700">
              Booking category <span className="text-red-500">*</span>
            </label>

            <div className="relative">
              <select
                value={bookingType}
                onChange={(event) => {
                  const nextType =
                    event.target.value as BookingType;

                  if (nextType === bookingType) {
                    return;
                  }

                  /*
                   * Dates are intentionally cleared when the booking
                   * category changes. A Room arrival/departure,
                   * Event start/end, and Party date are different
                   * scheduling contexts and should never be reused
                   * silently between booking types.
                   */
                  setCheckInDate("");
                  setCheckOutDate("");

                  setBookingType(nextType);

                  // Room/accommodation state
                  setNeedRoom(false);
                  setRoomIds([]);
                  setRoomType("");
                  setRooms?.(0);
                  setRoomsRequired("");
                  setAdults(1);
                  setChildren(0);
                  setMealPlan("");

                  // Event-only state
                  setEventName("");
                  setTotalGuests("");
                  setOccasion("");
                  setFoodPackage("");
                  setDecorationPackage("");

                  // Party-only state
                  setPartyGuests("");
                  setPartyVenue("");
                  setPartyOccasion("");
                  setPartyPricePerHead(0);
                  setPartySelectedMenu({});

                  // Shared notes are intentionally preserved.
                }}
                className={`${inputClass} appearance-none pr-10`}
              >
                <option value="Room Booking">Room stay</option>
                <option value="Wedding & Event Booking">
                  Wedding or event
                </option>
                <option value="Party Booking">
                  Party booking
                </option>

                {/* Disabled booking options preserved for future use.
                <option value="Dining Reservation">
                  Dining reservation
                </option>
                <option value="Pool Booking">
                  Pool access
                </option>
                */}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-semibold text-gray-700">
              {bookingType === "Party Booking"
                ? "Party date"
                : bookingType === "Room Booking" || needRoom
                  ? "Arrival date"
                  : "Event start date"}{" "}
              <span className="text-red-500">*</span>
            </label>

            <BookingDatePicker
              value={checkInDate}
              min={getIndiaDate()}
              onChange={(value) => {
                setCheckInDate(value);

                if (bookingType === "Party Booking") {
                  // Party Booking is always a single-day booking.
                  setCheckOutDate(value);
                  return;
                }

                /*
                 * If the new Room/Event start moves after the
                 * currently selected end date, clear the end date
                 * and force the user to choose a valid one again.
                 */
                if (
                  checkOutDate &&
                  checkOutDate < value
                ) {
                  setCheckOutDate("");
                  setRoomIds([]);
                  setRoomType("");
                  setRooms?.(0);
                  setRoomsRequired("");
                }
              }}
              ariaLabel={
                bookingType === "Party Booking"
                  ? "Select party date"
                  : bookingType === "Room Booking" || needRoom
                    ? "Select arrival date"
                    : "Select event start date"
              }
            />
          </div>

          {(bookingType === "Room Booking" ||
            needRoom ||
            bookingType === "Wedding & Event Booking") && (
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                {bookingType === "Wedding & Event Booking"
                  ? "Event end date"
                  : "Departure date"}{" "}
                <span className="text-red-500">*</span>
              </label>

              <BookingDatePicker
                value={checkOutDate}
                min={checkInDate || getIndiaDate()}
                disabled={!checkInDate}
                onChange={setCheckOutDate}
                ariaLabel={
                  bookingType === "Wedding & Event Booking"
                    ? "Select event end date"
                    : "Select departure date"
                }
              />

              {!checkInDate && (
                <p className="mt-2 text-xs font-medium text-gray-400">
                  Select the start date first.
                </p>
              )}

              {sameDayStay && (
                <p className="mt-2 text-xs font-medium text-amber-700">
                  Same-day stay selected. It is billed as one stay period.
                </p>
              )}
            </div>
          )}
        </div>

        {bookingType === "Wedding & Event Booking" && (
          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#f0dfc5] bg-[#fffaf2] p-4">
            <input
              type="checkbox"
              checked={needRoom}
              onChange={(event) => {
                const enabled =
                  event.target.checked;

                setNeedRoom(enabled);

                /*
                 * Accommodation availability depends on the current
                 * event dates, so room selections never survive an
                 * accommodation-mode change.
                 */
                setRoomIds([]);
                setRoomType("");
                setRooms?.(0);
                setRoomsRequired("");
                setAdults(1);
                setChildren(0);
              }}
              className="mt-0.5 h-5 w-5 accent-[#0F2C23]"
            />

            <div>
              <p className="text-sm font-semibold text-[#7c5e34]">
                Add accommodation to this booking
              </p>
              <p className="mt-0.5 text-xs text-[#9a7b4f]">
                Select actual rooms below rather than entering a separate room
                count.
              </p>
            </div>
          </label>
        )}

        {usesRooms && (
          <div className="space-y-5 rounded-2xl border border-gray-100 bg-[#fbfcfb] p-3 sm:p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <BedDouble size={20} className="text-[#b89565]" />
                  <h3 className="font-bold text-[#0F2C23]">
                    Available accommodation
                  </h3>
                </div>
                <p className="mt-1 text-sm text-gray-500">
                  Select dates first, then choose one or more available rooms.
                </p>
              </div>

              {checkInDate && checkOutDate && (
                <div className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm">
                  <span className="font-bold text-emerald-700">
                    {availableRooms.length}
                  </span>{" "}
                  <span className="text-gray-500">available</span>
                </div>
              )}
            </div>

            {!checkInDate || !checkOutDate ? (
              <div className="rounded-xl border border-dashed border-gray-300 bg-white px-5 py-10 text-center">
                <CalendarDays size={26} className="mx-auto text-gray-300" />
                <p className="mt-3 font-semibold text-gray-600">
                  Select arrival and departure dates
                </p>
                <p className="mt-1 text-sm text-gray-400">
                  Room availability and capacity will appear here.
                </p>
              </div>
            ) : isSearching ? (
              <div className="rounded-xl border border-gray-200 bg-white px-5 py-10 text-center">
                <Loader2
                  size={26}
                  className="mx-auto animate-spin text-[#0F2C23]"
                />
                <p className="mt-3 font-semibold text-gray-600">
                  Checking live availability...
                </p>
              </div>
            ) : roomOptions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-300 bg-white px-5 py-10 text-center text-sm text-gray-500">
                No rooms were returned for the selected dates.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 2xl:grid-cols-2">
                {roomOptions.map((room) => {
                  const roomId = String(room.id);
                  const selected = roomIds.includes(roomId);

                  const unavailable =
                    Boolean(room.isBooked) || room.isOperational === false;

                  const adultsCapacity = getCapacity(room, "max_adults", 2);

                  const childrenCapacity = getCapacity(room, "max_children", 0);

                  return (
                    <button
                      key={roomId}
                      type="button"
                      onClick={() => toggleRoom(room)}
                      disabled={unavailable}
                      className={`overflow-hidden rounded-2xl border text-left transition-all ${
                        selected
                          ? "border-[#b89565] bg-[#fffaf3] shadow-md ring-1 ring-[#b89565]"
                          : unavailable
                            ? "cursor-not-allowed border-gray-200 bg-gray-100 opacity-60"
                            : "border-gray-200 bg-white hover:-translate-y-0.5 hover:border-[#b89565]/70 hover:shadow-md"
                      }`}
                    >
                      <div className="flex flex-col sm:min-h-[140px] sm:flex-row">
                        <div className="relative h-44 w-full shrink-0 bg-gray-100 sm:h-auto sm:w-32">
                          {room.cover_image ? (
                            <img
                              src={room.cover_image}
                              alt={room.room_name || room.name || "Room"}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full min-h-44 items-center justify-center sm:min-h-0">
                              <BedDouble size={30} className="text-gray-300" />
                            </div>
                          )}

                          {selected && (
                            <span className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#0F2C23] text-white shadow">
                              <Check size={15} />
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1 p-3.5 sm:p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="truncate font-bold text-[#0F2C23]">
                                {room.room_name || room.name || "Room"}
                              </p>
                              <p className="mt-0.5 text-xs font-medium text-gray-500">
                                Room {room.room_no || "—"}
                                {room.floor ? ` • ${room.floor}` : ""}
                              </p>
                            </div>

                            <span className="shrink-0 text-sm font-bold text-[#047857]">
                              ₹
                              {Number(
                                room.price || room.base_price || 0,
                              ).toLocaleString("en-IN")}
                              <span className="text-[10px] font-medium text-gray-400">
                                /night
                              </span>
                            </span>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold text-gray-600">
                            <span className="rounded-full bg-gray-100 px-2.5 py-1">
                              {room.room_type || "Standard"}
                            </span>
                            <span className="rounded-full bg-blue-50 px-2.5 py-1 text-blue-700">
                              {adultsCapacity} adults
                            </span>
                            <span className="rounded-full bg-purple-50 px-2.5 py-1 text-purple-700">
                              {childrenCapacity} children
                            </span>
                          </div>

                          <p className="mt-3 text-xs font-semibold">
                            {unavailable ? (
                              <span className="text-red-600">
                                {room.isBooked
                                  ? "Already booked"
                                  : "Currently unavailable"}
                              </span>
                            ) : selected ? (
                              <span className="text-[#8c6b3f]">Selected</span>
                            ) : (
                              <span className="text-emerald-700">
                                Available
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {selectedRooms.length > 0 && (
              <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#dce8e2] bg-white p-4 sm:gap-4 sm:p-5 lg:grid-cols-[1fr_auto_auto] lg:items-center">
                <div>
                  <p className="font-bold text-[#0F2C23]">
                    Guest capacity for selected rooms
                  </p>
                  <p className="mt-1 text-sm text-gray-500">
                    {selectedRooms.length} room
                    {selectedRooms.length > 1 ? "s" : ""} selected • Maximum{" "}
                    {maximumAdults} adults and {maximumChildren} children
                  </p>
                </div>

                <div className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 lg:w-auto">
                  <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <Users size={16} />
                    Adults
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setAdults(Math.max(adults - 1, 1))}
                      disabled={adults <= 1}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white disabled:opacity-40"
                    >
                      <Minus size={15} />
                    </button>

                    <span className="min-w-6 text-center font-bold text-[#0F2C23]">
                      {adults}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setAdults(Math.min(adults + 1, maximumAdults))
                      }
                      disabled={adults >= maximumAdults}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white disabled:opacity-40"
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </div>

                <div className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 lg:w-auto">
                  <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                    <Baby size={16} />
                    Children
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setChildren(Math.max(children - 1, 0))}
                      disabled={children <= 0}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white disabled:opacity-40"
                    >
                      <Minus size={15} />
                    </button>

                    <span className="min-w-6 text-center font-bold text-[#0F2C23]">
                      {children}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setChildren(Math.min(children + 1, maximumChildren))
                      }
                      disabled={children >= maximumChildren}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white disabled:opacity-40"
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {selectedRooms.length > 0 &&
              bookingType !== "Wedding & Event Booking" && (
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                    Meal preference
                  </label>

                  <div className="relative max-w-md">
                    <select
                      value={mealPlan}
                      onChange={(event) => setMealPlan(event.target.value)}
                      className={`${inputClass} appearance-none pr-10`}
                    >
                      <option value="">No meal package</option>
                      <option value="Breakfast Included">
                        Breakfast included
                      </option>
                      <option value="Half Board">Half board</option>
                      <option value="Full Board">Full board</option>
                    </select>

                    <ChevronDown
                      size={16}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                  </div>
                </div>
              )}
          </div>
        )}

        {bookingType === "Wedding & Event Booking" && (
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <Sparkles size={19} className="text-[#b89565]" />
              <h3 className="font-bold text-[#0F2C23]">
                Event and venue details
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Event name
                </label>
                <input
                  type="text"
                  value={eventName}
                  onChange={(event) => setEventName(event.target.value)}
                  placeholder="Reception, conference..."
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Expected attendance <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  value={totalGuests}
                  onChange={(event) => setTotalGuests(event.target.value)}
                  placeholder="Number of guests"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Venue <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <select
                    value={occasion}
                    onChange={(event) => setOccasion(event.target.value)}
                    className={`${inputClass} appearance-none pr-10`}
                  >
                    <option value="">Select venue</option>
                    <option value="Grand Banquet Hall">
                      Grand Banquet Hall
                    </option>
                    <option value="Royal Lawn">Royal Lawn</option>
                    <option value="Poolside Area">Poolside Area</option>
                    <option value="Conference Hall">Conference Hall</option>
                  </select>

                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Catering package
                </label>
                <select
                  value={foodPackage}
                  onChange={(event) => setFoodPackage(event.target.value)}
                  className={inputClass}
                >
                  <option value="">Select catering</option>
                  <option value="Standard Veg">Standard vegetarian</option>
                  <option value="Premium Veg">Premium vegetarian</option>
                  <option value="Standard Non-Veg">
                    Standard non-vegetarian
                  </option>
                  <option value="Premium Mix">Premium mixed menu</option>
                  <option value="Outside Catering">Outside catering</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                  Decoration package
                </label>
                <select
                  value={decorationPackage}
                  onChange={(event) => setDecorationPackage(event.target.value)}
                  className={inputClass}
                >
                  <option value="">Select decoration</option>
                  <option value="Basic Decor">Basic décor</option>
                  <option value="Floral Premium">Premium floral décor</option>
                  <option value="Theme Based">Theme-based décor</option>
                  <option value="Client Managed">Client managed</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {bookingType === "Party Booking" && (
          <PartyBookingFields
            partyGuests={partyGuests}
            setPartyGuests={setPartyGuests}
            partyVenue={partyVenue}
            setPartyVenue={setPartyVenue}
            partyOccasion={partyOccasion}
            setPartyOccasion={setPartyOccasion}
            partyPricePerHead={partyPricePerHead}
            setPartyPricePerHead={setPartyPricePerHead}
            partySelectedMenu={partySelectedMenu}
            setPartySelectedMenu={setPartySelectedMenu}
          />
        )}

        {/* Dining reservation section is disabled for now.
        {bookingType === "Dining Reservation" && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                Reservation time <span className="text-red-500">*</span>
              </label>
              <input
                type="time"
                value={reservationTime}
                onChange={(event) => setReservationTime(event.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                Tables required
              </label>
              <input
                type="number"
                min={1}
                value={tableSize}
                onChange={(event) => setTableSize(event.target.value)}
                placeholder="1"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                Dining guests <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min={1}
                value={totalGuests}
                onChange={(event) => setTotalGuests(event.target.value)}
                placeholder="Guest count"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                Dining occasion
              </label>
              <select
                value={occasion}
                onChange={(event) => setOccasion(event.target.value)}
                className={inputClass}
              >
                <option value="">Select occasion</option>
                <option value="Casual Dining">Casual dining</option>
                <option value="Birthday">Birthday</option>
                <option value="Anniversary">Anniversary</option>
                <option value="Business Meeting">Business meeting</option>
              </select>
            </div>
          </div>
        )}
        */}

        {/* Pool booking section is disabled for now.
        {bookingType === "Pool Booking" && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                Pool session <span className="text-red-500">*</span>
              </label>
              <select
                value={poolSlot}
                onChange={(event) => setPoolSlot(event.target.value)}
                className={inputClass}
              >
                <option value="">Select session</option>
                <option value="Morning (8:00 AM - 12:00 PM)">
                  Morning · 8:00 AM–12:00 PM
                </option>
                <option value="Afternoon (1:00 PM - 5:00 PM)">
                  Afternoon · 1:00 PM–5:00 PM
                </option>
                <option value="Evening (6:00 PM - 10:00 PM)">
                  Evening · 6:00 PM–10:00 PM
                </option>
                <option value="Full Day Pass">Full-day pass</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                Pool guests <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min={1}
                value={totalGuests}
                onChange={(event) => setTotalGuests(event.target.value)}
                placeholder="Guest count"
                className={inputClass}
              />
            </div>
          </div>
        )}
        */}

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Requests and internal notes
          </label>
          <textarea
            rows={3}
            value={specialRequests}
            onChange={(event) => setSpecialRequests(event.target.value)}
            placeholder="Accessibility needs, dietary notes, arrival instructions..."
            className={`${inputClass} resize-none`}
          />
        </div>
      </div>
    </section>
  );
}