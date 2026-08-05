"use client";

import {
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CreditCard,
  Edit2,
  Eye,
  FileSpreadsheet,
  RefreshCw,
  Search,
  Trash2,
  Truck,
  User,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

export type FoodOrderListItem = {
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

type Props = {
  mode: "manager" | "chef";
  actorRole?: "admin" | "manager" | "chef";

  canEdit?: boolean;
  canDelete?: boolean;

  orders: FoodOrderListItem[];
  loading: boolean;

  searchTerm: string;
  onSearchChange: (value: string) => void;

  status: string;
  onStatusChange: (value: string) => void;

  paymentStatus?: string;
  onPaymentStatusChange?: (value: string) => void;

  sortBy: string;
  onSortByChange: (value: string) => void;

  fromDate: string;
  toDate: string;
  today: string;
  onFromDateChange: (value: string) => void;
  onToDateChange: (value: string) => void;
  onClearDates: () => void;

  pagination: FoodOrderPagination;
  currentPage: number;
  onPreviousPage: () => void;
  onNextPage: () => void;

  onExport?: () => void;
  onRefresh: () => void;

  onView: (order: FoodOrderListItem) => void;
  onEdit?: (order: FoodOrderListItem) => void;
  onUpdatePayment?: (order: FoodOrderListItem) => void;
  onDelete?: (order: FoodOrderListItem) => void;
  onTransition?: (
    order: FoodOrderListItem,
    status: FoodOrderListItem["status"],
  ) => void;
  updatingOrderId?: number | null;
};

const tableHeaders = [
  { label: "GUEST / ORDER" },
  { label: "PAYMENT" },
  { label: "STATUS" },
  { label: "ITEMS" },
  { label: "ORDERED ON" },
  { label: "CONTACT" },
  { label: "AMOUNT" },
  { label: "ACTIONS" },
];

const statusOptions = [
  "All",
  "requested",
  "approved",
  "rejected",
  "processing",
  "delivering",
  "delivered",
];

const statusLabel = (value: string) =>
  value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

const formatCurrency = (value: unknown) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const formatDateTime = (value: string) => {
  if (!value) return "—";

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

const formatFilterDate = (date: string | null) => {
  if (!date) return "—";

  const [year, month, day] = String(date).slice(0, 10).split("-").map(Number);

  if (!year || !month || !day) {
    return "—";
  }

  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const parseDate = (value: string) => {
  if (!value) return null;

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

function DatePickerField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: string;
  min?: string;
  max?: string;
  onChange: (value: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedDate = parseDate(value);
  const fallbackDate = parseDate(max || "") || new Date();

  const [isOpen, setIsOpen] = useState(false);

  const [viewDate, setViewDate] = useState(
    selectedDate
      ? new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
      : new Date(fallbackDate.getFullYear(), fallbackDate.getMonth(), 1),
  );

  useEffect(() => {
    if (!isOpen) return;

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

    if (!nextSelectedDate) return;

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

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(gridStart);

      date.setDate(gridStart.getDate() + index);

      return date;
    });
  }, [viewDate]);

  const minDate = parseDate(min || "");
  const maxDate = parseDate(max || "");

  const isDisabled = (date: Date) => {
    const normalized = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    );

    return Boolean(
      (minDate && normalized < minDate) || (maxDate && normalized > maxDate),
    );
  };

  const changeMonth = (offset: number) => {
    setViewDate(
      (previous) =>
        new Date(previous.getFullYear(), previous.getMonth() + offset, 1),
    );
  };

  return (
    <div ref={containerRef} className="relative min-w-0">
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        className={`flex w-full min-w-0 items-center gap-3 rounded-lg border bg-white px-4 py-1.5 text-left transition-colors ${
          isOpen
            ? "border-[#b89565] ring-2 ring-[#b89565]/10"
            : "border-gray-200 hover:border-[#b89565]"
        }`}
        aria-expanded={isOpen}
      >
        <CalendarDays size={17} className="shrink-0 text-[#b89565]" />

        <span className="min-w-0 flex-1">
          <span className="block text-[8px] font-bold uppercase tracking-[0.12em] text-gray-400">
            {label}
          </span>

          <span className="block truncate text-xs font-semibold text-gray-700">
            {value ? formatFilterDate(value) : "Select date"}
          </span>
        </span>

        <ChevronDown
          size={15}
          className={`shrink-0 text-gray-400 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute left-0 top-full z-[80] mt-2 w-[290px] max-w-[calc(100vw-2rem)] rounded-2xl border border-gray-100 bg-white p-4 shadow-2xl">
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
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:bg-gray-50 hover:text-[#0F2C23]"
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
                const todayValue = toDateValue(new Date());

                const nextValue = max && max < todayValue ? max : todayValue;

                if (!isDisabled(parseDate(nextValue) || new Date())) {
                  onChange(nextValue);
                }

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

const getPaymentStatusStyle = (status: string) => {
  const normalizedStatus = status.trim().toLowerCase();

  if (normalizedStatus === "paid") {
    return "border border-[#d1fae5] bg-[#ecfdf5] text-[#047857]";
  }

  if (normalizedStatus === "cancelled" || normalizedStatus === "refunded") {
    return "border border-[#fee2e2] bg-[#fef2f2] text-[#ef4444]";
  }

  return "border border-[#ffedd5] bg-[#fff7ed] text-[#ea580c]";
};

const getOrderStatusStyle = (status: FoodOrderListItem["status"]) => {
  if (status === "delivered") {
    return "border border-[#d1fae5] bg-[#ecfdf5] text-[#047857]";
  }

  if (status === "rejected") {
    return "border border-[#fee2e2] bg-[#fef2f2] text-[#ef4444]";
  }

  if (status === "approved") {
    return "border border-blue-100 bg-blue-50 text-blue-700";
  }

  if (status === "processing") {
    return "border border-violet-100 bg-violet-50 text-violet-700";
  }

  if (status === "delivering") {
    return "border border-cyan-100 bg-cyan-50 text-cyan-700";
  }

  return "border border-[#ffedd5] bg-[#fff7ed] text-[#ea580c]";
};

export default function FoodOrdersTable({
  mode,
  actorRole = mode === "chef" ? "chef" : "manager",
  canEdit = false,
  canDelete = false,
  orders,
  loading,
  searchTerm,
  onSearchChange,
  status,
  onStatusChange,
  paymentStatus = "All",
  onPaymentStatusChange,
  sortBy,
  onSortByChange,
  fromDate,
  toDate,
  today,
  onFromDateChange,
  onToDateChange,
  onClearDates,
  pagination,
  currentPage,
  onPreviousPage,
  onNextPage,
  onExport,
  onRefresh,
  onView,
  onEdit,
  onUpdatePayment,
  onDelete,
  onTransition,
  updatingOrderId = null,
}: Props) {
  const totalPages = pagination.totalPages;

  const startEntry =
    pagination.totalItems === 0
      ? 0
      : (pagination.currentPage - 1) * pagination.pageSize + 1;

  const endEntry = Math.min(
    pagination.currentPage * pagination.pageSize,
    pagination.totalItems,
  );

  const hasCustomDates = Boolean(fromDate || toDate !== today);

  return (
    <div className="flex w-full flex-col rounded-2xl border border-gray-100 bg-white shadow-sm">
      {/* Filters */}
      <div className="grid w-full grid-cols-1 gap-4 border-b border-gray-100 bg-white p-4 sm:p-5 xl:grid-cols-2">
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
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search order, guest, contact or food item..."
              className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-4 text-sm outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div>
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
              Order Status
            </span>

            <select
              value={status}
              onChange={(event) => onStatusChange(event.target.value)}
              className="w-full min-w-0 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
              aria-label="Filter food-order status"
            >
              {statusOptions.map((item) => (
                <option key={item} value={item}>
                  {item === "All" ? "All Statuses" : statusLabel(item)}
                </option>
              ))}
            </select>
          </div>

          {mode === "manager" ? (
            <div>
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
                Payment Status
              </span>

              <select
                value={paymentStatus}
                onChange={(event) =>
                  onPaymentStatusChange?.(event.target.value)
                }
                className="w-full min-w-0 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
                aria-label="Filter food-order payment status"
              >
                <option value="All">All Payments</option>
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
                <option value="Refunded">Refunded</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          ) : (
            <div className="hidden md:block" />
          )}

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

        <div className="flex w-full flex-col items-start justify-between gap-1 md:w-[400px] lg:w-full">
          <div className="w-full">
            <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
              Date Range
            </span>

            <div
              className={`grid w-full items-center gap-2 md:gap-3 ${
                hasCustomDates
                  ? "grid-cols-[minmax(0,1fr)_minmax(0,1fr)_40px]"
                  : "grid-cols-2"
              }`}
            >
              <div className="min-w-0">
                <DatePickerField
                  label="Start Date"
                  value={fromDate}
                  max={toDate || today}
                  onChange={onFromDateChange}
                />
              </div>

              <div className="min-w-0">
                <DatePickerField
                  label="End Date"
                  value={toDate}
                  min={fromDate || undefined}
                  max={today}
                  onChange={onToDateChange}
                />
              </div>

              {hasCustomDates && (
                <button
                  type="button"
                  onClick={onClearDates}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-red-200 bg-red-600 text-white transition-colors hover:bg-red-700"
                  title="Clear selected date range"
                  aria-label="Clear selected date range"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>

          <p className="mt-0.5 text-xs text-gray-400">
            Showing orders created inside this range.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 md:gap-3">
          {onExport && (
            <button
              type="button"
              onClick={onExport}
              className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 px-4 text-sm font-medium text-white shadow-md transition-colors hover:bg-green-700 md:flex-none"
            >
              <FileSpreadsheet size={18} />
              Export Excel
            </button>
          )}

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 text-sm font-medium text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60 md:flex-none"
            title="Refresh food orders"
            aria-label="Refresh food orders"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {/* Result count and compact pagination */}
      <div className="flex w-full shrink-0 items-center justify-between gap-4 bg-[#f8faf9] border-b border-gray-100 p-4 text-sm text-gray-500 sm:p-5">
        <div>
          {!loading && pagination.totalItems > 0 ? (
            <p className="whitespace-nowrap">
              Showing {startEntry} to {endEntry} of {pagination.totalItems}{" "}
              orders
            </p>
          ) : null}
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPreviousPage}
            disabled={currentPage === 1 || loading}
            className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Previous food-orders page"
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
            className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Next food-orders page"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="relative w-full overflow-x-auto bg-white">
        {loading ? (
          <div className="py-20 text-center font-bold text-gray-400">
            Loading Food Orders from Database...
          </div>
        ) : (
          <table className="w-full min-w-[1120px] border-collapse">
            <thead className="sticky top-0 z-20 bg-white shadow-sm">
              <tr className="text-center">
                {tableHeaders.map((header) => (
                  <th
                    key={header.label}
                    className={`whitespace-nowrap border-b border-gray-100 bg-white/95 px-2 py-4 text-[12px] font-bold tracking-wider text-[#64748b] backdrop-blur-sm ${
                      header.label === "ACTIONS" ? "sticky right-0 z-30" : ""
                    }`}
                  >
                    {header.label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="bg-white">
              {orders.map((order) => {
                const isUpdating = updatingOrderId === order.id;

                const canDeleteOrder =
                  canDelete &&
                  mode === "manager" &&
                  Boolean(onDelete) &&
                  (actorRole === "admin" ||
                    ["requested", "rejected", "delivered"].includes(
                      order.status,
                    ));

                return (
                  <tr
                    key={order.id}
                    className="group border-b border-gray-50 text-center transition-colors last:border-none hover:bg-slate-50/50"
                  >
                    <td className="p-4 text-left align-middle">
                      <div className="flex items-center gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-[#f8fafc]">
                          <User size={18} className="text-gray-400" />
                        </div>

                        <div className="min-w-0">
                          <h2
                            className="block max-w-[150px] cursor-pointer truncate text-left text-[15px] font-bold text-[#047857] transition-colors hover:text-[#065f46]"
                            title={order.guestName}
                          >
                            {order.guestName}
                          </h2>

                          <p className="mt-0.5 max-w-[170px] truncate text-xs font-medium tracking-wide text-[#94a3b8]">
                            {order.orderNumber}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-4 text-center align-middle">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider ${getPaymentStatusStyle(
                          order.paymentStatus,
                        )}`}
                      >
                        {order.paymentStatus || "Pending"}
                      </span>

                      <p className="mt-1 text-[11px] font-medium text-gray-400">
                        {order.paymentMethod || "—"}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-3 py-4 text-center align-middle text-[11px] font-bold uppercase">
                      <span
                        className={`rounded-full px-3 py-1.5 ${getOrderStatusStyle(
                          order.status,
                        )}`}
                      >
                        {statusLabel(order.status)}
                      </span>

                      {order.status === "rejected" && order.rejectionReason && (
                        <p
                          className="mx-auto mt-2 max-w-40 truncate text-[11px] font-medium normal-case text-red-500"
                          title={order.rejectionReason}
                        >
                          {order.rejectionReason}
                        </p>
                      )}
                    </td>

                    <td className="max-w-[270px] px-3 py-4 text-center align-middle">
                      <p
                        className="mx-auto max-w-[250px] truncate text-[13px] font-medium text-gray-500"
                        title={order.itemSummary || "No items"}
                      >
                        {order.itemSummary || "No items"}
                      </p>

                      <p className="mt-1 whitespace-nowrap text-[11px] font-medium text-gray-400">
                        {order.itemCount} item
                        {order.itemCount === 1 ? "" : "s"} ·{" "}
                        {order.totalQuantity} quantity
                      </p>
                    </td>

                    <td className="px-3 py-4 text-center align-middle">
                      <span className="whitespace-nowrap text-[13px] font-medium text-gray-500">
                        {formatDateTime(order.createdAt)}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-3 py-4 align-middle">
                      <span className="text-[13px] font-medium text-gray-500">
                        {order.phoneCode} {order.phoneNumber}
                      </span>

                      <p className="mx-auto mt-1 max-w-[180px] truncate text-[11px] text-gray-400">
                        {order.email || "—"}
                      </p>
                    </td>

                    <td className="px-3 py-4 text-center align-middle">
                      <p className="whitespace-nowrap text-[13px] font-bold text-[#334155]">
                        {formatCurrency(order.grandTotal)}
                      </p>
                    </td>

                    <td className="sticky right-0 z-20 overflow-hidden bg-white p-4 group-hover:bg-slate-50">
                      <div className="flex items-center justify-center gap-2 text-gray-500">
                        <button
                          type="button"
                          onClick={() => onView(order)}
                          className="cursor-pointer rounded-lg border border-gray-200 bg-white p-2 transition-all hover:border-blue-300 hover:text-blue-600"
                          title="View food-order details"
                          aria-label={`View ${order.orderNumber}`}
                        >
                          <Eye size={16} />
                        </button>

                        {mode === "manager" &&
                          canEdit &&
                          order.status === "requested" &&
                          onEdit && (
                            <button
                              type="button"
                              onClick={() => onEdit(order)}
                              className="cursor-pointer rounded-lg border border-gray-200 bg-white p-2 transition-all hover:border-yellow-300 hover:text-yellow-600"
                              title="Edit food order"
                              aria-label={`Edit ${order.orderNumber}`}
                            >
                              <Edit2 size={16} />
                            </button>
                          )}

                        {mode === "manager" && canEdit && onUpdatePayment && (
                          <button
                            type="button"
                            onClick={() => onUpdatePayment(order)}
                            className="cursor-pointer rounded-lg border border-gray-200 bg-white p-2 transition-all hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-600"
                            title="Update payment"
                            aria-label={`Update payment for ${order.orderNumber}`}
                          >
                            <CreditCard size={16} />
                          </button>
                        )}

                        {mode === "manager" &&
                          canEdit &&
                          order.status === "delivering" &&
                          onTransition && (
                            <button
                              type="button"
                              onClick={() => onTransition(order, "delivered")}
                              disabled={isUpdating}
                              className="cursor-pointer rounded-lg border border-emerald-200 bg-white p-2 text-emerald-600 transition-all hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
                              title="Mark order delivered"
                              aria-label={`Mark ${order.orderNumber} delivered`}
                            >
                              <CheckCircle2 size={16} />
                            </button>
                          )}

                        {mode === "chef" &&
                          order.status === "requested" &&
                          onTransition && (
                            <>
                              <button
                                type="button"
                                onClick={() => onTransition(order, "approved")}
                                disabled={isUpdating}
                                className="cursor-pointer rounded-lg border border-blue-200 bg-white p-2 text-blue-600 transition-all hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                                title="Approve food order"
                                aria-label={`Approve ${order.orderNumber}`}
                              >
                                <CheckCircle2 size={16} />
                              </button>

                              <button
                                type="button"
                                onClick={() => onTransition(order, "rejected")}
                                disabled={isUpdating}
                                className="cursor-pointer rounded-lg border border-red-200 bg-white p-2 text-red-600 transition-all hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                title="Reject food order"
                                aria-label={`Reject ${order.orderNumber}`}
                              >
                                <X size={16} />
                              </button>
                            </>
                          )}

                        {mode === "chef" &&
                          order.status === "approved" &&
                          onTransition && (
                            <button
                              type="button"
                              onClick={() => onTransition(order, "processing")}
                              disabled={isUpdating}
                              className="cursor-pointer rounded-lg border border-violet-200 bg-white p-2 text-violet-600 transition-all hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-50"
                              title="Start preparing order"
                              aria-label={`Start preparing ${order.orderNumber}`}
                            >
                              <Clock3 size={16} />
                            </button>
                          )}

                        {mode === "chef" &&
                          order.status === "processing" &&
                          onTransition && (
                            <button
                              type="button"
                              onClick={() => onTransition(order, "delivering")}
                              disabled={isUpdating}
                              className="cursor-pointer rounded-lg border border-cyan-200 bg-white p-2 text-cyan-600 transition-all hover:bg-cyan-50 disabled:cursor-not-allowed disabled:opacity-50"
                              title="Send order for serving"
                              aria-label={`Send ${order.orderNumber} for serving`}
                            >
                              <Truck size={16} />
                            </button>
                          )}

                        {canDeleteOrder && onDelete && (
                          <button
                            type="button"
                            onClick={() => onDelete(order)}
                            className="cursor-pointer rounded-lg border border-gray-200 bg-white p-2 transition-all hover:border-red-300 hover:text-red-600"
                            title="Delete food order"
                            aria-label={`Delete ${order.orderNumber}`}
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {orders.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="bg-white py-16 text-center font-medium text-gray-400"
                  >
                    No records found.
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
            onClick={onPreviousPage}
            disabled={currentPage === 1 || loading}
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
            disabled={currentPage === totalPages || totalPages === 0 || loading}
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