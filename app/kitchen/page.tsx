"use client";

import Link from "next/link";
import {
  CheckCircle2,
  ChefHat,
  ClipboardCheck,
  Clock3,
  Eye,
  RefreshCw,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import toast, { Toaster } from "react-hot-toast";

import FoodOrderViewModal from "../Component/kitchen/FoodOrderViewModal";

type OrderStatus =
  | "requested"
  | "approved"
  | "processing"
  | "delivering"
  | "delivered"
  | "rejected";

type KitchenOrder = {
  id: number;
  orderNumber: string;
  guestName: string;
  phone: string;
  status: OrderStatus;
  grandTotal: number;
  itemCount: number;
  totalQuantity: number;
  itemSummary: string;
  specialInstructions: string;
  createdAt: string;
};

type ChartItem = {
  label: string;
  total: number;
  approved: number;
  rejected: number;
  pending: number;
};

type KitchenDashboardData = {
  stats: {
    totalOrders: number;
    totalApproved: number;
    totalRejected: number;
    pendingOrders: number;
  };
  latestOrders: KitchenOrder[];
  chartData: ChartItem[];
};

type DashboardResponse = {
  success: boolean;
  data?: KitchenDashboardData;
  error?: string;
};

const emptyDashboard: KitchenDashboardData = {
  stats: {
    totalOrders: 0,
    totalApproved: 0,
    totalRejected: 0,
    pendingOrders: 0,
  },
  latestOrders: [],
  chartData: [],
};

const statusClass: Record<OrderStatus, string> = {
  requested: "bg-amber-100 text-amber-700",
  approved: "bg-blue-100 text-blue-700",
  processing: "bg-violet-100 text-violet-700",
  delivering: "bg-cyan-100 text-cyan-700",
  delivered: "bg-emerald-100 text-emerald-700",
  rejected: "bg-red-100 text-red-700",
};

const statusLabel: Record<OrderStatus, string> = {
  requested: "Pending",
  approved: "Approved",
  processing: "Processing",
  delivering: "Out for Serving",
  delivered: "Delivered",
  rejected: "Rejected",
};

const formatDateTime = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

export default function KitchenDashboard() {
  const [dashboard, setDashboard] =
    useState<KitchenDashboardData>(emptyDashboard);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const [viewOrderId, setViewOrderId] = useState<number | null>(null);

  const fetchDashboard = useCallback(async (showRefreshState = false) => {
    if (showRefreshState) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await fetch("/api/kitchen", {
        cache: "no-store",
      });

      const result = (await response.json()) as DashboardResponse;

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.error || "Failed to load kitchen dashboard.");
      }

      setDashboard(result.data);
    } catch (error: unknown) {
      console.error("Kitchen dashboard error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load kitchen dashboard.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  const updateStatus = async (
    order: KitchenOrder,
    status: "approved" | "rejected" | "processing" | "delivering",
  ) => {
    let note = "";

    if (status === "rejected") {
      const rejectionReason =
        window.prompt("Reason for rejecting this order:", "")?.trim() || "";

      if (!rejectionReason) {
        toast.error("A rejection reason is required.");
        return;
      }

      note = rejectionReason;
    }

    setUpdatingId(order.id);

    try {
      const response = await fetch(`/api/kitchen/orders/${order.id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({
          status,
          note,
        }),
      });

      const responseText = await response.text();

      if (!responseText) {
        throw new Error(
          `The kitchen status API returned an empty response (${response.status}).`,
        );
      }

      let result: {
        success: boolean;
        message?: string;
        error?: string;
      };

      try {
        result = JSON.parse(responseText) as {
          success: boolean;
          message?: string;
          error?: string;
        };
      } catch {
        console.error("Invalid kitchen status response:", responseText);

        throw new Error(
          `The kitchen status API returned an invalid response (${response.status}).`,
        );
      }

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to update order status.");
      }

      toast.success(result.message || "Order status updated.");

      await fetchDashboard(true);
    } catch (error: unknown) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update order status.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const statCards = useMemo(
    () => [
      {
        title: "Total Orders",
        value: dashboard.stats.totalOrders,
        label: "All Time",
        icon: ShoppingBag,
        badgeClass: "bg-[#b89565]/10 text-[#b89565]",
      },
      {
        title: "Total Approved",
        value: dashboard.stats.totalApproved,
        label: "All Time",
        icon: ClipboardCheck,
        badgeClass: "bg-emerald-50 text-emerald-600",
      },
      {
        title: "Total Rejected",
        value: dashboard.stats.totalRejected,
        label: "All Time",
        icon: XCircle,
        badgeClass: "bg-red-50 text-red-600",
      },
      {
        title: "Orders Pending",
        value: dashboard.stats.pendingOrders,
        label: "All Time",
        icon: Clock3,
        badgeClass:
          dashboard.stats.pendingOrders > 0
            ? "bg-amber-50 text-amber-600"
            : "bg-emerald-50 text-emerald-600",
      },
    ],
    [dashboard.stats],
  );

  const latestOrders = useMemo(
    () => dashboard.latestOrders.slice(0, 5),
    [dashboard.latestOrders],
  );

  const maximumChartValue = useMemo(
    () => Math.max(1, ...dashboard.chartData.map((item) => item.total)),
    [dashboard.chartData],
  );

  const chartTotals = useMemo(
    () =>
      dashboard.chartData.reduce(
        (totals, item) => ({
          total: totals.total + item.total,
          approved: totals.approved + item.approved,
          pending: totals.pending + item.pending,
          rejected: totals.rejected + item.rejected,
        }),
        {
          total: 0,
          approved: 0,
          pending: 0,
          rejected: 0,
        },
      ),
    [dashboard.chartData],
  );

  const chartGridRatios = [1, 0.75, 0.5, 0.25, 0];

  return (
    <div className="space-y-6">
      <Toaster position="top-right" reverseOrder={false} />

      <section className="relative flex min-h-64 w-full items-center overflow-hidden rounded-2xl bg-[#0F2C23] p-6 shadow-md sm:p-8 lg:p-10">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-50"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1920&q=80')",
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[#0F2C23] via-[#0F2C23]/85 to-[#0F2C23]/20" />

        <div className="relative z-10 max-w-xl text-white">
          <p className="mb-2 text-sm font-semibold text-[#d5bd96]">
            Sparsh Canopy Resort
          </p>

          <h1 className="mb-3 font-serif text-3xl leading-tight sm:text-4xl">
            Preparing Every Order With Care
          </h1>

          <p className="max-w-lg text-sm leading-6 text-gray-300">
            Review incoming food orders, manage preparation, and keep every
            guest&apos;s dining experience running smoothly.
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => (
          <article
            key={stat.title}
            className="flex flex-col justify-between rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-[#b89565]">
                <stat.icon size={20} strokeWidth={2} />
              </div>

              <div className="min-w-0">
                <p className="mb-1 text-xs font-semibold text-gray-500">
                  {stat.title}
                </p>

                <div className="flex flex-wrap items-baseline gap-2">
                  <h2 className="text-2xl font-bold text-[#0F2C23]">
                    {stat.value}
                  </h2>

                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-bold ${stat.badgeClass}`}
                  >
                    {stat.label}
                  </span>
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h2 className="font-serif text-xl font-bold text-[#0F2C23]">
                Latest Order Queue
              </h2>

              <p className="mt-1 text-sm text-gray-400">
                The five most recent food orders.
              </p>
            </div>

            <Link
              href="/kitchen/orders"
              className="shrink-0 rounded-md border border-[#b89565]/30 px-3 py-1.5 text-xs font-semibold text-[#b89565] transition-colors hover:bg-[#b89565]/5"
            >
              View All
            </Link>
          </div>

          {loading ? (
            <div className="space-y-4">
              {Array.from({
                length: 5,
              }).map((_, index) => (
                <div
                  key={index}
                  className="flex animate-pulse items-center gap-3 border-b border-gray-50 pb-4 last:border-0"
                >
                  <div className="h-11 w-11 rounded-xl bg-gray-100" />

                  <div className="flex-1">
                    <div className="h-3 w-28 rounded bg-gray-100" />
                    <div className="mt-2 h-3 w-40 rounded bg-gray-100" />
                  </div>

                  <div className="h-6 w-20 rounded-full bg-gray-100" />
                </div>
              ))}
            </div>
          ) : latestOrders.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center text-center">
              <CheckCircle2 size={40} className="mb-4 text-emerald-400" />

              <p className="font-semibold text-gray-600">No orders available</p>

              <p className="mt-1 text-sm text-gray-400">
                New food orders will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {latestOrders.map((order) => (
                <article
                  key={order.id}
                  className="border-b border-gray-50 pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f8f3eb] text-[#b89565]">
                        <ChefHat size={20} />
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <p className="text-sm font-bold text-[#0F2C23]">
                            {order.orderNumber}
                          </p>

                          <span
                            className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${statusClass[order.status]}`}
                          >
                            {statusLabel[order.status]}
                          </span>
                        </div>

                        <p className="mt-1 truncate text-xs font-semibold text-gray-600">
                          {order.guestName}
                        </p>

                        <p className="mt-1 line-clamp-1 text-xs text-gray-400">
                          {order.itemSummary}
                        </p>

                        <p className="mt-1 text-[11px] text-gray-400">
                          {formatDateTime(order.createdAt)}
                          {" · "}
                          {order.totalQuantity} item
                          {order.totalQuantity === 1 ? "" : "s"}
                          {" · "}
                          {formatCurrency(order.grandTotal)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setViewOrderId(order.id)}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:border-blue-300 hover:text-blue-600"
                      aria-label={`View ${order.orderNumber}`}
                    >
                      <Eye size={16} />
                    </button>
                  </div>

                  {order.status === "requested" && (
                    <div className="mt-3 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => void updateStatus(order, "rejected")}
                        disabled={updatingId === order.id}
                        className="rounded-md bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Reject
                      </button>

                      <button
                        type="button"
                        onClick={() => void updateStatus(order, "approved")}
                        disabled={updatingId === order.id}
                        className="rounded-md bg-[#0F2C23] px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {updatingId === order.id ? "Saving..." : "Approve"}
                      </button>
                    </div>
                  )}

                  {order.status === "approved" && (
                    <div className="mt-3 flex justify-end">
                      <button
                        type="button"
                        onClick={() => void updateStatus(order, "processing")}
                        disabled={updatingId === order.id}
                        className="rounded-md bg-violet-600 px-3 py-1.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Start Preparing
                      </button>
                    </div>
                  )}

                  {order.status === "processing" && (
                    <div className="mt-3 flex justify-end">
                      <button
                        type="button"
                        onClick={() => void updateStatus(order, "delivering")}
                        disabled={updatingId === order.id}
                        className="rounded-md bg-cyan-600 px-3 py-1.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Out for Serving
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-5 py-5 sm:px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-xl font-bold text-[#0F2C23]">
                    Orders Overview
                  </h2>

                  <span className="rounded-full bg-[#f8f3eb] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#b89565]">
                    Last 7 Days
                  </span>
                </div>

                <p className="mt-1 text-sm text-gray-400">
                  Daily kitchen order activity and status distribution.
                </p>
              </div>

              <button
                type="button"
                onClick={() => void fetchDashboard(true)}
                disabled={refreshing}
                className="flex w-fit shrink-0 items-center gap-2 rounded-lg border border-[#b89565]/30 bg-white px-3.5 py-2 text-xs font-semibold text-[#b89565] transition-colors hover:bg-[#b89565]/5 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  size={14}
                  className={refreshing ? "animate-spin" : ""}
                />

                {refreshing ? "Refreshing" : "Refresh"}
              </button>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                  7-Day Total
                </p>
                <p className="mt-1.5 text-xl font-bold text-[#0F2C23]">
                  {chartTotals.total}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-500">
                  Approved
                </p>
                <p className="mt-1.5 text-xl font-bold text-emerald-700">
                  {chartTotals.approved}
                </p>
              </div>

              <div className="rounded-xl border border-amber-100 bg-amber-50/70 p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-amber-500">
                  Pending
                </p>
                <p className="mt-1.5 text-xl font-bold text-amber-700">
                  {chartTotals.pending}
                </p>
              </div>

              <div className="rounded-xl border border-red-100 bg-red-50/70 p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-red-500">
                  Rejected
                </p>
                <p className="mt-1.5 text-xl font-bold text-red-700">
                  {chartTotals.rejected}
                </p>
              </div>
            </div>

            <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-gray-100 bg-[#fbfcfc] px-4 py-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Approved
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                Pending
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                Rejected
              </div>
            </div>

            {loading ? (
              <div className="flex min-h-[330px] items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50/50 text-gray-400">
                <RefreshCw
                  size={25}
                  className="mr-3 animate-spin text-[#0F2C23]"
                />
                Loading chart...
              </div>
            ) : dashboard.chartData.length === 0 ? (
              <div className="flex min-h-[330px] flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50/50 text-center">
                <ClipboardCheck size={40} className="mb-4 text-gray-300" />

                <p className="font-semibold text-gray-600">
                  No chart data available
                </p>

                <p className="mt-1 text-sm text-gray-400">
                  Order activity will appear after orders are created.
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto pb-2">
                  <div className="relative h-[310px] min-w-[620px]">
                    <div className="absolute bottom-10 left-10 right-0 top-0">
                      {chartGridRatios.map((ratio) => (
                        <div
                          key={ratio}
                          className="absolute left-0 right-0 border-t border-dashed border-slate-200"
                          style={{
                            top: `${(1 - ratio) * 100}%`,
                          }}
                        />
                      ))}

                      <div className="absolute inset-0 flex items-end justify-around gap-4 px-3">
                        {dashboard.chartData.map((item) => {
                          const safeTotal = Math.max(item.total, 1);
                          const columnHeight =
                            item.total === 0
                              ? 0
                              : Math.max(
                                  8,
                                  (item.total / maximumChartValue) * 100,
                                );

                          const approvedHeight =
                            (item.approved / safeTotal) * 100;
                          const pendingHeight =
                            (item.pending / safeTotal) * 100;
                          const rejectedHeight =
                            (item.rejected / safeTotal) * 100;

                          return (
                            <div
                              key={item.label}
                              className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                            >
                              <div className="mb-2 rounded-full border border-gray-100 bg-white px-2 py-0.5 text-[10px] font-bold text-[#0F2C23] shadow-sm">
                                {item.total}
                              </div>

                              <div className="relative flex h-full w-full max-w-[48px] items-end overflow-hidden rounded-t-xl bg-slate-100/80 ring-1 ring-inset ring-slate-100">
                                {item.total > 0 ? (
                                  <div
                                    className="flex w-full flex-col-reverse overflow-hidden rounded-t-xl shadow-sm transition-all duration-300 group-hover:brightness-95"
                                    style={{
                                      height: `${columnHeight}%`,
                                    }}
                                    title={`${item.label}: ${item.total} total orders`}
                                  >
                                    {item.approved > 0 ? (
                                      <div
                                        className="w-full bg-emerald-500"
                                        style={{
                                          height: `${approvedHeight}%`,
                                        }}
                                        title={`Approved: ${item.approved}`}
                                      />
                                    ) : null}

                                    {item.pending > 0 ? (
                                      <div
                                        className="w-full border-b border-white/30 bg-amber-400"
                                        style={{
                                          height: `${pendingHeight}%`,
                                        }}
                                        title={`Pending: ${item.pending}`}
                                      />
                                    ) : null}

                                    {item.rejected > 0 ? (
                                      <div
                                        className="w-full border-b border-white/30 bg-red-500"
                                        style={{
                                          height: `${rejectedHeight}%`,
                                        }}
                                        title={`Rejected: ${item.rejected}`}
                                      />
                                    ) : null}
                                  </div>
                                ) : (
                                  <div className="mb-1 h-1 w-full rounded-full bg-slate-200" />
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="absolute bottom-10 left-0 top-0 w-9">
                      {chartGridRatios.map((ratio) => (
                        <span
                          key={ratio}
                          className="absolute right-1 -translate-y-1/2 text-[10px] font-semibold text-slate-400"
                          style={{
                            top: `${(1 - ratio) * 100}%`,
                          }}
                        >
                          {Math.round(maximumChartValue * ratio)}
                        </span>
                      ))}
                    </div>

                    <div className="absolute bottom-0 left-10 right-0 flex h-9 items-end justify-around gap-4 px-3">
                      {dashboard.chartData.map((item) => (
                        <p
                          key={item.label}
                          className="min-w-0 flex-1 truncate text-center text-[10px] font-semibold text-slate-500 sm:text-xs"
                          title={item.label}
                        >
                          {item.label}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-[#0F2C23]/5 bg-[#f8faf9] px-4 py-3">
                  <p className="text-xs leading-5 text-gray-500">
                    The cards above show all-time database totals. This chart
                    only shows the most recent seven days. Approved includes
                    approved, processing, out-for-serving, and delivered orders.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <FoodOrderViewModal
        orderId={viewOrderId}
        onClose={() => setViewOrderId(null)}
      />
    </div>
  );
}