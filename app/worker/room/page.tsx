"use client";

import Link from "next/link";
import {
  CalendarDays,
  CheckCircle2,
  DoorOpen,
  Sparkles,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import toast, {
  Toaster,
} from "react-hot-toast";

import InspectionModal from "../../Component/worker/InspectionModal";
import RoomInspectionTable, {
  type WorkerRoom,
} from "../../Component/worker/RoomInspectionTable";

type RoomsResponse = {
  success: boolean;
  data?: WorkerRoom[];
  error?: string;
};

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

export default function RoomsListPage() {
  const [rooms, setRooms] = useState<
    WorkerRoom[]
  >([]);
  const [loading, setLoading] =
    useState(true);

  const [searchTerm, setSearchTerm] =
    useState("");
  const [
    roomStatusFilter,
    setRoomStatusFilter,
  ] = useState("All");
  const [
    cleaningStatusFilter,
    setCleaningStatusFilter,
  ] = useState("All");
  const [
    selectedDate,
    setSelectedDate,
  ] = useState(getIndiaDate);

  const [
    selectedRoom,
    setSelectedRoom,
  ] = useState<WorkerRoom | null>(
    null,
  );

  const fetchRooms = useCallback(
    async () => {
      setLoading(true);

      try {
        const params =
          new URLSearchParams({
            date: selectedDate,
          });

        const response = await fetch(
          `/api/worker/room?${params.toString()}`,
          {
            cache: "no-store",
          },
        );

        const result =
          (await response.json()) as RoomsResponse;

        if (
          !response.ok ||
          !result.success
        ) {
          throw new Error(
            result.error ||
              "Failed to fetch room inspections.",
          );
        }

        setRooms(result.data || []);
      } catch (error: unknown) {
        console.error(
          "Room inspection fetch error:",
          error,
        );

        setRooms([]);

        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to fetch room inspections.",
        );
      } finally {
        setLoading(false);
      }
    },
    [selectedDate],
  );

  useEffect(() => {
    void fetchRooms();
  }, [fetchRooms]);

  const filteredRooms = useMemo(
    () => {
      const search =
        searchTerm
          .trim()
          .toLowerCase();

      return rooms.filter((room) => {
        const matchesSearch =
          !search ||
          room.roomNo
            .toLowerCase()
            .includes(search) ||
          room.roomType
            .toLowerCase()
            .includes(search);

        const matchesRoomStatus =
          roomStatusFilter === "All" ||
          room.roomStatus ===
            roomStatusFilter;

        const matchesCleaningStatus =
          cleaningStatusFilter ===
            "All" ||
          room.cleaningStatus ===
            cleaningStatusFilter;

        return (
          matchesSearch &&
          matchesRoomStatus &&
          matchesCleaningStatus
        );
      });
    },
    [
      rooms,
      searchTerm,
      roomStatusFilter,
      cleaningStatusFilter,
    ],
  );

  const stats = useMemo(
    () => ({
      total: rooms.length,
      booked: rooms.filter(
        (room) =>
          room.roomStatus === "Booked",
      ).length,
      pending: rooms.filter(
        (room) =>
          room.cleaningStatus ===
          "Pending",
      ).length,
      cleaned: rooms.filter(
        (room) =>
          room.cleaningStatus ===
          "Cleaned",
      ).length,
    }),
    [rooms],
  );

  const closeModal = (
    shouldRefresh = false,
  ) => {
    setSelectedRoom(null);

    if (shouldRefresh) {
      void fetchRooms();
    }
  };

  return (
    <div className="relative grid w-full min-w-0 max-w-full grid-cols-1 gap-6">
      <Toaster position="top-right" reverseOrder={false} />

      <div className="flex w-full flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#0F2C23]">
            Room Inspections
          </h1>

          <div className="mt-1 flex items-center gap-2 text-sm text-gray-500">
            <Link
              href="/worker"
              className="transition-colors hover:text-[#b89565]"
            >
              Worker Dashboard
            </Link>

            <span>›</span>

            <span className="font-medium text-gray-700">
              Room Inspections
            </span>
          </div>
        </div>
      </div>

      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: "Rooms Listed",
            value: stats.total,
            icon: CalendarDays,
          },
          {
            title: "Booked",
            value: stats.booked,
            icon: DoorOpen,
          },
          {
            title: "Cleaning Pending",
            value: stats.pending,
            icon: Sparkles,
          },
          {
            title: "Cleaned",
            value: stats.cleaned,
            icon: CheckCircle2,
          },
        ].map((stat) => (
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

      <RoomInspectionTable
        rooms={filteredRooms}
        loading={loading}
        totalRooms={rooms.length}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        roomStatus={roomStatusFilter}
        onRoomStatusChange={
          setRoomStatusFilter
        }
        cleaningStatus={
          cleaningStatusFilter
        }
        onCleaningStatusChange={
          setCleaningStatusFilter
        }
        selectedDate={selectedDate}
        maxDate={getIndiaDate()}
        onDateChange={setSelectedDate}
        onRefresh={() =>
          void fetchRooms()
        }
        onOpenRoom={setSelectedRoom}
      />

      {selectedRoom && (
        <InspectionModal
          room={selectedRoom}
          onClose={closeModal}
        />
      )}
    </div>
  );
}