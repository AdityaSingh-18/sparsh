"use client";

import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Eye,
  FileSpreadsheet,
  Loader2,
  RefreshCw,
  Search,
  User,
  X,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Pagination = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

type QuickDateFilter =
  | "none"
  | "bookedToday"
  | "checkInToday"
  | "checkOutToday";

type BookingStatus = "Booked" | "Checked In" | "Checked Out";

type StatusMenuPosition = {
  top: number;
  left: number;
  placement: "top" | "bottom";
};

type BookingsTableProps = {
  canEdit: boolean;
  canDelete: boolean;

  bookings: any[];
  loading: boolean;

  searchTerm: string;
  onSearchChange: (value: string) => void;

  bookingType: string;
  onBookingTypeChange: (value: string) => void;

  paymentStatus: string;
  onPaymentStatusChange: (value: string) => void;

  sortBy: string;
  onSortByChange: (value: string) => void;

  quickDateFilter: QuickDateFilter;
  onQuickDateFilter: (value: Exclude<QuickDateFilter, "none">) => void;

  fromDate: string;
  toDate: string;
  today: string;
  onFromDateChange: (value: string) => void;
  onToDateChange: (value: string) => void;
  onClearDates: () => void;

  pagination: Pagination;
  currentPage: number;
  onPreviousPage: () => void;
  onNextPage: () => void;

  onExport: () => void;
  onRefresh: () => void;

  onView: (booking: any) => void;
  onEdit: (booking: any) => void;
  setBookingToDelete: (booking: any | null) => void;
  setIsDeleteModalOpen: (value: boolean) => void;

  updatingStatusId: number | null;
  onStatusUpdate: (bookingDbId: number, status: BookingStatus) => void;
};

const tableHeaders = [
  { label: "GUEST / BOOKING" },
  { label: "PAYMENT" },
  { label: "STATUS" },
  { label: "ROOM / VENUE" },
  { label: "CATEGORY" },
  { label: "BOOKED ON" },
  { label: "CHECK IN" },
  { label: "CHECK OUT" },
  { label: "CONTACT" },
  { label: "AMOUNT" },
  { label: "ACTIONS" },
];

const formatFilterDate = (date: string | null) => {
  if (!date) return "—";

  const [year, month, day] = String(date).slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return "—";

  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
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

const toIndiaDateValue = (value: unknown) => {
  if (!value) return "";

  const rawValue = String(value).trim();

  /*
   * MySQL DATE values should be treated as date-only values.
   * Do not pass YYYY-MM-DD through Date(), because timezone
   * conversion can shift the calendar day.
   */
  const dateOnlyMatch = rawValue.match(/^(\d{4}-\d{2}-\d{2})/);

  if (dateOnlyMatch) {
    return dateOnlyMatch[1];
  }

  const parsedDate = value instanceof Date ? value : new Date(rawValue);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(parsedDate);

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
};

const getIndiaTodayValue = () => {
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

const monthLabel = (date: Date) =>
  date.toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });

const isSameDate = (first: Date, second: Date) =>
  first.getFullYear() === second.getFullYear() &&
  first.getMonth() === second.getMonth() &&
  first.getDate() === second.getDate();

function DatePickerField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: string;
  min?: string;
  max?: string;
  onChange: (value: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedDate = parseDate(value);
  const fallbackDate = parseDate(max || "") || new Date();

  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(
    selectedDate
      ? new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
      : new Date(fallbackDate.getFullYear(), fallbackDate.getMonth(), 1),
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
    if (!selectedDate) return;

    setViewDate(
      new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
    );
  }, [value]);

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
    const normalized = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    );

    return Boolean(
      (minDate && normalized < minDate) || (maxDate && normalized > maxDate),
    );
  };

  const changeMonth = (offset: number) => {
    setViewDate(
      (previous) =>
        new Date(previous.getFullYear(), previous.getMonth() + offset, 1),
    );
  };

  return (
    <div ref={containerRef} className="relative min-w-0">
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        className={`flex w-full min-w-0 items-center gap-3 rounded-lg border bg-white px-4 py-1.5 text-left transition-colors ${
          isOpen
            ? "border-[#b89565] ring-2 ring-[#b89565]/10"
            : "border-gray-200 hover:border-[#b89565]"
        }`}
        aria-expanded={isOpen}
      >
        <CalendarDays size={17} className="shrink-0 text-[#b89565]" />

        <span className="min-w-0 flex-1">
          <span className="block text-[8px] font-bold uppercase tracking-[0.12em] text-gray-400">
            {label}
          </span>

          <span className="block truncate text-xs font-semibold text-gray-700">
            {value ? formatFilterDate(value) : "Select date"}
          </span>
        </span>

        <ChevronDown
          size={15}
          className={`shrink-0 text-gray-400 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full z-[80] mt-2 w-[290px] max-w-[calc(100vw-2rem)] rounded-2xl border border-gray-100 bg-white p-4 shadow-2xl">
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
                const todayValue = toDateValue(new Date());
                const nextValue = max && max < todayValue ? max : todayValue;

                if (!isDisabled(parseDate(nextValue) || new Date())) {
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

const getPaymentStatusStyle = (status: string) => {
  const normalizedStatus = status.trim().toLowerCase();

  if (normalizedStatus === "paid") {
    return "border border-[#d1fae5] bg-[#ecfdf5] text-[#047857]";
  }

  if (normalizedStatus === "cancelled" || normalizedStatus === "refunded") {
    return "border border-[#fee2e2] bg-[#fef2f2] text-[#ef4444]";
  }

  return "border border-[#ffedd5] bg-[#fff7ed] text-[#ea580c]";
};

const getBookingStatusStyle = (status: BookingStatus) => {
  if (status === "Booked") {
    return "bg-purple-100 text-purple-700";
  }

  if (status === "Checked In") {
    return "border border-[#ffedd5] bg-[#fff7ed] text-[#d97706]";
  }

  return "border border-[#d1fae5] bg-[#ecfdf5] text-[#047857]";
};

const getBookingStatusLabel = (status: BookingStatus) => status;

export default function BookingsTable({
  canEdit,
  canDelete,
  bookings,
  loading,
  searchTerm,
  onSearchChange,
  bookingType,
  onBookingTypeChange,
  paymentStatus,
  onPaymentStatusChange,
  sortBy,
  onSortByChange,
  quickDateFilter,
  onQuickDateFilter,
  fromDate,
  toDate,
  today,
  onFromDateChange,
  onToDateChange,
  onClearDates,
  pagination,
  currentPage,
  onPreviousPage,
  onNextPage,
  onExport,
  onRefresh,
  onView,
  onEdit,
  setBookingToDelete,
  setIsDeleteModalOpen,
  updatingStatusId,
  onStatusUpdate,
}: BookingsTableProps) {
  const totalPages = pagination.totalPages;

  /*
   * Status eligibility must use the actual current India date.
   * Do not rely on the parent filter's `today` value for lifecycle logic.
   */
  const statusToday = getIndiaTodayValue();

  const [openStatusMenuId, setOpenStatusMenuId] = useState<number | null>(null);
  const [statusMenuPosition, setStatusMenuPosition] =
    useState<StatusMenuPosition | null>(null);

  const toggleStatusMenu = (
    event: React.MouseEvent<HTMLButtonElement>,
    bookingId: number,
  ) => {
    if (openStatusMenuId === bookingId) {
      setOpenStatusMenuId(null);
      setStatusMenuPosition(null);
      return;
    }

    const triggerRect = event.currentTarget.getBoundingClientRect();

    const menuWidth = 192;
    const estimatedMenuHeight = 112;
    const screenPadding = 16;
    const gap = 8;

    const availableBelow = window.innerHeight - triggerRect.bottom;

    const placement =
      availableBelow >= estimatedMenuHeight + gap ? "bottom" : "top";

    const left = Math.min(
      window.innerWidth - menuWidth - screenPadding,
      Math.max(screenPadding, triggerRect.right - menuWidth),
    );

    setStatusMenuPosition({
      top:
        placement === "bottom"
          ? triggerRect.bottom + gap
          : triggerRect.top - gap,
      left,
      placement,
    });

    setOpenStatusMenuId(bookingId);
  };

  useEffect(() => {
    if (openStatusMenuId === null) {
      return;
    }

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target;

      if (!(target instanceof Element)) {
        return;
      }

      const clickedTrigger = target.closest(
        '[data-booking-status-trigger="true"]',
      );

      const clickedMenu = target.closest('[data-booking-status-menu="true"]');

      /*
       * The dropdown is rendered through createPortal(document.body).
       * Treat both the trigger and the portaled menu as inside clicks.
       *
       * Previously the same ref was attached to the wrapper AND the
       * portaled menu. In an optimized production render the ref could
       * point at the wrapper, causing this mousedown listener to close
       * and unmount the portal before the menu item's click fired.
       */
      if (clickedTrigger || clickedMenu) {
        return;
      }

      setOpenStatusMenuId(null);
      setStatusMenuPosition(null);
    };

    document.addEventListener("mousedown", handleOutsideClick);

    const closePositionedMenu = () => {
      setOpenStatusMenuId(null);
      setStatusMenuPosition(null);
    };

    window.addEventListener("resize", closePositionedMenu);
    window.addEventListener("scroll", closePositionedMenu, true);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      window.removeEventListener("resize", closePositionedMenu);
      window.removeEventListener("scroll", closePositionedMenu, true);
    };
  }, [openStatusMenuId]);

  const startEntry =
    pagination.totalItems === 0
      ? 0
      : (pagination.currentPage - 1) * pagination.pageSize + 1;

  const endEntry = Math.min(
    pagination.currentPage * pagination.pageSize,
    pagination.totalItems,
  );

  const hasCustomDates = Boolean(fromDate || toDate !== today);

  const getRoomOrVenueLabel = (booking: any) => {
    const isRoomBooking = booking.type.name === "Room Booking";
    const isEventBooking = booking.type.name === "Wedding & Event Booking";
    const isPartyBooking = booking.type.name === "Party Booking";
    const isDiningBooking = booking.type.name === "Dining Booking";

    const usesRooms =
      isRoomBooking || Boolean(Number(booking.rawData.need_room || 0));

    if (usesRooms) {
      return booking.rawData.room_no
        ? booking.rawData.room_no
        : booking.rawData.rooms_count ||
            booking.rawData.rooms_required ||
            "No room recorded";
    }

    if (isPartyBooking) {
      return booking.rawData.party_venue_area || "Party venue not recorded";
    }

    if (isEventBooking) {
      return (
        booking.rawData.venue_hall ||
        booking.rawData.occasion ||
        "Venue not recorded"
      );
    }

    if (isDiningBooking) {
      return (
        booking.rawData.dining_occasion ||
        booking.rawData.occasion ||
        "Dining reservation"
      );
    }

    return booking.rawData.pool_slot || "Pool session";
  };

  return (
    <div className="flex w-full flex-col rounded-2xl border border-gray-100 bg-white shadow-sm">
      {/* Filters */}
      <div className="w-full space-y-4 border-b border-gray-100 bg-white p-4 sm:p-5">
        {/* Row 1: Search and dropdown filters */}
        <div className="grid grid-cols-1 items-center justify-between xl:grid-cols-2 gap-4">
          <div>
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
              Search
            </span>
            <div className="relative w-full">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={16}
              />

              <input
                type="text"
                value={searchTerm}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Search guest, booking ID, contact..."
                className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-4 text-sm outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
              />
            </div>
          </div>

          <div className="grid grid-cols md:grid-cols-3 gap-3">
            <div>
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
                Booking Category
              </span>

              <select
                value={bookingType}
                onChange={(event) => onBookingTypeChange(event.target.value)}
                className="w-full min-w-0 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
                aria-label="Filter room or booking type"
              >
                <option value="All">All Category</option>
                <option value="Room Booking">Room Booking</option>
                <option value="Wedding & Event Booking">
                  Wedding & Events
                </option>
                <option value="Party Booking">Party Booking</option>
              </select>
            </div>

            <div>
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
                Payment Status
              </span>

              <select
                value={paymentStatus}
                onChange={(event) => onPaymentStatusChange(event.target.value)}
                className="w-full min-w-0 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
                aria-label="Filter payment status"
              >
                <option value="All">All Payment</option>
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
                <option value="Refunded">Refunded</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
                Sort By
              </span>

              <select
                value={sortBy}
                onChange={(event) => onSortByChange(event.target.value)}
                className="w-full cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
                aria-label="Sort bookings and choose the date range field"
              >
                <option value="latestBooking">Latest Booking</option>
                <option value="latestCheckIn">Latest Check-in</option>
                <option value="latestCheckOut">Latest Check-out</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols items-start gap-4 md:grid-cols-2">
          {/* Row 3: Quick filters */}
          <div className="">
            <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
              Quick Date Filters
            </span>

            <div className="flex w-full max-w-[520px] flex-wrap items-center gap-2">
              {[
                {
                  value: "bookedToday" as const,
                  label: "Booked Today",
                },
                {
                  value: "checkInToday" as const,
                  label: "Check-ins Today",
                },
                {
                  value: "checkOutToday" as const,
                  label: "Check-outs Today",
                },
              ].map((filter) => {
                const isActive = quickDateFilter === filter.value;

                return (
                  <button
                    key={filter.value}
                    type="button"
                    onClick={() => onQuickDateFilter(filter.value)}
                    className={`rounded-lg border px-3 py-2.5 text-sm transition-colors ${
                      isActive
                        ? "border-[#0F2C23] bg-[#0F2C23] text-white shadow-sm"
                        : "border-gray-200 bg-white text-gray-600 hover:border-[#b89565] hover:text-[#0F2C23]"
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 2: One date-range filter and actions */}
          <div className="flex w-full md:w-[400px] lg:w-full flex-col items-start justify-between gap-1">
            <div className="w-full">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
                Date Range
              </span>

              <div
                className={`grid w-full items-center gap-2 md:gap-3 ${
                  hasCustomDates
                    ? "grid-cols-[minmax(0,1fr)_minmax(0,1fr)_40px]"
                    : "grid-cols-2"
                }`}
              >
                <div className="min-w-0">
                  <DatePickerField
                    label="Start Date"
                    value={fromDate}
                    max={toDate || today}
                    onChange={onFromDateChange}
                  />
                </div>

                <div className="min-w-0">
                  <DatePickerField
                    label="End Date"
                    value={toDate}
                    min={fromDate || undefined}
                    max={today}
                    onChange={onToDateChange}
                  />
                </div>

                {hasCustomDates && (
                  <button
                    type="button"
                    onClick={onClearDates}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-600 text-white transition-colors cursor-pointer"
                    title="Clear selected date range"
                    aria-label="Clear selected date range"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            </div>

            <p className="mt-0.5 text-xs text-gray-400">
              {sortBy === "latestCheckIn"
                ? "Showing bookings whose check-in date falls inside this range."
                : sortBy === "latestCheckOut"
                  ? "Showing bookings whose check-out date falls inside this range."
                  : "Showing bookings created inside this range."}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 md:gap-3">
          <button
            type="button"
            onClick={onExport}
            className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 px-4 text-sm font-medium text-white shadow-md transition-colors hover:bg-green-700 md:flex-none"
          >
            <FileSpreadsheet size={18} />
            Export Excel
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 text-sm font-medium text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60 md:flex-none"
            title="Refresh bookings"
            aria-label="Refresh bookings"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {/* Result count and compact pagination */}
      <div className="flex w-full shrink-0 items-center justify-between gap-4 bg-[#f8faf9] border-b border-gray-100 p-4 text-sm text-gray-500 sm:p-5">
        <div>
          {!loading && pagination.totalItems > 0 ? (
            <p className="whitespace-nowrap">
              Showing {startEntry} to {endEntry} of {pagination.totalItems}{" "}
              bookings
            </p>
          ) : null}
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPreviousPage}
            disabled={currentPage === 1 || loading}
            className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Previous bookings page"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="flex h-8 min-w-8 items-center justify-center rounded-lg bg-[#0F2C23] px-4 text-sm font-semibold text-white shadow-sm">
            {currentPage}
          </div>

          <button
            type="button"
            onClick={onNextPage}
            disabled={currentPage === totalPages || totalPages === 0 || loading}
            className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Next bookings page"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="relative w-full overflow-x-auto bg-white">
        {loading ? (
          <div className="py-20 text-center font-bold text-gray-400">
            Loading Bookings from Database...
          </div>
        ) : (
          <table className="w-full border-collapse">
            <thead className="sticky top-0 z-20 bg-white shadow-sm">
              <tr className="text-center">
                {tableHeaders.map((header) => (
                  <th
                    key={header.label}
                    className={`whitespace-nowrap border-b border-gray-100 bg-white/95 px-2 py-4 text-[12px] font-bold tracking-wider text-[#64748b] backdrop-blur-sm ${
                      header.label === "ACTIONS" ? "sticky right-0 z-30" : ""
                    }`}
                  >
                    {header.label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="bg-white">
              {bookings.map((booking, index) => {
                const isPaid =
                  String(booking.rawData.payment_status || "")
                    .trim()
                    .toLowerCase() === "paid";

                const storedStatus = String(
                  booking.rawData.booking_status || booking.bookingStatus || "",
                ).trim();

                const bookingStatus: BookingStatus | null = !isPaid
                  ? null
                  : storedStatus === "Checked In" ||
                      storedStatus === "Checked Out" ||
                      storedStatus === "Booked"
                    ? (storedStatus as BookingStatus)
                    : "Booked";

                const isEventBooking =
                  booking.type.name === "Wedding & Event Booking";

                const isPartyBooking = booking.type.name === "Party Booking";

                const supportsStatusLifecycle =
                  booking.type.name === "Room Booking" ||
                  isEventBooking ||
                  isPartyBooking ||
                  Boolean(Number(booking.rawData.need_room || 0));

                /*
                 * Status availability is calculated by the API using
                 * Asia/Kolkata and normalized DATE_FORMAT values.
                 * The browser no longer guesses from MySQL Date objects.
                 */
                const startDate = String(
                  booking.rawData.status_start_date || "",
                ).trim();

                const statusToday = String(
                  booking.rawData.status_today || "",
                ).trim();

                const isFutureBookedBooking =
                  bookingStatus === "Booked" &&
                  Boolean(startDate) &&
                  Boolean(statusToday) &&
                  startDate > statusToday;

                const hasMissingBookedStartDate =
                  bookingStatus === "Booked" && !startDate;

                const canManageStatus =
                  canEdit &&
                  Boolean(bookingStatus) &&
                  Number(booking.rawData.can_update_booking_status || 0) === 1;

                const isUpdatingStatus = updatingStatusId === booking.dbId;
                const roomOrVenueLabel = getRoomOrVenueLabel(booking);

                return (
                  <tr
                    key={booking.dbId ?? booking.id ?? index}
                    className="group border-b border-gray-50 text-center transition-colors last:border-none hover:bg-slate-50/50"
                  >
                    <td className="p-4 text-left align-middle">
                      <div className="flex items-center gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-[#f8fafc]">
                          <User size={18} className="text-gray-400" />
                        </div>
                        <div className="min-w-0">
                          <h2
                            className="block max-w-[120px] cursor-pointer truncate text-left text-[15px] font-bold text-[#047857] transition-colors hover:text-[#065f46]"
                            title={booking.guest.name}
                          >
                            {booking.guest.name}
                          </h2>

                          <p className="mt-0.5 truncate text-xs font-medium tracking-wide text-[#94a3b8]">
                            {booking.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Payment status */}
                    <td className="px-3 py-4 text-center align-middle">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider ${getPaymentStatusStyle(
                          booking.status,
                        )}`}
                      >
                        {booking.status}
                      </span>
                    </td>

                    {/* Booking status */}
                    <td className="whitespace-nowrap px-3 py-4 text-center text-[11px] font-bold uppercase">
                      {!bookingStatus ? (
                        <span className="text-gray-400">-</span>
                      ) : canManageStatus ? (
                        <div className="relative inline-block text-left">
                          <button
                            type="button"
                            onClick={(event) =>
                              toggleStatusMenu(event, booking.dbId)
                            }
                            disabled={isUpdatingStatus}
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 ${getBookingStatusStyle(
                              bookingStatus,
                            )} disabled:cursor-not-allowed disabled:opacity-60`}
                            data-booking-status-trigger="true"
                            aria-haspopup="menu"
                            aria-expanded={openStatusMenuId === booking.dbId}
                          >
                            {isUpdatingStatus ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : null}

                            <span>
                              {getBookingStatusLabel(
                                bookingStatus,
                              ).toUpperCase()}
                            </span>

                            {!isUpdatingStatus ? (
                              <ChevronDown
                                size={13}
                                className={`transition-transform ${
                                  openStatusMenuId === booking.dbId
                                    ? "rotate-180"
                                    : ""
                                }`}
                              />
                            ) : null}
                          </button>

                          {openStatusMenuId === booking.dbId &&
                          statusMenuPosition &&
                          !isUpdatingStatus
                            ? createPortal(
                                <div
                                  data-booking-status-menu="true"
                                  className="fixed z-50 w-48 overflow-hidden rounded-xl border border-gray-100 bg-white p-1.5 text-left shadow-xl"
                                  style={{
                                    top: statusMenuPosition.top,
                                    left: statusMenuPosition.left,
                                    transform:
                                      statusMenuPosition.placement === "top"
                                        ? "translateY(-100%)"
                                        : undefined,
                                  }}
                                  role="menu"
                                >
                                  {bookingStatus === "Booked" ? (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOpenStatusMenuId(null);
                                        setStatusMenuPosition(null);
                                        onStatusUpdate(
                                          booking.dbId,
                                          "Checked In",
                                        );
                                      }}
                                      className="w-full rounded-lg px-3 py-2.5 text-left text-xs font-semibold normal-case text-amber-700 transition-colors hover:bg-amber-50"
                                      role="menuitem"
                                    >
                                      Mark Checked In
                                    </button>
                                  ) : bookingStatus === "Checked In" ? (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setOpenStatusMenuId(null);
                                          setStatusMenuPosition(null);
                                          onStatusUpdate(
                                            booking.dbId,
                                            "Booked",
                                          );
                                        }}
                                        className="w-full rounded-lg px-3 py-2.5 text-left text-xs font-semibold normal-case text-purple-700 transition-colors hover:bg-purple-50"
                                        role="menuitem"
                                      >
                                        Revert to Booked
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => {
                                          setOpenStatusMenuId(null);
                                          setStatusMenuPosition(null);
                                          onStatusUpdate(
                                            booking.dbId,
                                            "Checked Out",
                                          );
                                        }}
                                        className="w-full rounded-lg px-3 py-2.5 text-left text-xs font-semibold normal-case text-green-700 transition-colors hover:bg-green-50"
                                        role="menuitem"
                                      >
                                        Mark Checked Out
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setOpenStatusMenuId(null);
                                        setStatusMenuPosition(null);
                                        onStatusUpdate(
                                          booking.dbId,
                                          "Checked In",
                                        );
                                      }}
                                      className="w-full rounded-lg px-3 py-2.5 text-left text-xs font-semibold normal-case text-amber-700 transition-colors hover:bg-amber-50"
                                      role="menuitem"
                                    >
                                      Revert to Checked In
                                    </button>
                                  )}
                                </div>,
                                document.body,
                              )
                            : null}
                        </div>
                      ) : (
                        <div className="inline-flex flex-col items-center gap-1">
                          <span
                            className={`inline-flex rounded-full px-3 py-1.5 ${getBookingStatusStyle(
                              bookingStatus,
                            )}`}
                          >
                            {getBookingStatusLabel(bookingStatus).toUpperCase()}
                          </span>

                          {isFutureBookedBooking && (
                            <span className="text-[9px] font-semibold normal-case text-gray-400">
                              Check-in available on{" "}
                              {formatFilterDate(startDate)}
                            </span>
                          )}

                          {hasMissingBookedStartDate && (
                            <span className="text-[9px] font-semibold normal-case text-red-400">
                              N/A
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                    {/* Room / venue */}
                    <td className="px-3 py-4 text-center align-middle">
                      <span
                        className="inline-block max-w-[120px] truncate whitespace-nowrap text-[13px] font-medium text-gray-500"
                        title={String(roomOrVenueLabel)}
                      >
                        {roomOrVenueLabel}
                      </span>
                    </td>

                    {/* Booking category */}
                    <td className="px-3 py-4 text-center align-middle">
                      <span className="whitespace-nowrap rounded-md bg-[#f1f5f9] px-3 py-1.5 text-xs font-semibold text-[#475569]">
                        {booking.type.shortName}
                      </span>
                    </td>

                    {/* Check-in */}
                    <td className="px-3 py-4 text-center align-middle">
                      <span className="whitespace-nowrap text-[13px] font-medium text-gray-500">
                        {booking.bookedOn.date}
                      </span>
                    </td>

                    {/* Check-in */}
                    <td className="px-3 py-4 text-center align-middle">
                      <span className="whitespace-nowrap text-[13px] font-medium text-gray-500">
                        {booking.checkInOut.in}
                      </span>
                    </td>

                    {/* Check-out */}
                    <td className="px-3 py-4 text-center align-middle">
                      <span className="whitespace-nowrap text-[13px] font-medium text-gray-500">
                        {booking.checkInOut.out}
                      </span>
                    </td>

                    {/* Guest contact */}
                    <td className="whitespace-nowrap px-3 py-4 align-middle">
                      <span className="text-[13px] font-medium text-gray-500">
                        {booking.guest.phone}
                      </span>
                    </td>

                    {/* Amount */}
                    <td className="px-3 py-4 text-center align-middle">
                      <p className="whitespace-nowrap text-[13px] font-bold text-[#334155]">
                        {booking.billing.due}
                      </p>
                    </td>

                    {/* Actions */}
                    <td className="sticky right-0 z-20 overflow-hidden bg-white p-4 group-hover:bg-slate-50">
                      <div className="flex items-center justify-center gap-2 text-gray-500">
                        <button
                          type="button"
                          onClick={() => onView(booking)}
                          className="cursor-pointer rounded-lg border border-gray-200 bg-white p-2 transition-all hover:border-blue-300 hover:text-blue-600"
                          title="View booking details"
                          aria-label={`View ${booking.id}`}
                        >
                          <Eye className="h-5 w-5 sm:h-4 sm:w-4" />
                        </button>

                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => onEdit(booking)}
                            className="cursor-pointer rounded-lg border border-gray-200 bg-white p-2 transition-all hover:border-yellow-300 hover:text-yellow-600"
                            title="Edit booking"
                            aria-label={`Edit ${booking.id}`}
                          >
                            <Edit2 className="h-5 w-5 sm:h-4 sm:w-4" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => {
                              setBookingToDelete(booking);
                              setIsDeleteModalOpen(true);
                            }}
                            className="cursor-pointer rounded-lg border border-gray-200 bg-white p-2 transition-all hover:border-red-300 hover:text-red-600"
                            title="Delete booking"
                            aria-label={`Delete ${booking.id}`}
                          >
                            <Trash2 className="h-5 w-5 sm:h-4 sm:w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {bookings.length === 0 && (
                <tr>
                  <td
                    colSpan={10}
                    className="bg-white py-16 text-center font-medium text-gray-400"
                  >
                    No records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Bottom pagination */}
      <div className="z-10 flex w-full shrink-0 items-center justify-center border-t border-gray-100 bg-white p-4 sm:p-5">
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPreviousPage}
            disabled={currentPage === 1 || loading}
            className="flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-600 transition-all hover:bg-gray-50 hover:text-[#0F2C23] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gray-200 disabled:hover:bg-white"
          >
            <ChevronLeft size={17} />
            Prev
          </button>

          <div className="flex h-10 min-w-10 items-center justify-center rounded-lg bg-[#0F2C23] px-4 text-sm font-semibold text-white shadow-sm">
            {currentPage}
          </div>

          <button
            type="button"
            onClick={onNextPage}
            disabled={currentPage === totalPages || totalPages === 0 || loading}
            className="flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-600 transition-all hover:bg-gray-50 hover:text-[#0F2C23] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gray-200 disabled:hover:bg-white"
          >
            Next
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}
