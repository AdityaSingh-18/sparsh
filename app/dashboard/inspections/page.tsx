"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  RefreshCw,
  Search,
  User,
  Wrench,
  Eye,
  Lock,
} from "lucide-react";

import InspectionModal from "../../Component/admin/inspections/InspectionModal";

export default function InspectionsTable() {
  const [showModal, setShowModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [roomsData, setRoomsData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [inspectionStats, setInspectionStats] = useState({
    totalRooms: 0,
    pendingCleaning: 0,
    cleanedToday: 0,
    readyForCheckIn: 0,
    needsAttention: 0,
  });

  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 20,
    totalItems: 0,
    totalPages: 0,
  });

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setCurrentPage(1);
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [searchTerm]);

  const fetchInspections = useCallback(async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams({
        page: currentPage.toString(),
        status: statusFilter,
      });

      if (debouncedSearch) {
        params.set("search", debouncedSearch);
      }

      const res = await fetch(`/api/inspections?${params.toString()}`, {
        cache: "no-store",
      });
      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.error || "Failed to load inspections");
      }

      setRoomsData(result.data || []);
      setInspectionStats(
        result.stats || {
          totalRooms: 0,
          pendingCleaning: 0,
          cleanedToday: 0,
          readyForCheckIn: 0,
          needsAttention: 0,
        },
      );
      setPagination(
        result.pagination || {
          currentPage: 1,
          pageSize: 20,
          totalItems: 0,
          totalPages: 0,
        },
      );

      if (
        result.pagination?.currentPage &&
        result.pagination.currentPage !== currentPage
      ) {
        setCurrentPage(result.pagination.currentPage);
      }
    } catch (error) {
      console.error("Error loading inspections data:", error);
      setRoomsData([]);
    } finally {
      setLoading(false);
    }
  }, [currentPage, statusFilter, debouncedSearch]);

  useEffect(() => {
    fetchInspections();
  }, [fetchInspections, refreshKey]);

  const totalPages = pagination.totalPages;

  const startEntry =
    pagination.totalItems === 0
      ? 0
      : (pagination.currentPage - 1) * pagination.pageSize + 1;

  const endEntry = Math.min(
    pagination.currentPage * pagination.pageSize,
    pagination.totalItems,
  );

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  };

  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  const handleStatusChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(event.target.value);
    setCurrentPage(1);
  };

  const openInspectionModal = (room: any) => {
    setSelectedRoom(room);
    setShowModal(true);
  };

  const closeInspectionModal = () => {
    setShowModal(false);
    setSelectedRoom(null);
    setRefreshKey((prev) => prev + 1);
  };

  const stats = [
    {
      title: "Total Rooms",
      value: inspectionStats.totalRooms.toString(),
      icon: Building2,
    },
    {
      title: "Pending Cleaning",
      value: inspectionStats.pendingCleaning.toString(),
      icon: Clock,
    },
    {
      title: "Cleaned Today",
      value: inspectionStats.cleanedToday.toString(),
      icon: ClipboardCheck,
    },
    {
      title: "Ready for Check-in",
      value: inspectionStats.readyForCheckIn.toString(),
      icon: CheckCircle,
    },
    {
      title: "Needs Attention",
      value: inspectionStats.needsAttention.toString(),
      icon: Wrench,
    },
  ];

  const tableHeaders = [
    { label: "GUEST DETAILS", align: "text-left" },
    { label: "BOOKING ID", align: "text-center" },
    { label: "ROOM NO", align: "text-center" },
    { label: "ROOM TYPE", align: "text-center" },
    { label: "STATUS", align: "text-center" },
    { label: "CHECK IN", align: "text-center" },
    { label: "CHECK OUT", align: "text-center" },
    { label: "CLEANING STATUS", align: "text-center" },
    { label: "ACTION", align: "text-center" },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 w-full min-w-0 max-w-full relative">
      {/* Page heading */}
      <div className="w-full">
        <h1 className="text-3xl font-serif font-bold text-[#0F2C23]">
          Admin Inspections
        </h1>

        <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
          <Link
            href="/dashboard"
            className="hover:text-[#b89565] transition-colors"
          >
            Dashboard
          </Link>
          <span>›</span>
          <span className="text-gray-700 font-medium">Inspections</span>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 w-full">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 w-full overflow-hidden"
          >
            <div className="w-12 h-12 rounded-full bg-[#0F2C23] flex items-center justify-center text-[#b89565] shrink-0">
              <stat.icon size={20} strokeWidth={2} />
            </div>

            <div className="truncate w-full">
              <p className="text-xs text-gray-500 font-semibold mb-0.5 truncate">
                {stat.title}
              </p>
              <h3 className="text-xl font-bold text-[#0F2C23] truncate">
                {stat.value}
              </h3>
            </div>
          </div>
        ))}
      </div>

      {/* Main table container */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col w-full min-w-0 overflow-hidden relative">
        {/* Filters */}
        <div className="p-5 border-b border-gray-100 flex flex-col lg:flex-row items-center justify-between gap-4 bg-white z-10 shrink-0 w-full">
          <div className="flex flex-wrap lg:flex-nowrap items-center gap-3 w-full lg:w-auto">
            <div className="relative w-full lg:w-72">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={16}
              />

              <input
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search Guest / Room / ID..."
                className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#b89565]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={handleStatusChange}
              className="px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 outline-none cursor-pointer hover:border-[#b89565] transition-colors"
            >
              <option value="All">All Cleaning Status</option>
              <option value="Cleaned">Cleaned</option>
              <option value="Pending">Pending</option>
              <option value="Not Required">Not Required</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setRefreshKey((prev) => prev + 1)}
            disabled={loading}
            className="w-full lg:w-auto bg-[#0F2C23] text-white px-5 py-2.5 rounded-lg flex items-center justify-center gap-2 hover:bg-[#1a4034] transition-colors shadow-md text-sm font-medium disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {/* Compact table pagination */}
        <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between gap-4 text-sm text-gray-500 shrink-0 w-full">
          <div>
            {(!loading && pagination.totalItems) ?
              <p className="whitespace-nowrap">
                Showing {startEntry} to {endEntry} of {pagination.totalItems}{" "}
                rooms
              </p> : ""
            }
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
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
              type="button"
              onClick={handleNextPage}
              disabled={currentPage === totalPages || totalPages === 0}
              className="w-8 h-8 flex items-center justify-center rounded border border-gray-200 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Next page"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="w-full overflow-auto bg-white relative [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-50 [&::-webkit-scrollbar-thumb]:bg-gray-300 hover:[&::-webkit-scrollbar-thumb]:bg-gray-400 [&::-webkit-scrollbar-thumb]:rounded-full">
          {loading ? (
            <div className="py-20 text-center font-bold text-gray-400">
              Loading Inspections from Database...
            </div>
          ) : (
            <table className="w-full border-collapse">
              <thead className="sticky top-0 z-20 bg-white shadow-sm">
                <tr>
                  {tableHeaders.map((head, index) => (
                    <th
                      key={index}
                      className={`p-4 text-[12px] font-bold text-[#64748b] tracking-wider border-b border-gray-100 whitespace-nowrap ${head.align} ${
                        head.label === "ACTION"
                          ? "sticky right-0 z-30 bg-white shadow-[-4px_0_10px_rgba(0,0,0,0.02)]"
                          : "bg-white/95 backdrop-blur-sm"
                      }`}
                    >
                      {head.label}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="bg-white">
                {roomsData.map((room, index) => (
                  <tr
                    key={`${room.rawBookingId}-${room.id}-${index}`}
                    className="hover:bg-slate-50/50 transition-colors group border-b border-gray-50 last:border-none"
                  >
                    <td className="p-4 align-middle whitespace-nowrap text-left">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-[#f8fafc] border border-gray-200 flex items-center justify-center shrink-0">
                          <User size={18} className="text-gray-400" />
                        </div>

                        <h3 className="text-[15px] font-bold text-[#047857]">
                          {room.guest && room.guest !== "-"
                            ? room.guest
                            : "No Guest"}
                        </h3>
                      </div>
                    </td>

                    <td className="p-4 align-middle whitespace-nowrap text-center">
                      <span className="text-[13px] font-medium text-[#64748b]">
                        {room.guestId || "-"}
                      </span>
                    </td>

                    <td className="p-4 align-middle whitespace-nowrap text-center">
                      <span className="text-[14px] font-semibold text-[#334155]">
                        {room.roomNo ? `Room ${room.roomNo}` : "-"}
                      </span>
                    </td>

                    <td className="p-4 align-middle text-center">
                      <span className="bg-[#f1f5f9] text-[#475569] text-[12px] font-semibold px-3 py-1.5 rounded-md">
                        {room.type || "-"}
                      </span>
                    </td>

                    <td className="p-4 align-middle text-center whitespace-nowrap">
                      <span
                        className={`text-[12px] font-bold px-4 py-1.5 rounded-full whitespace-nowrap uppercase tracking-wider border ${
                          room.bookingStatus === "Checked Out"
                            ? "bg-orange-50 text-orange-600 border-orange-100"
                            : "bg-purple-50 text-purple-600 border-purple-100"
                        }`}
                      >
                        {room.bookingStatus === "Checked Out"
                          ? "Checked Out"
                          : "Booked"}
                      </span>
                    </td>

                    <td className="p-4 align-middle text-center whitespace-nowrap">
                      <span className="text-[12.5px] text-[#475569] font-medium">
                        {room.checkin || "-"}
                      </span>
                    </td>

                    <td className="p-4 align-middle text-center whitespace-nowrap">
                      <span className="text-[12.5px] text-[#475569] font-medium">
                        {room.checkout || "-"}
                      </span>
                    </td>

                    <td className="p-4 align-middle text-center whitespace-nowrap">
                      {room.cleaningStatus === "-" ? (
                        <span className="text-sm font-bold text-gray-400">—</span>
                      ) : (
                        <span
                          className={`text-[12px] font-bold px-4 py-1.5 rounded-full whitespace-nowrap uppercase tracking-wider border ${
                            room.cleaningStatus === "Cleaned"
                              ? "bg-[#ecfdf5] text-[#047857] border-[#d1fae5]"
                              : "bg-[#fef2f2] text-[#ef4444] border-[#fee2e2]"
                          }`}
                        >
                          {room.cleaningStatus}
                        </span>
                      )}
                    </td>

                    <td className="p-4 align-middle text-center text-[11px] whitespace-nowrap">
                      <>{room.cleaningStatus === "Cleaned" ? (
                        <button
                          type="button"
                          onClick={() =>
                            openInspectionModal(room)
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
                    </>
                    </td>
                  </tr>
                ))}

                {roomsData.length === 0 && (
                  <tr>
                    <td
                      colSpan={9}
                      className="py-16 text-center text-gray-400 font-medium bg-white"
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
        <div className="p-4 sm:p-5 border-t border-gray-100 flex items-center justify-center bg-white z-10 shrink-0 w-full">
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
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
              type="button"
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

      {showModal && selectedRoom && (
        <InspectionModal room={selectedRoom} onClose={closeInspectionModal} />
      )}
    </div>
  );
}