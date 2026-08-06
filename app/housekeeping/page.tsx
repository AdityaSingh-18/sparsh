"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BedDouble,
  CalendarDays,
  CheckCircle,
  ClipboardList,
} from "lucide-react";
import { showToast } from "../Component/ui/Toast";

type DashboardStats = {
  roomsToClean: number;
  todayCheckIns: number;
  serviceRequests: number;
  completedTasks: number;
};

type CleaningQueueItem = {
  roomId: number;
  bookingId: number;
  room: string;
  type: string;
  status: string;
  time: string;
};

type ServiceRequestItem = {
  id: number;
  room: string;
  request: string;
  time: string;
  urgent: boolean;
};

type DashboardData = {
  stats: DashboardStats;
  cleaningQueue: CleaningQueueItem[];
  serviceRequests: ServiceRequestItem[];
};

type DashboardResponse = {
  success: boolean;
  data?: DashboardData;
  error?: string;
};

const emptyDashboard: DashboardData = {
  stats: {
    roomsToClean: 0,
    todayCheckIns: 0,
    serviceRequests: 0,
    completedTasks: 0,
  },
  cleaningQueue: [],
  serviceRequests: [],
};

export default function HousekeepingDashboard() {
  const router = useRouter();

  const [dashboard, setDashboard] = useState<DashboardData>(emptyDashboard);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [completingId, setCompletingId] = useState<number | null>(null);

  const fetchDashboard = useCallback(async (showRefreshState = false) => {
    if (showRefreshState) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await fetch("/api/housekeeping", {
        cache: "no-store",
      });

      const result = (await response.json()) as DashboardResponse;

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.error || "Failed to fetch housekeeping dashboard.",
        );
      }

      setDashboard(result.data);
    } catch (error: unknown) {
      console.error("Housekeeping dashboard fetch error:", error);

      showToast(
        error instanceof Error
          ? error.message
          : "Failed to fetch housekeeping dashboard",
        "error"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  const statCards = useMemo(
    () => [
      {
        title: "Rooms to Clean",
        value: dashboard.stats.roomsToClean,
        icon: BedDouble,
      },
      {
        title: "Today's Check-ins",
        value: dashboard.stats.todayCheckIns,
        icon: CalendarDays,
      },
      {
        title: "Service Requests",
        value: dashboard.stats.serviceRequests,
        icon: ClipboardList,
      },
      {
        title: "Completed Tasks",
        value: dashboard.stats.completedTasks,
        icon: CheckCircle,
      },
    ],
    [dashboard.stats],
  );

  const handleMarkDone = async (requestId: number) => {
    setCompletingId(requestId);

    try {
      const response = await fetch("/api/housekeeping", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          requestId,
        }),
      });

      const result = (await response.json()) as {
        success: boolean;
        error?: string;
        message?: string;
      };

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to complete service request.");
      }

      showToast(result.message || "Service request completed");

      await fetchDashboard(true);
    } catch (error: unknown) {
      console.error("Service request update error:", error);

      showToast(
        error instanceof Error
          ? error.message
          : "Failed to complete service request",
          "error"
      );
    } finally {
      setCompletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="relative flex h-64 w-full items-center overflow-hidden rounded-2xl bg-[#0F2C23] p-10 shadow-md">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-50"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1920&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F2C23] via-[#0F2C23]/80 to-transparent" />
        <div className="relative z-10 max-w-lg text-white">
          <p className="mb-2 text-sm font-semibold text-[#b89565]">
            Sparsh Canopy Resort
          </p>
          <h2 className="mb-3 font-serif text-4xl leading-tight">
            Delivering Excellence Every Day
          </h2>
          <p className="text-sm text-gray-300">
            Your work makes our guests&apos; stay unforgettable.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {statCards.map((stat) => (
          <div
            key={stat.title}
            className="flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-[#b89565]">
                <stat.icon size={20} strokeWidth={2} />
              </div>
              <div>
                <p className="mb-1 text-xs font-semibold text-gray-500">
                  {stat.title}
                </p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-2xl font-bold text-[#0F2C23]">
                    {stat.value}
                  </h3>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="font-bold text-[#0F2C23]">Cleaning Queue</h3>
            <button
              type="button"
              onClick={() => router.push("/housekeeping/room")}
              className="rounded-md border border-[#b89565]/30 px-3 py-1 text-xs font-semibold text-[#b89565] transition-colors hover:bg-[#b89565]/5"
            >
              View All
            </button>
          </div>

          <div className="space-y-4">
            {!loading && dashboard.cleaningQueue.length === 0 ? (
              <p className="py-5 text-center text-sm text-gray-500">
                No rooms are waiting for cleaning.
              </p>
            ) : (
              dashboard.cleaningQueue.map((task) => (
                <div
                  key={`${task.roomId}-${task.bookingId}`}
                  className="flex items-center justify-between border-b border-gray-50 pb-3 last:border-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
                      <BedDouble size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#0F2C23]">
                        {task.room}
                      </p>
                      <p className="text-xs text-gray-500">{task.type}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="mb-1 text-xs text-gray-500">{task.time}</p>
                    <span className="rounded-md bg-orange-100 px-2 py-1 text-[10px] font-bold text-orange-700">
                      {task.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="font-bold text-[#0F2C23]">
              Active Service Requests
            </h3>
            <button
              type="button"
              onClick={() => void fetchDashboard(true)}
              disabled={refreshing}
              className="rounded-md border border-[#b89565]/30 px-3 py-1 text-xs font-semibold text-[#b89565] transition-colors hover:bg-[#b89565]/5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          <div className="space-y-4">
            {!loading && dashboard.serviceRequests.length === 0 ? (
              <p className="py-5 text-center text-sm text-gray-500">
                No active service requests.
              </p>
            ) : (
              dashboard.serviceRequests.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between border-b border-gray-50 pb-3 last:border-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                        task.urgent
                          ? "bg-red-50 text-red-600"
                          : "bg-blue-50 text-blue-600"
                      }`}
                    >
                      <ClipboardList size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#0F2C23]">
                        {task.room}
                      </p>
                      <p className="w-32 truncate text-xs text-gray-500">
                        {task.request}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="mb-1 text-xs text-gray-500">{task.time}</p>
                    <button
                      type="button"
                      onClick={() => void handleMarkDone(task.id)}
                      disabled={completingId === task.id}
                      className="rounded-md bg-[#0F2C23] px-3 py-1 text-[10px] font-bold text-white transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {completingId === task.id ? "Saving..." : "Mark Done"}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}