"use client";

import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

export type RoomStatus = "Booked" | "Checked In" | "Checked Out";

export type CleaningStatus = "-" | "Pending" | "Cleaned";

export type InspectionStatus = "Good" | "Issue" | "Damaged";

export type InspectionSelections = Record<string, InspectionStatus | null>;

export type InspectionReport = {
  id: number;
  overallCondition: string;
  issuesData: InspectionSelections;
  remarks: string;
  imagePaths: string[];
};

export type HousekeepingRoom = {
  roomId: number;
  roomBookingId: number;
  bookingId: number;
  roomNo: string;
  roomType: string;
  floor: string;
  checkIn: string;
  checkOut: string;
  roomStatus: RoomStatus;
  cleaningStatus: CleaningStatus;
  selectedDate: string;
  report: InspectionReport | null;
  image: string;
};

type RoomInspectionTableProps = {
  rooms: HousekeepingRoom[];
  loading: boolean;
  totalRooms: number;

  searchTerm: string;
  onSearchChange: (value: string) => void;

  roomStatus: string;
  onRoomStatusChange: (value: string) => void;

  cleaningStatus: string;
  onCleaningStatusChange: (value: string) => void;

  selectedDate: string;
  maxDate: string;
  onDateChange: (value: string) => void;

  onRefresh: () => void;

  onOpenRoom: (room: HousekeepingRoom) => void;
};

const formatPickerDate = (date: string) => {
  if (!date) {
    return "Select date";
  }

  const [year, month, day] = date.split("-").map(Number);

  if (!year || !month || !day) {
    return "Select date";
  }

  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const parseDate = (value: string) => {
  if (!value) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) {
    return null;
  }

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

function RoomInspectionDatePicker({
  value,
  max,
  onChange,
}: {
  value: string;
  max: string;
  onChange: (value: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedDate = parseDate(value);

  const fallbackDate = parseDate(max) || new Date();

  const [isOpen, setIsOpen] = useState(false);

  const [viewDate, setViewDate] = useState(
    selectedDate
      ? new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
      : new Date(fallbackDate.getFullYear(), fallbackDate.getMonth(), 1),
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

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
    if (!selectedDate) {
      return;
    }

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

    return Array.from(
      {
        length: 42,
      },
      (_, index) => {
        const date = new Date(gridStart);

        date.setDate(gridStart.getDate() + index);

        return date;
      },
    );
  }, [viewDate]);

  const maxDate = parseDate(max);

  const isDisabled = (date: Date) => {
    if (!maxDate) {
      return false;
    }

    const normalized = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    );

    return normalized > maxDate;
  };

  const changeMonth = (offset: number) => {
    setViewDate(
      (previous) =>
        new Date(previous.getFullYear(), previous.getMonth() + offset, 1),
    );
  };

  const isNextMonthDisabled = maxDate
    ? new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1) >
      new Date(maxDate.getFullYear(), maxDate.getMonth(), 1)
    : false;

  return (
    <div ref={containerRef} className="relative z-40 min-w-0">
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        className={`flex w-full min-w-0 items-center gap-3 rounded-lg border bg-white px-3 py-2.5 text-left text-sm transition-colors ${
          isOpen
            ? "border-[#b89565] ring-2 ring-[#b89565]/10"
            : "border-gray-200 hover:border-[#b89565]"
        }`}
        aria-expanded={isOpen}
        aria-label="Select inspection date"
      >
        <CalendarDays size={17} className="shrink-0 text-[#b89565]" />

        <span className="min-w-0 flex-1 truncate font-medium text-gray-700">
          {formatPickerDate(value)}
        </span>

        <ChevronDown
          size={15}
          className={`shrink-0 text-gray-400 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full z-[100] mt-2 w-[290px] max-w-[calc(100vw-2rem)] rounded-2xl border border-gray-100 bg-white p-4 shadow-2xl">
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
              disabled={isNextMonthDisabled}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:bg-gray-50 hover:text-[#0F2C23] disabled:cursor-not-allowed disabled:opacity-30"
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
                const todayValue = max || toDateValue(new Date());

                onChange(todayValue);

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

const tableHeaders = [
  "ROOM NO",
  "ROOM TYPE",
  "ROOM STATUS",
  "CHECK IN",
  "CHECK OUT",
  "CLEANING STATUS",
  "ACTIONS",
];

const getRoomStatusStyle = (status: RoomStatus) => {
  if (status === "Booked") {
    return "border border-blue-100 bg-blue-50 text-blue-700";
  }

  if (status === "Checked In") {
    return "border border-emerald-100 bg-emerald-50 text-emerald-700";
  }

  return "border border-orange-100 bg-orange-50 text-orange-700";
};

const getCleaningStatusStyle = (status: CleaningStatus) => {
  if (status === "Cleaned") {
    return "border border-emerald-100 bg-emerald-50 text-emerald-700";
  }

  if (status === "Pending") {
    return "border border-red-100 bg-red-50 text-red-600";
  }

  return "border border-gray-100 bg-gray-50 text-gray-400";
};

export default function RoomInspectionTable({
  rooms,
  loading,
  totalRooms,
  searchTerm,
  onSearchChange,
  roomStatus,
  onRoomStatusChange,
  cleaningStatus,
  onCleaningStatusChange,
  selectedDate,
  maxDate,
  onDateChange,
  onRefresh,
  onOpenRoom,
}: RoomInspectionTableProps) {
  return (
    <div className="relative flex w-full min-w-0 flex-col rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="relative z-30 grid w-full grid-cols-1 gap-4 rounded-t-2xl border-b border-gray-100 bg-white p-4 sm:p-5 xl:grid-cols-[minmax(260px,1.2fr)_minmax(0,2fr)_auto] xl:items-end">
        <div>
          <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
            Search
          </span>

          <div className="relative w-full">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search room number or type..."
              className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-4 text-sm outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
              Inspection Date
            </span>

            <RoomInspectionDatePicker
              value={selectedDate}
              max={maxDate}
              onChange={onDateChange}
            />
          </div>

          <div>
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
              Room Status
            </span>

            <select
              value={roomStatus}
              onChange={(event) => onRoomStatusChange(event.target.value)}
              className="w-full min-w-0 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
              aria-label="Filter room status"
            >
              <option value="All">All Room Status</option>

              <option value="Booked">Booked</option>

              <option value="Checked In">Checked In</option>

              <option value="Checked Out">Checked Out</option>
            </select>
          </div>

          <div>
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
              Cleaning Status
            </span>

            <select
              value={cleaningStatus}
              onChange={(event) => onCleaningStatusChange(event.target.value)}
              className="w-full min-w-0 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
              aria-label="Filter cleaning status"
            >
              <option value="All">All Cleaning Status</option>

              <option value="-">Not Required</option>

              <option value="Pending">Pending</option>

              <option value="Cleaned">Cleaned</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="mb-0.5 flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 text-sm font-medium text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
            aria-label="Refresh room inspections"
            title="Refresh room inspections"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      <div className="flex w-full shrink-0 items-center border-b border-gray-100 p-4 text-sm text-gray-500 sm:p-5">
        {(!loading && totalRooms > 0) && (
          <p className="whitespace-nowrap">
            Showing {rooms.length} of {totalRooms} rooms
          </p>
        )}
      </div>

      <div className="relative w-full overflow-auto rounded-b-2xl bg-white [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300 hover:[&::-webkit-scrollbar-thumb]:bg-gray-400 [&::-webkit-scrollbar-track]:bg-gray-50">
        {loading ? (
          <div className="flex min-h-80 flex-col items-center justify-center text-gray-400">
            <Loader2 size={28} className="mb-3 animate-spin text-[#0F2C23]" />

            <p className="font-bold">Loading room inspections...</p>
          </div>
        ) : (
          <table className="w-full min-w-[1050px] border-collapse">
            <thead className="sticky top-0 z-20 bg-white shadow-sm">
              <tr className="text-center">
                {tableHeaders.map((header) => (
                  <th
                    key={header}
                    className={`min-w-[145px] whitespace-nowrap border-b border-gray-100 bg-white/95 p-4 text-[11px] font-bold uppercase tracking-wider text-[#64748b] backdrop-blur-sm ${
                      header === "ROOM NO" ? "text-left" : "text-center"
                    } ${
                      header === "ACTIONS"
                        ? "sticky right-0 z-30 shadow-[-4px_0_10px_rgba(0,0,0,0.03)]"
                        : ""
                    }`}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="bg-white">
              {rooms.map((room) => {
                const isCheckedIn = room.roomStatus === "Checked In";

                const isCheckedOut = room.roomStatus === "Checked Out";

                const isCleaned = room.cleaningStatus === "Cleaned";

                return (
                  <tr
                    key={room.roomBookingId}
                    className="group border-b border-gray-50 text-center transition-colors last:border-none hover:bg-slate-50/60"
                  >
                    <td className="whitespace-nowrap p-4 text-left align-middle">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E6F0ED] text-[#0F2C23]">
                          <Sparkles size={17} />
                        </div>

                        <div>
                          <p className="text-sm font-bold text-[#0F2C23]">
                            Room {room.roomNo}
                          </p>

                          <p className="mt-1 text-xs font-medium text-gray-400">
                            Floor {room.floor || "—"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 text-center align-middle">
                      <span className="rounded-md bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                        {room.roomType}
                      </span>
                    </td>

                    <td className="p-4 text-center align-middle">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider ${getRoomStatusStyle(
                          room.roomStatus,
                        )}`}
                      >
                        {room.roomStatus}
                      </span>
                    </td>

                    <td className="p-4 text-center align-middle">
                      <span className="text-sm font-medium text-slate-600">
                        {room.checkIn || "—"}
                      </span>
                    </td>

                    <td className="p-4 text-center align-middle">
                      <span className="text-sm font-medium text-slate-600">
                        {room.checkOut || "—"}
                      </span>
                    </td>

                    <td className="p-4 text-center align-middle">
                      {room.cleaningStatus === "-" ? (
                        <span className="text-sm font-semibold text-gray-400">
                          —
                        </span>
                      ) : (
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider ${getCleaningStatusStyle(
                            room.cleaningStatus,
                          )}`}
                        >
                          {room.cleaningStatus}
                        </span>
                      )}
                    </td>

                    <td className="sticky right-0 z-20 bg-white p-4 text-center align-middle shadow-[-4px_0_10px_rgba(0,0,0,0.03)] transition-colors group-hover:bg-slate-50">
                      {!isCheckedOut ? (
                        <span className="inline-flex min-w-[125px] items-center justify-center rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-500">
                          {isCheckedIn ? "Guest Inside" : "Awaiting Check-In"}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onOpenRoom(room)}
                          className={`inline-flex min-w-[125px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                            isCleaned
                              ? "border border-gray-200 bg-white text-slate-600 hover:border-[#b89565] hover:text-[#0F2C23]"
                              : "bg-[#0F2C23] text-white shadow-md hover:bg-[#1a4034]"
                          }`}
                        >
                          {isCleaned && <Eye className="h-5 w-5 sm:h-4 sm:w-4" />}

                          {isCleaned ? "View Report" : "Inspect & Clean"}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}

              {rooms.length === 0 && (
                <tr>
                  <td colSpan={7} className="bg-white py-16 text-center">
                    <Sparkles
                      size={34}
                      className="mx-auto mb-3 text-gray-300"
                    />

                    <p className="font-bold text-gray-500">
                      No room records found
                    </p>

                    <p className="mt-1 text-sm text-gray-400">
                      Change the date or selected filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}