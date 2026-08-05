"use client";

import Link from "next/link";
import {
  CheckCircle2,
  Clock3,
  ShoppingBag,
  XCircle,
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

import FoodOrdersTable, {
  type FoodOrder,
  type FoodOrderPagination,
} from "../../Component/kitchen/FoodOrdersTable";
import FoodOrderViewModal from "../../Component/kitchen/FoodOrderViewModal";
import FoodOrderStatusModal from "../../Component/kitchen/FoodOrderStatusModal";

type OrderStats = {
  totalOrders: number;
  totalApproved: number;
  totalRejected: number;
  pendingOrders: number;
};

type ListResponse = {
  success: boolean;
  data?: FoodOrder[];
  stats?: Partial<OrderStats>;
  pagination?: FoodOrderPagination;
  error?: string;
};

const emptyStats: OrderStats = {
  totalOrders: 0,
  totalApproved: 0,
  totalRejected: 0,
  pendingOrders: 0,
};

const emptyPagination: FoodOrderPagination = {
  currentPage: 1,
  pageSize: 20,
  totalItems: 0,
  totalPages: 0,
};

const getIndiaDate = () => {
  const parts =
    new Intl.DateTimeFormat(
      "en-CA",
      {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      },
    ).formatToParts(new Date());

  const values =
    Object.fromEntries(
      parts.map((part) => [
        part.type,
        part.value,
      ]),
    );

  return `${values.year}-${values.month}-${values.day}`;
};

const readJsonResponse = async <T,>(
  response: Response,
): Promise<T> => {
  const responseText =
    await response.text();

  if (!responseText) {
    throw new Error(
      `The server returned an empty response (${response.status}).`,
    );
  }

  try {
    return JSON.parse(
      responseText,
    ) as T;
  } catch {
    console.error(
      "Non-JSON kitchen response:",
      responseText.slice(0, 500),
    );

    throw new Error(
      `The kitchen API returned an invalid response (${response.status}).`,
    );
  }
};

export default function FoodOrdersPage() {
  const today = getIndiaDate();

  const [
    orders,
    setOrders,
  ] = useState<FoodOrder[]>([]);

  const [
    stats,
    setStats,
  ] = useState<OrderStats>(
    emptyStats,
  );

  const [
    pagination,
    setPagination,
  ] =
    useState<FoodOrderPagination>(
      emptyPagination,
    );

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    searchTerm,
    setSearchTerm,
  ] = useState("");

  const [
    debouncedSearch,
    setDebouncedSearch,
  ] = useState("");

  const [
    status,
    setStatus,
  ] = useState("All");

  const [
    sortBy,
    setSortBy,
  ] = useState("latestOrder");

  const [
    selectedDate,
    setSelectedDate,
  ] = useState(today);

  const [
    currentPage,
    setCurrentPage,
  ] = useState(1);

  const [
    refreshKey,
    setRefreshKey,
  ] = useState(0);

  const [
    viewOrderId,
    setViewOrderId,
  ] = useState<number | null>(
    null,
  );

  const [
    statusOrder,
    setStatusOrder,
  ] = useState<FoodOrder | null>(
    null,
  );

  useEffect(() => {
    const timeoutId =
      window.setTimeout(() => {
        setDebouncedSearch(
          searchTerm.trim(),
        );

        setCurrentPage(1);
      }, 400);

    return () => {
      window.clearTimeout(
        timeoutId,
      );
    };
  }, [searchTerm]);

  const fetchOrders =
    useCallback(async () => {
      setLoading(true);

      try {
        const params =
          new URLSearchParams({
            page: String(
              currentPage,
            ),
            date: selectedDate,
            status,
            sortBy,
          });

        if (debouncedSearch) {
          params.set(
            "search",
            debouncedSearch,
          );
        }

        const response =
          await fetch(
            `/api/kitchen/orders?${params.toString()}`,
            {
              cache: "no-store",
              credentials:
                "same-origin",
            },
          );

        const result =
          await readJsonResponse<ListResponse>(
            response,
          );

        if (
          !response.ok ||
          !result.success
        ) {
          throw new Error(
            result.error ||
              "Failed to fetch kitchen orders.",
          );
        }

        setOrders(
          Array.isArray(
            result.data,
          )
            ? result.data
            : [],
        );

        setStats({
          totalOrders: Number(
            result.stats
              ?.totalOrders ?? 0,
          ),
          totalApproved: Number(
            result.stats
              ?.totalApproved ?? 0,
          ),
          totalRejected: Number(
            result.stats
              ?.totalRejected ?? 0,
          ),
          pendingOrders: Number(
            result.stats
              ?.pendingOrders ?? 0,
          ),
        });

        const nextPagination =
          result.pagination ||
          emptyPagination;

        setPagination(
          nextPagination,
        );

        if (
          nextPagination.currentPage !==
          currentPage
        ) {
          setCurrentPage(
            nextPagination.currentPage,
          );
        }
      } catch (error: unknown) {
        console.error(
          "Kitchen orders fetch error:",
          error,
        );

        setOrders([]);
        setStats(emptyStats);
        setPagination(
          emptyPagination,
        );

        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to fetch kitchen orders.",
        );
      } finally {
        setLoading(false);
      }
    }, [
      currentPage,
      debouncedSearch,
      refreshKey,
      selectedDate,
      sortBy,
      status,
    ]);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const handleDateChange = (
    value: string,
  ) => {
    if (!value) {
      return;
    }

    const safeDate =
      value > today
        ? today
        : value;

    setSelectedDate(safeDate);
    setCurrentPage(1);
  };

  const cards = useMemo(
    () => [
      {
        title: "Total Orders",
        value:
          stats.totalOrders,
        icon: ShoppingBag,
      },
      {
        title: "Total Approved",
        value:
          stats.totalApproved,
        icon: CheckCircle2,
      },
      {
        title: "Total Rejected",
        value:
          stats.totalRejected,
        icon: XCircle,
      },
      {
        title: "Orders Pending",
        value:
          stats.pendingOrders,
        icon: Clock3,
      },
    ],
    [stats],
  );

  return (
    <div className="relative grid w-full min-w-0 max-w-full grid-cols-1 gap-6">
      <Toaster
        position="top-right"
        reverseOrder={false}
      />

      <div className="flex w-full flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#0F2C23]">
            Food Orders Management
          </h1>

          <div className="mt-1 flex items-center gap-2 text-sm text-gray-500">
            <Link
              href="/kitchen"
              className="transition-colors hover:text-[#b89565]"
            >
              Dashboard
            </Link>

            <span>›</span>

            <span className="font-medium text-gray-700">
              Food Orders
            </span>
          </div>
        </div>
      </div>

      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.title}
            className="flex w-full items-center gap-4 overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-[#b89565]">
              <card.icon
                size={20}
                strokeWidth={2}
              />
            </div>

            <div className="w-full min-w-0">
              <p className="mb-0.5 truncate text-xs font-semibold text-gray-500">
                {card.title}
              </p>

              <h3 className="truncate text-xl font-bold text-[#0F2C23]">
                {card.value}
              </h3>
            </div>
          </div>
        ))}
      </div>

      <FoodOrdersTable
        orders={orders}
        loading={loading}
        searchTerm={
          searchTerm
        }
        onSearchChange={
          setSearchTerm
        }
        status={status}
        onStatusChange={(
          value,
        ) => {
          setStatus(value);
          setCurrentPage(1);
        }}
        sortBy={sortBy}
        onSortByChange={(
          value,
        ) => {
          setSortBy(value);
          setCurrentPage(1);
        }}
        selectedDate={
          selectedDate
        }
        maxDate={today}
        onDateChange={
          handleDateChange
        }
        pagination={
          pagination
        }
        currentPage={
          currentPage
        }
        onPreviousPage={() =>
          setCurrentPage(
            (value) =>
              Math.max(
                value - 1,
                1,
              ),
          )
        }
        onNextPage={() =>
          setCurrentPage(
            (value) =>
              Math.min(
                value + 1,
                Math.max(
                  pagination.totalPages,
                  1,
                ),
              ),
          )
        }
        onRefresh={() =>
          setRefreshKey(
            (value) =>
              value + 1,
          )
        }
        onView={(order) =>
          setViewOrderId(
            order.id,
          )
        }
        onStatusUpdate={
          setStatusOrder
        }
      />

      <FoodOrderViewModal
        orderId={viewOrderId}
        onClose={() =>
          setViewOrderId(null)
        }
      />

      <FoodOrderStatusModal
        order={statusOrder}
        onClose={() =>
          setStatusOrder(null)
        }
        onUpdated={() => {
          setStatusOrder(null);

          setRefreshKey(
            (value) =>
              value + 1,
          );
        }}
      />
    </div>
  );
}