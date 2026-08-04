"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";
import Link from "next/link";

import {
  useDashboardAccess,
} from "@/lib/auth/DashboardAccessContext";

import {
  Building2,
  CheckCircle,
  ClipboardCheck,
  Clock,
  Wrench,
} from "lucide-react";

import InspectionsTable from "../../Component/admin/inspections/InspectionsTable";
import InspectionModal from "../../Component/admin/inspections/InspectionModal";

type InspectionStats = {
  totalRooms: number;
  pendingCleaning: number;
  cleanedToday: number;
  readyForCheckIn: number;
  needsAttention: number;
};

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

const emptyStats: InspectionStats = {
  totalRooms: 0,
  pendingCleaning: 0,
  cleanedToday: 0,
  readyForCheckIn: 0,
  needsAttention: 0,
};

const emptyPagination: Pagination = {
  currentPage: 1,
  pageSize: 10,
  totalItems: 0,
  totalPages: 0,
};

export default function InspectionsPage() {
  const { can } = useDashboardAccess();

  const canEdit = can(
    "inspections",
    "edit",
  );

  const [showModal, setShowModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<InspectionRoom | null>(null);
  const [roomsData, setRoomsData] = useState<InspectionRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [roomTypeFilter, setRoomTypeFilter] = useState("All");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("All");
  const [cleaningStatusFilter, setCleaningStatusFilter] = useState("All");

  const [currentPage, setCurrentPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [inspectionStats, setInspectionStats] = useState<InspectionStats>(emptyStats);
  const [pagination, setPagination] = useState<Pagination>(emptyPagination);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setCurrentPage(1);
    }, 400);

    return () =>
      window.clearTimeout(timeoutId);
  }, [searchTerm]);

  const fetchInspections = useCallback(
    async () => {
      try {
        setLoading(true);

        const params = new URLSearchParams({
          page: String(currentPage),
        });

        if (debouncedSearch) {
          params.set(
            "search",
            debouncedSearch,
          );
        }

        if (roomTypeFilter !== "All") {
          params.set(
            "roomType",
            roomTypeFilter,
          );
        }

        if (bookingStatusFilter !== "All") {
          params.set(
            "bookingStatus",
            bookingStatusFilter,
          );
        }

        if (
          cleaningStatusFilter !== "All"
        ) {
          params.set(
            "cleaningStatus",
            cleaningStatusFilter,
          );
        }

        const response = await fetch(
          `/api/inspections?${params.toString()}`,
          {
            cache: "no-store",
          },
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.error ||
              "Failed to load inspections",
          );
        }

        setRoomsData(
          Array.isArray(result.data)
            ? result.data
            : [],
        );

        setInspectionStats({
          totalRooms: Number(
            result.stats?.totalRooms || 0,
          ),
          pendingCleaning: Number(
            result.stats?.pendingCleaning || 0,
          ),
          cleanedToday: Number(
            result.stats?.cleanedToday || 0,
          ),
          readyForCheckIn: Number(
            result.stats?.readyForCheckIn || 0,
          ),
          needsAttention: Number(
            result.stats?.needsAttention || 0,
          ),
        });

        const nextPagination: Pagination = {
          currentPage: Number(
            result.pagination?.currentPage || 1,
          ),
          pageSize: Number(
            result.pagination?.pageSize || 10,
          ),
          totalItems: Number(
            result.pagination?.totalItems || 0,
          ),
          totalPages: Number(
            result.pagination?.totalPages || 0,
          ),
        };

        setPagination(nextPagination);

        if (
          nextPagination.currentPage !==
          currentPage
        ) {
          setCurrentPage(
            nextPagination.currentPage,
          );
        }
      } catch (error) {
        console.error(
          "Error loading inspections data:",
          error,
        );

        setRoomsData([]);
        setInspectionStats(emptyStats);
        setPagination({
          ...emptyPagination,
          currentPage,
        });
      } finally {
        setLoading(false);
      }
    },
    [
      currentPage,
      debouncedSearch,
      roomTypeFilter,
      bookingStatusFilter,
      cleaningStatusFilter,
    ],
  );

  useEffect(() => {
    void fetchInspections();
  }, [fetchInspections, refreshKey]);

  const totalPages = pagination.totalPages;

  const startEntry =
    pagination.totalItems === 0
      ? 0
      : (pagination.currentPage - 1) *
          pagination.pageSize +
        1;

  const endEntry = Math.min(
    pagination.currentPage *
      pagination.pageSize,
    pagination.totalItems,
  );

  const handleNextPage = () => {
    setCurrentPage((previous) =>
      Math.min(
        previous + 1,
        totalPages,
      ),
    );
  };

  const handlePrevPage = () => {
    setCurrentPage((previous) =>
      Math.max(previous - 1, 1),
    );
  };

  const handleRoomTypeChange = (
    value: string,
  ) => {
    setRoomTypeFilter(value);
    setCurrentPage(1);
  };

  const handleBookingStatusChange = (
    value: string,
  ) => {
    setBookingStatusFilter(value);
    setCurrentPage(1);
  };

  const handleCleaningStatusChange = (
    value: string,
  ) => {
    setCleaningStatusFilter(value);
    setCurrentPage(1);
  };

  const handleRefresh = () => {
    setRefreshKey((previous) =>
      previous + 1,
    );
  };

  const openInspectionModal = (
    room: InspectionRoom,
  ) => {
    setSelectedRoom(room);
    setShowModal(true);
  };

  const closeInspectionModal = () => {
    setShowModal(false);
    setSelectedRoom(null);
    setRefreshKey((previous) =>
      previous + 1,
    );
  };

  const stats = [
    {
      title: "Total Rooms",
      value:
        inspectionStats.totalRooms.toString(),
      icon: Building2,
    },
    {
      title: "Pending Cleaning",
      value:
        inspectionStats.pendingCleaning.toString(),
      icon: Clock,
    },
    {
      title: "Cleaned Today",
      value:
        inspectionStats.cleanedToday.toString(),
      icon: ClipboardCheck,
    },
    {
      title: "Ready for Check-in",
      value:
        inspectionStats.readyForCheckIn.toString(),
      icon: CheckCircle,
    },
    {
      title: "Needs Attention",
      value:
        inspectionStats.needsAttention.toString(),
      icon: Wrench,
    },
  ];

  return (
    <div className="relative grid w-full min-w-0 max-w-full grid-cols-1 gap-6">
      {/* Page heading */}
      <div className="w-full">
        <h1 className="font-serif text-3xl font-bold text-[#0F2C23]">
          Admin Inspections
        </h1>

        <div className="mt-1 flex items-center gap-2 text-sm text-gray-500">
          <Link
            href="/dashboard"
            className="transition-colors hover:text-[#b89565]"
          >
            Dashboard
          </Link>

          <span>›</span>

          <span className="font-medium text-gray-700">
            Inspections
          </span>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="flex w-full items-center gap-4 overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-[#b89565]">
              <stat.icon
                size={20}
                strokeWidth={2}
              />
            </div>

            <div className="w-full truncate">
              <p className="mb-0.5 truncate text-xs font-semibold text-gray-500">
                {stat.title}
              </p>

              <h3 className="truncate text-xl font-bold text-[#0F2C23]">
                {stat.value}
              </h3>
            </div>
          </div>
        ))}
      </div>

      <InspectionsTable
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        roomTypeFilter={roomTypeFilter}
        onRoomTypeChange={handleRoomTypeChange}
        bookingStatusFilter={bookingStatusFilter}
        onBookingStatusChange={handleBookingStatusChange}
        cleaningStatusFilter={cleaningStatusFilter}
        onCleaningStatusChange={handleCleaningStatusChange}
        loading={loading}
        roomsData={roomsData}
        pagination={pagination}
        currentPage={currentPage}
        totalPages={totalPages}
        startEntry={startEntry}
        endEntry={endEntry}
        onPrevPage={handlePrevPage}
        onNextPage={handleNextPage}
        onRefresh={handleRefresh}
        onViewReport={openInspectionModal}
      />

      {showModal && selectedRoom && (
        <InspectionModal
          room={selectedRoom}
          canEdit={canEdit}
          onClose={closeInspectionModal}
        />
      )}
    </div>
  );
}