"use client";

import {
  CalendarDays,
  ChefHat,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  PencilLine,
  RefreshCw,
  Search,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

export type FoodOrder = {
  id: number;
  orderNumber: string;
  guestName: string;
  email: string;
  phoneCode: string;
  phoneNumber: string;
  address: string;
  specialInstructions: string;

  status:
    | "requested"
    | "approved"
    | "rejected"
    | "processing"
    | "delivering"
    | "delivered";

  subtotal: number;
  discount: number;
  taxableAmount: number;
  taxPercentage: number;
  cgstAmount: number;
  sgstAmount: number;
  totalTaxAmount: number;
  grandTotal: number;

  paymentMethod: string;
  paymentStatus: string;
  transactionId: string;
  rejectionReason: string;

  itemCount: number;
  totalQuantity: number;
  itemSummary: string;
  createdAt: string;
};

export type FoodOrderPagination = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

type FoodOrdersTableProps = {
  orders: FoodOrder[];
  loading: boolean;

  searchTerm: string;
  onSearchChange: (value: string) => void;

  status: string;
  onStatusChange: (value: string) => void;

  sortBy: string;
  onSortByChange: (value: string) => void;

  selectedDate: string;
  maxDate: string;
  onDateChange: (value: string) => void;

  pagination: FoodOrderPagination;
  currentPage: number;

  onPreviousPage: () => void;
  onNextPage: () => void;
  onRefresh: () => void;

  onView: (order: FoodOrder) => void;

  onStatusUpdate: (order: FoodOrder) => void;
};

const statusOptions = [
  "All",
  "requested",
  "approved",
  "processing",
  "delivering",
  "delivered",
  "rejected",
];

const statusClass: Record<FoodOrder["status"], string> = {
  requested: "border-amber-200 bg-amber-50 text-amber-700",

  approved: "border-blue-200 bg-blue-50 text-blue-700",

  processing: "border-violet-200 bg-violet-50 text-violet-700",

  delivering: "border-cyan-200 bg-cyan-50 text-cyan-700",

  delivered: "border-emerald-200 bg-emerald-50 text-emerald-700",

  rejected: "border-red-200 bg-red-50 text-red-700",
};

const statusLabels: Record<FoodOrder["status"], string> = {
  requested: "Pending",
  approved: "Approved",
  processing: "Processing",
  delivering: "Out for Serving",
  delivered: "Delivered",
  rejected: "Rejected",
};

const tableHeaders = [
  "ORDER / GUEST",
  "ITEMS",
  "STATUS",
  "ORDERED ON",
  "ACTIONS",
];

const formatCurrency = (value: unknown) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const formatDateTime = (value: string) => {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatPickerDate = (value: string) => {
  if (!value) {
    return "Select date";
  }

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) {
    return "Select date";
  }

  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const parseDate = (value: string) => {
  if (!value) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) {
    return null;
  }

  return new Date(year, month - 1, day);
};

const toDateValue = (date: Date) => {
  const year = date.getFullYear();

  const month = String(date.getMonth() + 1).padStart(2, "0");

  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const monthLabel = (date: Date) =>
  date.toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });

const isSameDate = (first: Date, second: Date) =>
  first.getFullYear() === second.getFullYear() &&
  first.getMonth() === second.getMonth() &&
  first.getDate() === second.getDate();

function FoodOrdersDatePicker({
  value,
  max,
  onChange,
}: {
  value: string;
  max: string;
  onChange: (value: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedDate = parseDate(value);

  const fallbackDate = parseDate(max) || new Date();

  const [isOpen, setIsOpen] = useState(false);

  const [viewDate, setViewDate] = useState(
    selectedDate
      ? new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
      : new Date(fallbackDate.getFullYear(), fallbackDate.getMonth(), 1),
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isOpen]);

  useEffect(() => {
    const nextSelectedDate = parseDate(value);

    if (!nextSelectedDate) {
      return;
    }

    setViewDate(
      new Date(nextSelectedDate.getFullYear(), nextSelectedDate.getMonth(), 1),
    );
  }, [value]);

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(
      viewDate.getFullYear(),
      viewDate.getMonth(),
      1,
    );

    const gridStart = new Date(firstDayOfMonth);

    const mondayBasedOffset = (firstDayOfMonth.getDay() + 6) % 7;

    gridStart.setDate(gridStart.getDate() - mondayBasedOffset);

    return Array.from(
      {
        length: 42,
      },
      (_, index) => {
        const date = new Date(gridStart);

        date.setDate(gridStart.getDate() + index);

        return date;
      },
    );
  }, [viewDate]);

  const maximumDate = parseDate(max);

  const isDisabled = (date: Date) => {
    if (!maximumDate) {
      return false;
    }

    const normalizedDate = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    );

    const normalizedMaximum = new Date(
      maximumDate.getFullYear(),
      maximumDate.getMonth(),
      maximumDate.getDate(),
    );

    return normalizedDate > normalizedMaximum;
  };

  const changeMonth = (offset: number) => {
    setViewDate(
      (previous) =>
        new Date(previous.getFullYear(), previous.getMonth() + offset, 1),
    );
  };

  const isNextMonthDisabled = maximumDate
    ? new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1) >
      new Date(maximumDate.getFullYear(), maximumDate.getMonth(), 1)
    : false;

  return (
    <div ref={containerRef} className="relative z-40 min-w-0">
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        className={`flex w-full min-w-0 items-center gap-3 rounded-lg border bg-white px-3 py-2.5 text-left text-sm transition-colors ${
          isOpen
            ? "border-[#b89565] ring-2 ring-[#b89565]/10"
            : "border-gray-200 hover:border-[#b89565]"
        }`}
        aria-expanded={isOpen}
        aria-label="Select order date"
      >
        <CalendarDays size={17} className="shrink-0 text-[#b89565]" />

        <span className="min-w-0 flex-1 truncate font-medium text-gray-700">
          {formatPickerDate(value)}
        </span>

        <ChevronDown
          size={15}
          className={`shrink-0 text-gray-400 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full z-[100] mt-2 w-[290px] max-w-[calc(100vw-2rem)] rounded-2xl border border-gray-100 bg-white p-4 shadow-2xl">
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:bg-gray-50 hover:text-[#0F2C23]"
              aria-label="Previous month"
            >
              <ChevronLeft size={16} />
            </button>

            <p className="text-sm font-bold text-[#0F2C23]">
              {monthLabel(viewDate)}
            </p>

            <button
              type="button"
              onClick={() => changeMonth(1)}
              disabled={isNextMonthDisabled}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:bg-gray-50 hover:text-[#0F2C23] disabled:cursor-not-allowed disabled:opacity-30"
              aria-label="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="mb-2 grid grid-cols-7 text-center">
            {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((day) => (
              <span
                key={day}
                className="py-1 text-[10px] font-bold uppercase text-gray-400"
              >
                {day}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((date) => {
              const dateValue = toDateValue(date);

              const selected = selectedDate
                ? isSameDate(date, selectedDate)
                : false;

              const outsideMonth = date.getMonth() !== viewDate.getMonth();

              const disabled = isDisabled(date);

              return (
                <button
                  key={dateValue}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    onChange(dateValue);

                    setIsOpen(false);
                  }}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold transition-colors ${
                    selected
                      ? "bg-[#0F2C23] text-white shadow-sm"
                      : outsideMonth
                        ? "text-gray-300 hover:bg-gray-50"
                        : "text-gray-700 hover:bg-[#f8f3eb] hover:text-[#0F2C23]"
                  } disabled:cursor-not-allowed disabled:text-gray-200 disabled:hover:bg-transparent`}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-end border-t border-gray-100 pt-3">
            <button
              type="button"
              onClick={() => {
                const todayValue = max || toDateValue(new Date());

                onChange(todayValue);

                setIsOpen(false);
              }}
              className="text-xs font-bold text-[#0F2C23] transition-colors hover:text-[#b89565]"
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const canFoodUpdateStatus = (status: FoodOrder["status"]) =>
  status === "requested" || status === "approved" || status === "processing";

const getStatusActionTitle = (status: FoodOrder["status"]) => {
  if (status === "delivering") {
    return "Waiting for manager to mark this order delivered";
  }

  if (status === "delivered") {
    return "Delivered orders cannot be updated by the kitchen";
  }

  if (status === "rejected") {
    return "Rejected orders cannot be updated";
  }

  return "Update order status";
};

export default function FoodOrdersTable({
  orders,
  loading,
  searchTerm,
  onSearchChange,
  status,
  onStatusChange,
  sortBy,
  onSortByChange,
  selectedDate,
  maxDate,
  onDateChange,
  pagination,
  currentPage,
  onPreviousPage,
  onNextPage,
  onRefresh,
  onView,
  onStatusUpdate,
}: FoodOrdersTableProps) {
  const startEntry =
    pagination.totalItems === 0
      ? 0
      : (pagination.currentPage - 1) * pagination.pageSize + 1;

  const endEntry = Math.min(
    pagination.currentPage * pagination.pageSize,
    pagination.totalItems,
  );

  const totalPages = pagination.totalPages;

  return (
    <div className="relative flex w-full min-w-0 flex-col rounded-2xl border border-gray-100 bg-white shadow-sm">
      {/* Filters */}
      <div className="relative z-30 grid w-full grid-cols-1 gap-4 rounded-t-2xl border-b border-gray-100 bg-white p-4 sm:p-5 xl:grid-cols-[minmax(260px,1.2fr)_minmax(0,2fr)_auto] xl:items-end">
        {/* Search */}
        <div>
          <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
            Search
          </span>

          <div className="relative w-full">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search order, guest, phone or item..."
              className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-4 text-sm outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
            />
          </div>
        </div>

        {/* Date, status and sorting */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
              Order Date
            </span>

            <FoodOrdersDatePicker
              value={selectedDate}
              max={maxDate}
              onChange={onDateChange}
            />
          </div>

          <div>
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
              Order Status
            </span>

            <select
              value={status}
              onChange={(event) => onStatusChange(event.target.value)}
              className="w-full min-w-0 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
              aria-label="Filter order status"
            >
              {statusOptions.map((option) => (
                <option key={option} value={option}>
                  {option === "All"
                    ? "All Statuses"
                    : statusLabels[option as FoodOrder["status"]]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
              Sort By
            </span>

            <select
              value={sortBy}
              onChange={(event) => onSortByChange(event.target.value)}
              className="w-full min-w-0 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
              aria-label="Sort food orders"
            >
              <option value="latestOrder">Latest Orders</option>

              <option value="oldestOrder">Oldest Orders</option>

              <option value="highestAmount">Highest Amount</option>

              <option value="lowestAmount">Lowest Amount</option>
            </select>
          </div>
        </div>

        {/* Refresh */}
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="mb-0.5 flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 text-sm font-medium text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60 sm:flex-none"
            aria-label="Refresh food orders"
            title="Refresh food orders"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {/* Count and pagination */}
      <div className="flex w-full shrink-0 items-center justify-between gap-4 border-b border-gray-100 p-4 text-sm text-gray-500 sm:p-5">
        <div>
          {!loading && pagination.totalItems > 0 ? (
            <p className="whitespace-nowrap">
              Showing {startEntry} to {endEntry} of {pagination.totalItems}{" "}
              orders
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPreviousPage}
            disabled={currentPage === 1 || loading}
            className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 bg-white text-gray-500 transition-colors hover:bg-gray-50 hover:text-[#0F2C23] disabled:cursor-not-allowed disabled:opacity-50"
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
            disabled={currentPage === totalPages || totalPages === 0 || loading}
            className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 bg-white text-gray-500 transition-colors hover:bg-gray-50 hover:text-[#0F2C23] disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Next page"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="relative w-full overflow-auto rounded-b-2xl bg-white [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300 hover:[&::-webkit-scrollbar-thumb]:bg-gray-400 [&::-webkit-scrollbar-track]:bg-gray-50">
        {loading ? (
          <div className="flex min-h-80 flex-col items-center justify-center text-gray-400">
            <Loader2 size={28} className="mb-3 animate-spin text-[#0F2C23]" />

            <p className="font-bold">Loading kitchen orders...</p>
          </div>
        ) : (
          <table className="w-full border-collapse">
            <thead className="sticky top-0 z-20 bg-white shadow-sm">
              <tr>
                {tableHeaders.map((header) => (
                  <th
                    key={header}
                    className={`whitespace-nowrap border-b border-gray-100 bg-white/95 p-4 text-[11px] font-bold uppercase tracking-wider text-[#64748b] backdrop-blur-sm ${
                      header === "ORDER / GUEST" || header === "ITEMS"
                        ? "text-left"
                        : "text-center"
                    } ${
                      header === "ACTIONS"
                        ? "sticky right-0 z-30 shadow-[-4px_0_10px_rgba(0,0,0,0.03)]"
                        : ""
                    }`}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="bg-white">
              {orders.map((order) => {
                const canUpdate = canFoodUpdateStatus(order.status);

                return (
                  <tr
                    key={order.id}
                    className="group border-b border-gray-50 transition-colors last:border-none hover:bg-slate-50/60"
                  >
                    <td className="p-4 text-left align-middle">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E6F0ED] text-[#0F2C23]">
                          <ChefHat size={17} />
                        </div>

                        <div className="min-w-0">
                          <p className="font-bold text-[#0F2C23]">
                            {order.orderNumber}
                          </p>

                          <p className="mt-1 max-w-48 truncate text-sm font-medium text-gray-600">
                            {order.guestName}
                          </p>

                          <p className="mt-1 text-xs text-gray-400">
                            Order #{order.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="max-w-[330px] p-4 text-left align-middle">
                      <p className="line-clamp-2 text-sm font-medium leading-6 text-gray-600">
                        {order.itemSummary || "No items"}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {order.itemCount} item line
                        {order.itemCount === 1 ? "" : "s"}
                        {" · "}
                        {order.totalQuantity} total quantity
                      </p>
                    </td>

                    <td className="p-4 text-center align-middle">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-full border px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider ${statusClass[order.status]}`}
                      >
                        {statusLabels[order.status]}
                      </span>

                      {order.status === "rejected" && order.rejectionReason && (
                        <p
                          className="mx-auto mt-2 max-w-40 truncate text-xs text-red-500"
                          title={order.rejectionReason}
                        >
                          {order.rejectionReason}
                        </p>
                      )}
                    </td>

                    <td className="p-4 text-center align-middle">
                      <span className="text-sm font-medium text-slate-600">
                        {formatDateTime(order.createdAt)}
                      </span>
                    </td>

                    <td className="p-4 text-center align-middle">
                      <p className="whitespace-nowrap text-sm font-medium text-slate-600">
                        {order.phoneCode} {order.phoneNumber}
                      </p>

                      <p className="mx-auto mt-1 max-w-48 truncate text-xs text-gray-400">
                        {order.email || "—"}
                      </p>
                    </td>

                    <td className="p-4 text-center align-middle">
                      <span className="whitespace-nowrap font-bold text-[#0F2C23]">
                        {formatCurrency(order.grandTotal)}
                      </span>
                    </td>

                    <td className="sticky right-0 z-20 bg-white p-4 text-center align-middle shadow-[-4px_0_10px_rgba(0,0,0,0.03)] transition-colors group-hover:bg-slate-50">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => onView(order)}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition-colors hover:border-[#b89565] hover:text-[#0F2C23]"
                          aria-label={`View ${order.orderNumber}`}
                          title="View order"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => onStatusUpdate(order)}
                          disabled={!canUpdate}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#0F2C23]/15 bg-[#f8faf9] text-[#0F2C23] transition-colors hover:border-[#b89565] hover:bg-[#f8f3eb] disabled:cursor-not-allowed disabled:border-gray-100 disabled:bg-gray-50 disabled:text-gray-300"
                          aria-label={`Update status for ${order.orderNumber}`}
                          title={getStatusActionTitle(order.status)}
                        >
                          <PencilLine size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {orders.length === 0 && (
                <tr>
                  <td colSpan={7} className="bg-white py-16 text-center">
                    <ChefHat size={34} className="mx-auto mb-3 text-gray-300" />

                    <p className="font-bold text-gray-500">
                      No kitchen orders found
                    </p>

                    <p className="mt-1 text-sm text-gray-400">
                      Change the date or selected filters.
                    </p>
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