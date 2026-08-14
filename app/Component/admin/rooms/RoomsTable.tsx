"use client";

import type { ChangeEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Edit2,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";

type RoomStatus =
  | "Active"
  | "Maintenance"
  | "Inactive";

type Room = {
  id: number | string;
  room_name?: string;
  room_no?: string | number;
  room_type?: string;
  floor?: number | string | null;
  max_adults?: number | string;
  max_children?: number | string;
  description?: string;
  cover_image?: string;
  price?: number | string;
  status?: RoomStatus | "" | null;
};

type Pagination = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

type RoomsTableProps = {
  canEdit: boolean;
  canDelete: boolean;
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  filterType: string;
  filterStatus: string;
  handleTypeFilterChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  handleStatusFilterChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  isLoading: boolean;
  startEntry: number;
  endEntry: number;
  pagination: Pagination;
  currentPage: number;
  totalPages: number;
  handlePrevPage: () => void;
  handleNextPage: () => void;
  paginatedRooms: Room[];
  handleRefresh: () => void;
  openViewModal: (room: Room) => void;
  openEditModal: (room: Room) => void;
  setRoomToDelete: (room: Room | null) => void;
  setIsDeleteModalOpen: (value: boolean) => void;
};

const normalizeRoomStatus = (
  value: unknown,
): RoomStatus => {
  const normalized = String(value || "")
    .trim()
    .toLowerCase();

  if (normalized === "maintenance") {
    return "Maintenance";
  }

  if (normalized === "inactive") {
    return "Inactive";
  }

  return "Active";
};

const formatFloor = (value: unknown) => {
  if (
    value === null ||
    value === undefined ||
    String(value).trim() === ""
  ) {
    return "—";
  }

  const floor = String(value).trim().toLowerCase();

  if (floor === "0") {
    return "Ground";
  }

  if (floor === "1") {
    return "1st Floor";
  }

  if (floor === "2") {
    return "2nd Floor";
  }

  if (floor === "3") {
    return "3rd Floor";
  }

  return String(value).trim();
};

const roomStatusStyles: Record<
  RoomStatus,
  {
    label: string;
    className: string;
  }
> = {
  Active: {
    label: "Active",
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  Maintenance: {
    label: "Maintenance",
    className:
      "border-amber-200 bg-amber-50 text-amber-700",
  },
  Inactive: {
    label: "Inactive",
    className:
      "border-gray-200 bg-gray-100 text-gray-600",
  },
};

const tableHeaders = [
  { label: "ROOM", },
  { label: "ROOM NO.", },
  { label: "TYPE", },
  { label: "FLOOR", },
  { label: "CAPACITY", },
  { label: "PRICE / NIGHT", },
  { label: "STATUS", },
  { label: "ACTIONS", },
];

export default function RoomsTable({
  canEdit,
  canDelete,
  searchTerm,
  setSearchTerm,
  filterType,
  filterStatus,
  handleTypeFilterChange,
  handleStatusFilterChange,
  isLoading,
  startEntry,
  endEntry,
  pagination,
  currentPage,
  totalPages,
  handlePrevPage,
  handleNextPage,
  paginatedRooms,
  handleRefresh,
  openViewModal,
  openEditModal,
  setRoomToDelete,
  setIsDeleteModalOpen,
}: RoomsTableProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col w-full min-w-0 overflow-hidden relative">
      <div className="grid w-full grid-cols-1 gap-4 border-b border-gray-100 bg-white p-4 sm:p-5 lg:grid-cols-[minmax(260px,1.2fr)_minmax(0,1.5fr)_auto] lg:items-end">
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
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search room or room number..."
              className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-4 text-sm outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
              Room Type
            </span>

            <select
              value={filterType}
              onChange={handleTypeFilterChange}
              className="w-full min-w-0 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10 sm:px-4"
              aria-label="Filter room type"
            >
              <option value="All">All Types</option>
              <option value="Deluxe Room">Deluxe Room</option>
              <option value="Premium Room">Premium Room</option>
              <option value="Suite">Suite</option>
              <option value="Cottage">Cottage</option>
            </select>
          </div>

          <div>
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
              Room Status
            </span>

            <select
              value={filterStatus}
              onChange={handleStatusFilterChange}
              className="w-full min-w-0 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10 sm:px-4"
              aria-label="Filter room status"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isLoading}
            className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 text-sm font-medium text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
            title="Refresh rooms"
            aria-label="Refresh rooms"
          >
            <RefreshCw
              size={18}
              className={isLoading ? "animate-spin" : ""}
            />

            Refresh
          </button>
        </div>
      </div>

      <div className="shrink-0 w-full flex items-center justify-between gap-4 bg-[#f8faf9] border-t border-gray-100 text-sm text-gray-500 p-4 sm:p-5">
        <div>
          {!isLoading && (
            <p className="whitespace-nowrap">
              Showing {startEntry} to {endEntry} of {pagination.totalItems}{" "}
              rooms
            </p>
          )}
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            onClick={handlePrevPage}
            disabled={currentPage === 1}
            className="w-8 h-8 flex items-center justify-center rounded border border-gray-200 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Previous page"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="h-8 min-w-8 px-4 flex items-center justify-center rounded-lg bg-[#0F2C23] text-white text-sm font-semibold shadow-sm">
            {currentPage}
          </div>

          <button
            onClick={handleNextPage}
            disabled={currentPage === totalPages || totalPages === 0}
            className="w-8 h-8 flex items-center justify-center rounded border border-gray-200 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label="Next page"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="w-full overflow-auto bg-white relative [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-50 [&::-webkit-scrollbar-thumb]:bg-gray-300 hover:[&::-webkit-scrollbar-thumb]:bg-gray-400 [&::-webkit-scrollbar-thumb]:rounded-full">
        {isLoading ? (
          <div className="py-20 text-center text-gray-400">
            <Loader2
              size={26}
              className="animate-spin mx-auto mb-3 text-[#0F2C23]"
            />
            <p className="font-bold">Loading Rooms from Database...</p>
          </div>
        ) : (
          <table className="w-full border-collapse">
            <thead className="sticky top-0 z-20 bg-white shadow-sm">
              <tr className="text-center">
                {tableHeaders.map((header) => (
                  <th
                    key={header.label}
                    className={`px-3 py-4 text-[12px] font-bold text-[#64748b] tracking-wider border-b border-gray-100 whitespace-nowrap bg-white/95 backdrop-blur-sm ${
                      header.label === "ACTIONS"
                        ? "sticky right-0 z-30"
                        : ""
                    }`}
                  >
                    {header.label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="bg-white">
              {paginatedRooms.map((room) => {
                const adults = Math.max(
                  Number.parseInt(String(room.max_adults ?? 0), 10) || 0,
                  0,
                );

                const children = Math.max(
                  Number.parseInt(String(room.max_children ?? 0), 10) || 0,
                  0,
                );

                const plainDescription = String(room.description || "")
                  .replace(/<[^>]+>/g, " ")
                  .replace(/&nbsp;/gi, " ")
                  .replace(/&amp;/gi, "&")
                  .replace(/&quot;/gi, '"')
                  .replace(/&#39;/gi, "'")
                  .replace(/&lt;/gi, "<")
                  .replace(/&gt;/gi, ">")
                  .replace(/&#(\d+);/g, (_, code) =>
                    String.fromCharCode(Number(code)),
                  )
                  .replace(/&#x([0-9a-f]+);/gi, (_, code) =>
                    String.fromCharCode(parseInt(code, 16)),
                  )
                  .replace(/\s+/g, " ")
                  .trim();

                const normalizedStatus =
                  normalizeRoomStatus(room.status);

                const statusStyle =
                  roomStatusStyles[normalizedStatus];

                return (
                  <tr
                    key={room.id}
                    className="hover:bg-slate-50/50 transition-colors group border-b border-gray-50 last:border-none"
                  >
                    <td className="px-3 py-4 align-middle whitespace-nowrap text-left">
                      <div className="flex items-center gap-4">
                        <img
                          src={
                            room.cover_image ||
                            "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=150&q=80"
                          }
                          alt={room.room_name || "Room"}
                          className="w-24 h-16 rounded-lg object-cover shadow-sm bg-gray-100 shrink-0"
                        />

                        <div className="min-w-0">
                          <h3 className="text-[15px] font-bold text-[#047857]">
                            {room.room_name}
                          </h3>

                          <div
                            className="
                              mt-0.5 max-w-[120px] truncate
                              text-xs font-medium text-[#94a3b8]
                              [&_p]:inline
                              [&_p]:m-0
                              [&_div]:inline
                              [&_strong]:font-bold
                              [&_b]:font-bold
                              [&_em]:italic
                              [&_i]:italic
                              [&_u]:underline
                              [&_s]:line-through
                              [&_span]:inline
                            "
                            title={plainDescription || "No description"}
                            dangerouslySetInnerHTML={{
                              __html: room.description || "No description",
                            }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-4 align-middle text-center whitespace-nowrap">
                      <span className="text-[13px] font-bold text-gray-500">
                        {room.room_no}
                      </span>
                    </td>

                    <td className="px-3 py-4 align-middle text-center whitespace-nowrap">
                      <span className="bg-[#f1f5f9] text-[#475569] text-[12px] font-semibold px-3 py-1.5 rounded-md">
                        {room.room_type}
                      </span>
                    </td>

                    <td className="px-3 py-4 align-middle text-center whitespace-nowrap">
                      <span className="text-[13px] font-medium text-[#64748b]">
                        {formatFloor(room.floor)}
                      </span>
                    </td>

                    <td className="px-3 py-4 align-middle text-center whitespace-nowrap">
                      <div className="flex flex-col items-center gap-1">
                        <span className="text-[13px] font-semibold text-[#475569]">
                          Adults: {adults}
                        </span>

                        {children > 0 && (
                          <span className="text-[12px] font-medium text-[#94a3b8]">
                            Kids: {children}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-3 py-4 align-middle text-center whitespace-nowrap">
                      <span className="text-[14px] font-bold text-[#334155]">
                        ₹ {Number(room.price || 0).toLocaleString("en-IN")}
                      </span>
                    </td>

                    <td className="px-3 py-4 align-middle text-center whitespace-nowrap">
                      <span
                        className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${statusStyle.className}`}
                      >
                        {statusStyle.label}
                      </span>
                    </td>

                    <td className="px-3 py-4 sticky right-0 bg-white group-hover:bg-slate-50 z-20 transition-colors">
                      <div className="flex justify-center items-center gap-2 text-gray-500">
                        <button
                          onClick={() => openViewModal(room)}
                          className="p-2 rounded-lg border border-gray-200 hover:border-blue-300 hover:text-blue-600 transition-all bg-white cursor-pointer"
                          aria-label={`View ${room.room_name}`}
                          title="View room"
                        >
                          <Eye className="h-5 w-5 sm:h-4 sm:w-4" />
                        </button>

                        {canEdit && (
                          <button
                            onClick={() => openEditModal(room)}
                            className="p-2 rounded-lg border border-gray-200 hover:border-yellow-300 hover:text-yellow-600 transition-all bg-white cursor-pointer"
                            aria-label={`Edit ${room.room_name}`}
                            title="Edit room"
                          >
                            <Edit2 className="h-5 w-5 sm:h-4 sm:w-4" />
                          </button>
                        )}

                        {canDelete && (
                          <button
                            onClick={() => {
                              setRoomToDelete(room);
                              setIsDeleteModalOpen(true);
                            }}
                            className="p-2 rounded-lg border border-gray-200 hover:border-red-300 hover:text-red-600 transition-all bg-white cursor-pointer"
                            aria-label={`Delete ${room.room_name}`}
                            title="Delete room"
                          >
                            <Trash2 className="h-5 w-5 sm:h-4 sm:w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {paginatedRooms.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="py-16 text-center text-gray-400 font-medium bg-white"
                  >
                    No rooms found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <div className="p-4 sm:p-5 border-t border-gray-100 flex items-center justify-center bg-white z-10 shrink-0 w-full">
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={handlePrevPage}
            disabled={currentPage === 1}
            className="h-10 px-4 flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white text-sm font-semibold text-gray-600 hover:bg-gray-50 hover:text-[#0F2C23] transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:border-gray-200"
          >
            <ChevronLeft size={17} />
            Prev
          </button>

          <div className="h-10 min-w-10 px-4 flex items-center justify-center rounded-lg bg-[#0F2C23] text-white text-sm font-semibold shadow-sm">
            {currentPage}
          </div>

          <button
            onClick={handleNextPage}
            disabled={currentPage === totalPages || totalPages === 0}
            className="h-10 px-4 flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white text-sm font-semibold text-gray-600 hover:bg-gray-50 hover:text-[#0F2C23] transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:border-gray-200"
          >
            Next
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}