"use client";

import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Lock,
  RefreshCw,
  Search,
  User,
} from "lucide-react";

type Pagination = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

type InspectionRoom = {
  id: number;
  roomBookingId: number;
  roomNo: string;
  type: string;
  guest: string;
  guestId: string;
  rawBookingId: number;
  checkin: string;
  checkout: string;
  bookingStatus: "Booked" | "Checked Out";
  cleaningStatus:
    | "Cleaned"
    | "Pending"
    | "-";
  condition?: string;
  inspectionId?: number | null;
  issuesData?: unknown;
  remarks?: string;
  imagePaths?: unknown;
  inspectDate?: string;
  img?: string;
};

type InspectionsTableProps = {
  searchTerm: string;
  onSearchChange: (value: string) => void;

  roomTypeFilter: string;
  onRoomTypeChange: (value: string) => void;

  bookingStatusFilter: string;
  onBookingStatusChange: (value: string) => void;

  cleaningStatusFilter: string;
  onCleaningStatusChange: (value: string) => void;

  loading: boolean;
  roomsData: InspectionRoom[];

  pagination: Pagination;
  currentPage: number;
  totalPages: number;
  startEntry: number;
  endEntry: number;

  onPrevPage: () => void;
  onNextPage: () => void;
  onRefresh: () => void;
  onViewReport: (room: InspectionRoom) => void;
};

const tableHeaders = [
  "GUEST / BOOKING",
  "STATUS",
  "CLEANING STATUS",
  "ROOM NO",
  "ROOM TYPE",
  "CHECK IN",
  "CHECK OUT",
  "ACTIONS",
];

export default function InspectionsTable({
  searchTerm,
  onSearchChange,
  roomTypeFilter,
  onRoomTypeChange,
  bookingStatusFilter,
  onBookingStatusChange,
  cleaningStatusFilter,
  onCleaningStatusChange,
  loading,
  roomsData,
  pagination,
  currentPage,
  totalPages,
  startEntry,
  endEntry,
  onPrevPage,
  onNextPage,
  onRefresh,
  onViewReport,
}: InspectionsTableProps) {
  return (
    <div className="relative flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      {/* Filters */}
      <div className="grid w-full grid-cols-1 gap-4 border-b border-gray-100 bg-white p-4 sm:p-5 xl:grid-cols-[minmax(260px,1.2fr)_minmax(0,2fr)_auto] xl:items-end">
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
              onChange={(event) =>
                onSearchChange(event.target.value)
              }
              placeholder="Search guest, booking ID, room..."
              className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-4 text-sm outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
              Room Type
            </span>

            <select
              value={roomTypeFilter}
              onChange={(event) =>
                onRoomTypeChange(event.target.value)
              }
              className="w-full min-w-0 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
              aria-label="Filter room type"
            >
              <option value="All">All Rooms</option>
              <option value="Deluxe Room">
                Deluxe Room
              </option>
              <option value="Premium Room">
                Premium Room
              </option>
              <option value="Suite">Suite</option>
              <option value="Cottage">Cottage</option>
            </select>
          </div>

          <div>
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
              Status
            </span>

            <select
              value={bookingStatusFilter}
              onChange={(event) =>
                onBookingStatusChange(
                  event.target.value,
                )
              }
              className="w-full min-w-0 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
              aria-label="Filter booking status"
            >
              <option value="All">All Status</option>
              <option value="Booked">Booked</option>
              <option value="Checked Out">
                Checked Out
              </option>
            </select>
          </div>

          <div>
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
              Cleaning Status
            </span>

            <select
              value={cleaningStatusFilter}
              onChange={(event) =>
                onCleaningStatusChange(
                  event.target.value,
                )
              }
              className="w-full min-w-0 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
              aria-label="Filter cleaning status"
            >
              <option value="All">
                All Cleaning Status
              </option>
              <option value="Cleaned">Cleaned</option>
              <option value="Pending">Pending</option>
              <option value="Not Required">
                Not Required
              </option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="flex h-10 flex-1 mb-0.5 items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 text-sm font-medium text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
            title="Refresh inspections"
            aria-label="Refresh inspections"
          >
            <RefreshCw
              size={18}
              className={
                loading ? "animate-spin" : ""
              }
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Result count and compact pagination */}
      <div className="flex w-full shrink-0 items-center justify-between gap-4 border-b border-gray-100 p-4 text-sm text-gray-500 sm:p-5">
        <div>
          {!loading && pagination.totalItems > 0 ? (
            <p className="whitespace-nowrap">
              Showing {startEntry} to {endEntry} of{" "}
              {pagination.totalItems} rooms
            </p>
          ) : null}
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPrevPage}
            disabled={currentPage === 1}
            className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Previous page"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="flex h-8 min-w-8 items-center justify-center rounded-lg bg-[#0F2C23] px-4 text-sm font-semibold text-white shadow-sm">
            {currentPage}
          </div>

          <button
            type="button"
            onClick={onNextPage}
            disabled={
              currentPage === totalPages ||
              totalPages === 0
            }
            className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Next page"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="relative w-full overflow-auto bg-white [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-50 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300 hover:[&::-webkit-scrollbar-thumb]:bg-gray-400">
        {loading ? (
          <div className="py-20 text-center font-bold text-gray-400">
            Loading Inspections from Database...
          </div>
        ) : (
          <table className="w-full border-collapse">
            <thead className="sticky top-0 z-20 bg-white shadow-sm">
              <tr className="text-center">
                {tableHeaders.map((header) => (
                  <th
                    key={header}
                    className={`whitespace-nowrap border-b border-gray-100 bg-white/95 px-3 py-4 text-[12px] font-bold tracking-wider text-[#64748b] backdrop-blur-sm ${
                      header === "GUEST / BOOKING"
                        ? "text-left"
                        : "text-center"
                    } ${
                      header === "ACTIONS"
                        ? "sticky right-0 z-30 bg-white shadow-[-4px_0_10px_rgba(0,0,0,0.02)]"
                        : ""
                    }`}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="bg-white">
              {roomsData.map((room, index) => (
                <tr
                  key={`${room.rawBookingId}-${room.id}-${room.roomBookingId}-${index}`}
                  className="group border-b border-gray-50 transition-colors last:border-none hover:bg-slate-50/50"
                >
                  {/* Guest name and booking ID */}
                  <td className="whitespace-nowrap px-4 py-4 text-left align-middle">
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-[#f8fafc]">
                        <User
                          size={18}
                          className="text-gray-400"
                        />
                      </div>

                      <div className="min-w-0">
                        <h3
                          className="block max-w-[150px] truncate text-[15px] font-bold text-[#047857]"
                          title={
                            room.guest &&
                            room.guest !== "-"
                              ? room.guest
                              : "No Guest"
                          }
                        >
                          {room.guest &&
                          room.guest !== "-"
                            ? room.guest
                            : "No Guest"}
                        </h3>

                        <p className="mt-0.5 truncate text-xs font-medium tracking-wide text-[#94a3b8]">
                          {room.guestId || "-"}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Booking status */}
                  <td className="whitespace-nowrap px-3 py-4 text-center align-middle">
                    <span
                      className={`rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider ${
                        room.bookingStatus ===
                        "Checked Out"
                          ? "border-orange-100 bg-orange-50 text-orange-600"
                          : "border-purple-100 bg-purple-50 text-purple-600"
                      }`}
                    >
                      {room.bookingStatus}
                    </span>
                  </td>

                  {/* Cleaning status */}
                  <td className="whitespace-nowrap px-3 py-4 text-center align-middle">
                    <span
                      className={`rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider ${
                        room.cleaningStatus === "Cleaned"
                          ? "border-[#d1fae5] bg-[#ecfdf5] text-[#047857]"
                          : room.cleaningStatus ===
                              "Pending"
                            ? "border-[#fee2e2] bg-[#fef2f2] text-[#ef4444]"
                            : "border-gray-200 bg-gray-100 text-gray-500"
                      }`}
                    >
                      {room.cleaningStatus}
                    </span>
                  </td>

                  {/* Room number */}
                  <td className="whitespace-nowrap px-3 py-4 text-center align-middle">
                    <span className="text-[14px] font-semibold text-[#334155]">
                      {room.roomNo
                        ? `Room ${room.roomNo}`
                        : "-"}
                    </span>
                  </td>

                  {/* Room type */}
                  <td className="whitespace-nowrap px-3 py-4 text-center align-middle">
                    <span className="rounded-md bg-[#f1f5f9] px-3 py-1.5 text-[12px] font-semibold text-[#475569]">
                      {room.type || "-"}
                    </span>
                  </td>

                  {/* Check-in */}
                  <td className="whitespace-nowrap px-3 py-4 text-center align-middle">
                    <span className="text-[12.5px] font-medium text-[#475569]">
                      {room.checkin || "-"}
                    </span>
                  </td>

                  {/* Check-out */}
                  <td className="whitespace-nowrap px-3 py-4 text-center align-middle">
                    <span className="text-[12.5px] font-medium text-[#475569]">
                      {room.checkout || "-"}
                    </span>
                  </td>

                  {/* Sticky actions */}
                  <td className="sticky right-0 z-20 whitespace-nowrap bg-white text-[11px] p-4 text-center align-middle transition-colors group-hover:bg-slate-50">
                    <div className="flex items-center justify-center">
                      {room.cleaningStatus === "Cleaned" ? (
                        <button
                          type="button"
                          onClick={() =>
                            onViewReport(room)
                          }
                          className="flex items-center justify-center gap-1 border border-gray-200 bg-[#0F2C23] px-4 py-2 rounded-lg shadow-sm transition-all text-white hover:bg-[#1a4034]"
                        >
                          <Eye
                            size={15}
                          />

                          <span className="font-medium">View Report</span>
                        </button>
                      ) : room.cleaningStatus === "-" ? (
                        <button
                          type="button"
                          disabled
                          className="flex cursor-not-allowed items-center justify-center gap-1 rounded-lg border border-purple-100 bg-purple-50 px-4 py-2 text-purple-500"
                        >
                          <Lock
                            size={15}
                          />

                          <span className="font-medium">Guest Inside</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="cursor-not-allowed rounded-lg border border-gray-200 bg-gray-100 px-4 py-2 text-gray-400"
                        >
                          <span className="font-medium">No Report</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {roomsData.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="bg-white py-16 text-center font-medium text-gray-400"
                  >
                    No inspection records found.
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
            onClick={onPrevPage}
            disabled={currentPage === 1}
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
            disabled={
              currentPage === totalPages ||
              totalPages === 0
            }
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