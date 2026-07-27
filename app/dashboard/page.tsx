"use client";

import Link from "next/link";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BedDouble,
  CalendarDays,
  IndianRupee,
  Loader2,
  PartyPopper,
  Utensils,
  Waves,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

type DashboardStats = {
  totalBookings: number;
  occupiedRooms: number;
  eventBookings: number;
  totalRevenue: number;
};

type BookingTrendRow = {
  date: string;
  label: string;
  bookings: number;
};

type BookingTypeRow = {
  name: string;
  value: number;
};

type RecentBooking = {
  id: number;
  bookingId: string;
  guestName: string;
  bookingType: string;
  details: string;
  bookingDate: string;
  paymentStatus: string;
  grandTotal: number;
};

type DashboardResponse = {
  success: boolean;
  period: {
    monthLabel: string;
    monthStart: string;
    nextMonthStart: string;
    today: string;
  };
  stats: DashboardStats;
  bookingTrend: BookingTrendRow[];
  bookingsByType: BookingTypeRow[];
  recentBookings: RecentBooking[];
  error?: string;
};

const bookingTypeColors: Record<string, string> = {
  "Room Booking": "#0F2C23",
  "Dining Reservation": "#4A6B5D",
  "Pool Booking": "#b89565",
  "Wedding & Event Booking": "#D8C3A0",
};

const fallbackColors = ["#0F2C23", "#4A6B5D", "#b89565", "#D8C3A0"];

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const formatDate = (value: string) => {
  if (!value) return "—";

  const [year, month, day] = value.slice(0, 10).split("-").map(Number);

  if (!year || !month || !day) return "—";

  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getPaymentStatusClass = (status: string) => {
  switch (status.toLowerCase()) {
    case "paid":
      return "border-green-100 bg-green-50 text-green-700";
    case "pending":
      return "border-orange-100 bg-orange-50 text-orange-700";
    case "refunded":
      return "border-blue-100 bg-blue-50 text-blue-700";
    case "cancelled":
      return "border-red-100 bg-red-50 text-red-700";
    default:
      return "border-gray-200 bg-gray-100 text-gray-600";
  }
};

const getBookingIcon = (bookingType: string) => {
  switch (bookingType) {
    case "Room Booking":
      return BedDouble;
    case "Wedding & Event Booking":
      return PartyPopper;
    default:
      return CalendarDays;
  }
};

const emptyStats: DashboardStats = {
  totalBookings: 0,
  occupiedRooms: 0,
  eventBookings: 0,
  totalRevenue: 0,
};

export default function Dashboard() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboard = useCallback(async (initialLoad = false) => {
    if (initialLoad) {
      setLoading(true);
    } else {
      setRefreshing(true);
    }

    try {
      const response = await fetch("/api/dashboard", {
        cache: "no-store",
      });

      const responseText = await response.text();
      let result: DashboardResponse | null = null;

      try {
        result = responseText
          ? (JSON.parse(responseText) as DashboardResponse)
          : null;
      } catch {
        result = null;
      }

      if (!response.ok || !result?.success) {
        throw new Error(result?.error || "Failed to load dashboard data.");
      }

      setData(result);
    } catch (error: unknown) {
      console.error("Dashboard fetch error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load dashboard data.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchDashboard(true);
  }, [fetchDashboard]);

  const stats = data?.stats || emptyStats;

  const statCards = useMemo(
    () => [
      {
        title: "Total Bookings",
        value: stats.totalBookings.toLocaleString("en-IN"),
        subtitle: data?.period.monthLabel || "Current month",
        icon: CalendarDays,
      },
      {
        title: "Rooms Occupied",
        value: stats.occupiedRooms.toLocaleString("en-IN"),
        subtitle: "Currently occupied",
        icon: BedDouble,
      },
      {
        title: "Events",
        value: stats.eventBookings.toLocaleString("en-IN"),
        subtitle: data?.period.monthLabel || "Current month",
        icon: PartyPopper,
      },
      {
        title: "Booking Revenue",
        value: formatCurrency(stats.totalRevenue),
        subtitle: data?.period.monthLabel || "Current month",
        icon: IndianRupee,
      },
    ],
    [data?.period.monthLabel, stats],
  );

  const totalTypeBookings = useMemo(
    () =>
      (data?.bookingsByType || []).reduce(
        (total, item) => total + Number(item.value || 0),
        0,
      ),
    [data?.bookingsByType],
  );

  if (loading) {
    return (
      <div className="flex min-h-[520px] items-center justify-center rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="text-center">
          <Loader2
            size={32}
            className="mx-auto mb-3 animate-spin text-[#0F2C23]"
          />
          <p className="text-sm font-bold text-gray-700">
            Loading dashboard data...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative grid w-full min-w-0 max-w-full grid-cols-1 gap-6">
      {/* Hero Banner */}
      <div className="relative w-full h-64 rounded-2xl overflow-hidden shadow-md flex items-center p-10 bg-[#0F2C23]">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-60"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1920&q=80')",
          }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F2C23] via-[#0F2C23]/80 to-transparent"></div>
        <div className="relative z-10 text-white max-w-lg">
          <p className="text-[#b89565] font-semibold text-sm mb-2">
            Sparsh Canopy Resort
          </p>
          <h2 className="text-4xl font-serif mb-3 leading-tight">
            Crafting Unforgettable Experiences
          </h2>
          <p className="text-gray-300 text-sm">
            Every detail matters. Every guest counts.
          </p>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => (
          <article
            key={stat.title}
            className="flex min-w-0 items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-[#b89565]">
              <stat.icon size={20} strokeWidth={2} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-gray-500">
                {stat.title}
              </p>

              <h2 className="mt-0.5 truncate text-xl font-bold text-[#0F2C23]">
                {stat.value}
              </h2>

              <p className="mt-0.5 truncate text-[10px] text-gray-400">
                {stat.subtitle}
              </p>
            </div>
          </article>
        ))}
      </section>

      <section className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-3">
        <article className="min-w-0 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h2 className="font-bold text-[#0F2C23]">
                Daily Booking Trend
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                Bookings created during {data?.period.monthLabel || "this month"}
              </p>
            </div>
          </div>

          <div className="h-72 w-full">
            {(data?.bookingTrend || []).some((item) => item.bookings > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data?.bookingTrend || []}>
                  <defs>
                    <linearGradient
                      id="dashboardBookingsGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#0F2C23"
                        stopOpacity={0.3}
                      />
                      <stop
                        offset="95%"
                        stopColor="#0F2C23"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#f0f0f0"
                  />

                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fill: "#9ca3af" }}
                    minTickGap={20}
                    dy={10}
                  />

                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10, fill: "#9ca3af" }}
                  />

                  <RechartsTooltip
                    labelFormatter={(_, payload) =>
                      payload?.[0]?.payload?.date
                        ? formatDate(payload[0].payload.date)
                        : ""
                    }
                    formatter={(value) => [value, "Bookings"]}
                    contentStyle={{
                      borderRadius: "10px",
                      border: "1px solid #f1f5f9",
                      boxShadow: "0 8px 24px rgb(15 44 35 / 0.12)",
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="bookings"
                    stroke="#0F2C23"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#dashboardBookingsGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-xl bg-gray-50 text-center">
                <div>
                  <CalendarDays
                    size={28}
                    className="mx-auto mb-2 text-gray-300"
                  />

                  <p className="text-sm font-semibold text-gray-500">
                    No bookings recorded this month
                  </p>
                </div>
              </div>
            )}
          </div>
        </article>

        <article className="min-w-0 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <div>
            <h2 className="font-bold text-[#0F2C23]">Bookings by Type</h2>

            <p className="mt-1 text-xs text-gray-400">
              Current-month booking mix
            </p>
          </div>

          {(data?.bookingsByType || []).length > 0 ? (
            <>
              <div className="relative h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data?.bookingsByType || []}
                      innerRadius={58}
                      outerRadius={82}
                      paddingAngle={2}
                      dataKey="value"
                      nameKey="name"
                    >
                      {(data?.bookingsByType || []).map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={
                            bookingTypeColors[entry.name] ||
                            fallbackColors[index % fallbackColors.length]
                          }
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-[#0F2C23]">
                    {totalTypeBookings.toLocaleString("en-IN")}
                  </span>
                  <span className="text-xs text-gray-500">Bookings</span>
                </div>
              </div>

              <div className="space-y-2.5">
                {(data?.bookingsByType || []).map((item, index) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{
                          backgroundColor:
                            bookingTypeColors[item.name] ||
                            fallbackColors[index % fallbackColors.length],
                        }}
                      />

                      <span className="truncate font-medium text-gray-600">
                        {item.name}
                      </span>
                    </div>

                    <span className="shrink-0 font-bold text-[#0F2C23]">
                      {item.value.toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="flex min-h-72 items-center justify-center rounded-xl bg-gray-50 text-center">
              <div>
                <CalendarDays
                  size={28}
                  className="mx-auto mb-2 text-gray-300"
                />

                <p className="text-sm font-semibold text-gray-500">
                  No booking types to display
                </p>
              </div>
            </div>
          )}
        </article>
      </section>

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-4 border-b border-gray-100 px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-bold text-[#0F2C23]">Recent Bookings</h2>

            <p className="mt-1 text-xs text-gray-400">
              Latest records from the bookings ledger
            </p>
          </div>

          <Link
            href="/dashboard/bookings"
            className="shrink-0 rounded-lg border border-[#b89565]/30 px-3 py-2 text-xs font-semibold text-[#b89565] transition-colors hover:bg-[#b89565]/5"
          >
            View All
          </Link>
        </div>

        {(data?.recentBookings || []).length > 0 ? (
          <div className="divide-y divide-gray-100">
            {(data?.recentBookings || []).map((booking) => {
              const BookingIcon = getBookingIcon(booking.bookingType);

              return (
                <article
                  key={booking.id}
                  className="flex flex-col gap-4 px-5 py-4 transition-colors hover:bg-gray-50/60 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#edf5f2] text-[#0F2C23]">
                      <BookingIcon size={18} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-[#0F2C23]">
                        {booking.guestName || "Unnamed Guest"}
                      </h3>

                      <p className="mt-0.5 truncate text-xs text-gray-500">
                        {booking.bookingType}
                        {booking.details ? ` · ${booking.details}` : ""}
                      </p>

                      <p className="mt-1 text-[10px] font-medium text-gray-400">
                        {booking.bookingId}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="text-left sm:text-right">
                      <p className="text-xs font-medium text-gray-500">
                        {formatDate(booking.bookingDate)}
                      </p>

                      <p className="mt-1 text-sm font-bold text-[#0F2C23]">
                        {formatCurrency(booking.grandTotal)}
                      </p>
                    </div>

                    <span
                      className={`rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide ${getPaymentStatusClass(
                        booking.paymentStatus,
                      )}`}
                    >
                      {booking.paymentStatus}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="flex min-h-52 items-center justify-center px-6 text-center">
            <div>
              <CalendarDays
                size={28}
                className="mx-auto mb-2 text-gray-300"
              />

              <p className="text-sm font-semibold text-gray-500">
                No recent bookings found
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}