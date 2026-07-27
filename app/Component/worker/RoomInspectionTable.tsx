"use client";

import {
  CalendarDays,
  Eye,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";

export type RoomStatus =
  | "Booked"
  | "Checked Out";

export type CleaningStatus =
  | "-"
  | "Pending"
  | "Cleaned";

export type InspectionReport = {
  id: number;
  overallCondition: string;
  issuesData: Record<
    string,
    string
  >;
  remarks: string;
  imagePaths: string[];
};

export type WorkerRoom = {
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
  rooms: WorkerRoom[];
  loading: boolean;
  totalRooms: number;

  searchTerm: string;
  onSearchChange: (
    value: string,
  ) => void;

  roomStatus: string;
  onRoomStatusChange: (
    value: string,
  ) => void;

  cleaningStatus: string;
  onCleaningStatusChange: (
    value: string,
  ) => void;

  selectedDate: string;
  maxDate: string;
  onDateChange: (
    value: string,
  ) => void;

  onRefresh: () => void;
  onOpenRoom: (
    room: WorkerRoom,
  ) => void;
};

const tableHeaders = [
  "ROOM NO",
  "ROOM TYPE",
  "ROOM STATUS",
  "CHECK IN",
  "CHECK OUT",
  "CLEANING STATUS",
  "ACTIONS",
];

const formatSelectedDate = (
  value: string,
) => {
  const [year, month, day] =
    value.split("-").map(Number);

  if (!year || !month || !day) {
    return value;
  }

  return new Date(
    year,
    month - 1,
    day,
  ).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getRoomStatusStyle = (
  status: RoomStatus,
) => {
  if (status === "Booked") {
    return "border border-[#dbeafe] bg-[#eff6ff] text-[#2563eb]";
  }

  return "border border-[#ffedd5] bg-[#fff7ed] text-[#ea580c]";
};

const getCleaningStatusStyle = (
  status: CleaningStatus,
) => {
  if (status === "Cleaned") {
    return "border border-[#d1fae5] bg-[#ecfdf5] text-[#047857]";
  }

  if (status === "Pending") {
    return "border border-[#fee2e2] bg-[#fef2f2] text-[#ef4444]";
  }

  return "";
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
    <div className="relative flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="z-10 grid w-full shrink-0 grid-cols-1 gap-4 border-b border-gray-100 bg-white p-5 xl:grid-cols-3">
        <div className="relative min-w-0">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={16}
          />

          <input
            type="text"
            value={searchTerm}
            onChange={(event) =>
              onSearchChange(
                event.target.value,
              )
            }
            placeholder="Search Room No / Type..."
            className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-4 text-sm outline-none transition-colors focus:border-[#b89565]"
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <select
            value={roomStatus}
            onChange={(event) =>
              onRoomStatusChange(
                event.target.value,
              )
            }
            className="w-full cursor-pointer rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565]"
            aria-label="Filter room status"
          >
            <option value="All">
              All Room Status
            </option>
            <option value="Booked">
              Booked
            </option>
            <option value="Checked Out">
              Checked Out
            </option>
          </select>

          <select
            value={cleaningStatus}
            onChange={(event) =>
              onCleaningStatusChange(
                event.target.value,
              )
            }
            className="w-full cursor-pointer rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565]"
            aria-label="Filter cleaning status"
          >
            <option value="All">
              All Cleaning Status
            </option>
            <option value="-">
              Not Required
            </option>
            <option value="Pending">
              Pending
            </option>
            <option value="Cleaned">
              Cleaned
            </option>
          </select>
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="relative w-full">
            <CalendarDays
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="date"
              value={selectedDate}
              max={maxDate}
              onChange={(event) =>
                onDateChange(
                  event.target.value,
                )
              }
              className="w-full cursor-pointer rounded-lg border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565]"
              aria-label="Select inspection date"
            />
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 py-2.5 text-sm font-medium text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60"
            title="Refresh rooms"
          >
            <RefreshCw
              size={18}
              className={
                loading
                  ? "animate-spin"
                  : ""
              }
            />
            Refresh
          </button>
        </div>
      </div>

      <div className="w-full border-b border-gray-100 p-4 text-sm text-gray-500 sm:p-5">
        <p className="whitespace-nowrap">
          {(!loading && totalRooms) 
            ? `Showing ${rooms.length} of ${totalRooms} rooms`
            : ""}
        </p>
      </div>

      <div className="relative w-full overflow-auto bg-white [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300 hover:[&::-webkit-scrollbar-thumb]:bg-gray-400 [&::-webkit-scrollbar-track]:bg-gray-50">
        {loading ? (
          <div className="py-20 text-center font-bold text-gray-400">
            Loading Rooms from Database...
          </div>
        ) : (
          <table className="w-full border-collapse">
            <thead className="sticky top-0 z-20 bg-white shadow-sm">
              <tr className="text-center">
                {tableHeaders.map(
                  (header) => (
                    <th
                      key={header}
                      className={`min-w-[150px] whitespace-nowrap border-b border-gray-100 bg-white/95 p-4 text-[12px] font-bold tracking-wider text-[#64748b] backdrop-blur-sm ${
                        header ===
                        "ACTIONS"
                          ? "sticky right-0 z-30 shadow-[-4px_0_10px_rgba(0,0,0,0.02)]"
                          : ""
                      }`}
                    >
                      {header}
                    </th>
                  ),
                )}
              </tr>
            </thead>

            <tbody className="bg-white">
              {rooms.map((room) => {
                const isBooked =
                  room.roomStatus ===
                  "Booked";
                const isCleaned =
                  room.cleaningStatus ===
                  "Cleaned";

                return (
                  <tr
                    key={
                      room.roomBookingId
                    }
                    className="group border-b border-gray-50 text-center transition-colors last:border-none hover:bg-slate-50/50"
                  >
                    <td className="whitespace-nowrap p-4 text-left align-middle">
                      <div className="flex items-center gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-[#f8fafc]">
                          <Sparkles
                            size={18}
                            className="text-gray-400"
                          />
                        </div>

                        <div>
                          <p className="text-[15px] font-bold text-[#047857]">
                            Room{" "}
                            {room.roomNo}
                          </p>

                          <p className="mt-0.5 text-xs font-medium text-[#94a3b8]">
                            Floor{" "}
                            {room.floor ||
                              "-"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 text-center align-middle">
                      <span className="rounded-md bg-[#f1f5f9] px-3 py-1.5 text-xs font-semibold text-[#475569]">
                        {room.roomType}
                      </span>
                    </td>

                    <td className="p-4 text-center align-middle">
                      <span
                        className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider ${getRoomStatusStyle(
                          room.roomStatus,
                        )}`}
                      >
                        {room.roomStatus}
                      </span>
                    </td>

                    <td className="p-4 text-center align-middle">
                      <span className="text-sm font-medium text-[#475569]">
                        {room.checkIn}
                      </span>
                    </td>

                    <td className="p-4 text-center align-middle">
                      <span className="text-sm font-medium text-[#475569]">
                        {room.checkOut}
                      </span>
                    </td>

                    <td className="p-4 text-center align-middle">
                      {room.cleaningStatus ===
                      "-" ? (
                        <span className="text-sm font-semibold text-gray-400">
                          —
                        </span>
                      ) : (
                        <span
                          className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider ${getCleaningStatusStyle(
                            room.cleaningStatus,
                          )}`}
                        >
                          {
                            room.cleaningStatus
                          }
                        </span>
                      )}
                    </td>

                    <td className="sticky right-0 z-20 overflow-hidden bg-white p-4 shadow-[-4px_0_10px_rgba(0,0,0,0.02)] transition-colors group-hover:bg-slate-50">
                      {isBooked ? (
                        <span className="inline-flex min-w-[120px] items-center justify-center rounded-lg bg-[#f1f5f9] px-3 py-2 text-xs font-bold text-[#64748b]">
                          Guest Inside
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenRoom(
                              room,
                            )
                          }
                          className={`inline-flex min-w-[120px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                            isCleaned
                              ? "border border-gray-200 bg-white text-[#475569] hover:border-[#b89565] hover:text-[#0F2C23]"
                              : "bg-[#0F2C23] text-white shadow-md hover:bg-[#1a4034]"
                          }`}
                        >
                          {isCleaned && (
                            <Eye size={15} />
                          )}

                          {isCleaned
                            ? "View Report"
                            : "Inspect & Clean"}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}

              {rooms.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="bg-white py-16 text-center font-medium text-gray-400"
                  >
                    No room records found.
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