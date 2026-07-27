"use client";

import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Eye,
  Loader2,
  Package,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type Pagination = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

type InventoryTableProps = {
  entries: any[];
  categories: string[];
  loading: boolean;
  errorMessage: string;

  searchTerm: string;
  onSearchChange: (value: string) => void;

  categoryFilter: string;
  onCategoryChange: (value: string) => void;

  statusFilter: string;
  onStatusChange: (value: string) => void;

  fromDate: string;
  toDate: string;
  today: string;
  onFromDateChange: (value: string) => void;
  onToDateChange: (value: string) => void;
  onClearDates: () => void;

  pagination: Pagination;
  currentPage: number;
  onPageChange: (page: number) => void;

  onRefresh: () => void;
  onView: (itemId: number) => void;
  onEdit: (itemId: number) => void;
};

const tableHeaders = [
  { label: "DATE", align: "text-center" },
  { label: "ITEM", align: "text-left" },
  { label: "CATEGORY", align: "text-center" },
  { label: "SUPPLIER", align: "text-center" },
  { label: "INVOICE", align: "text-center" },
  { label: "QUANTITY", align: "text-center" },
  { label: "UNIT PRICE", align: "text-center" },
  { label: "TOTAL", align: "text-center" },
  { label: "STATUS", align: "text-center" },
  { label: "ACTIONS", align: "text-center" },
];

const formatDate = (date: string | null | undefined) => {
  if (!date) return "—";

  const [year, month, day] = String(date).slice(0, 10).split("-").map(Number);

  if (!year || !month || !day) return "—";

  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const parseDate = (value: string) => {
  if (!value) return null;

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) return null;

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
    if (!selectedDate) return;

    setViewDate(
      new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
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
      (minDate && normalized < minDate) ||
        (maxDate && normalized > maxDate),
    );
  };

  const changeMonth = (offset: number) => {
    setViewDate(
      (previous) =>
        new Date(
          previous.getFullYear(),
          previous.getMonth() + offset,
          1,
        ),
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
        <CalendarDays
          size={17}
          className="shrink-0 text-[#b89565]"
        />

        <span className="min-w-0 flex-1">
          <span className="block text-[8px] font-bold uppercase tracking-[0.12em] text-gray-400">
            {label}
          </span>

          <span className="block truncate text-xs font-semibold text-gray-700">
            {value ? formatDate(value) : "Select date"}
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

          <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
            <button
              type="button"
              onClick={() => {
                onChange("");
                setIsOpen(false);
              }}
              className="text-xs font-semibold text-gray-400 transition-colors hover:text-red-500"
            >
              Clear
            </button>

            <button
              type="button"
              onClick={() => {
                const nextValue = max || toDateValue(new Date());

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

export default function InventoryTable({
  entries,
  categories,
  loading,
  errorMessage,
  searchTerm,
  onSearchChange,
  categoryFilter,
  onCategoryChange,
  statusFilter,
  onStatusChange,
  fromDate,
  toDate,
  today,
  onFromDateChange,
  onToDateChange,
  onClearDates,
  pagination,
  currentPage,
  onPageChange,
  onRefresh,
  onView,
  onEdit,
}: InventoryTableProps) {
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
    <div className="relative flex w-full min-w-0 flex-col rounded-2xl border border-gray-100 bg-white shadow-sm">
      {/* Filters */}
      <div className="relative z-40 grid w-full shrink-0 grid-cols-1 gap-4 border-b border-gray-100 bg-white p-4 sm:p-5 md:grid-cols-2">
        {/* Row 1 / Child 1: Search */}
        <div className="relative min-w-0">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={16}
          />

          <input
            type="text"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search item, code, invoice..."
            className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-4 text-sm outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
          />
        </div>

        {/* Row 1 / Child 2: Category and status */}
        <div className="grid min-w-0 grid-cols-2 gap-3">
          <select
            value={categoryFilter}
            onChange={(event) => onCategoryChange(event.target.value)}
            className="w-full min-w-0 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] sm:px-4"
            aria-label="Filter inventory category"
          >
            <option value="All">All Categories</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(event) => onStatusChange(event.target.value)}
            className="w-full min-w-0 cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] sm:px-4"
            aria-label="Filter inventory status"
          >
            <option value="All">All Status</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
        </div>

        <div
          className={`grid min-w-0 items-center gap-2 md:col-span-2 md:gap-3 ${
            hasCustomDates
              ? "grid-cols-[minmax(0,1fr)_minmax(0,1fr)_40px_40px] md:grid-cols-[minmax(180px,240px)_minmax(180px,240px)_40px_minmax(0,1fr)]"
              : "grid-cols-[minmax(0,1fr)_minmax(0,1fr)_40px] md:grid-cols-[minmax(180px,240px)_minmax(180px,240px)_minmax(0,1fr)]"
          }`}
        >
          <DatePickerField
            label="From Date"
            value={fromDate}
            max={toDate || today}
            onChange={onFromDateChange}
          />

          <DatePickerField
            label="To Date"
            value={toDate}
            min={fromDate || undefined}
            max={today}
            onChange={onToDateChange}
          />

          {hasCustomDates && (
            <button
              type="button"
              onClick={onClearDates}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-600 transition-colors hover:bg-red-100"
              title="Clear selected dates"
              aria-label="Clear selected dates"
            >
              <X size={17} />
            </button>
          )}

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="flex h-10 w-10 shrink-0 items-center justify-center gap-2 justify-self-end rounded-lg bg-[#0F2C23] text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60 md:w-auto md:px-5"
            title="Refresh inventory"
            aria-label="Refresh inventory"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />

            <span className="hidden md:inline">
              Refresh
            </span>
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-b border-gray-100 p-4 text-sm text-gray-500 sm:p-5">
        <div className="min-w-0">
          {!loading && pagination.totalItems > 0 ? (
            <p className="truncate sm:whitespace-nowrap">
              Showing {startEntry} to {endEntry} of {pagination.totalItems}{" "}
              entries
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
            disabled={currentPage === 1 || loading}
            className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Previous inventory page"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="flex h-8 min-w-8 items-center justify-center rounded-lg bg-[#0F2C23] px-4 text-sm font-semibold text-white shadow-sm">
            {currentPage}
          </div>

          <button
            type="button"
            onClick={() =>
              onPageChange(Math.min(currentPage + 1, totalPages))
            }
            disabled={
              currentPage === totalPages ||
              totalPages === 0 ||
              loading
            }
            className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Next inventory page"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="relative w-full overflow-auto rounded-none bg-white [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-50 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300 hover:[&::-webkit-scrollbar-thumb]:bg-gray-400">
        {loading ? (
          <div className="py-20 text-center text-gray-400">
            <Loader2
              size={28}
              className="mx-auto mb-3 animate-spin text-[#0F2C23]"
            />

            <p className="font-bold">Loading inventory data...</p>
          </div>
        ) : errorMessage ? (
          <div className="px-6 py-16 text-center">
            <p className="font-bold text-red-500">
              Inventory could not be loaded
            </p>

            <p className="mt-2 text-sm text-gray-500">{errorMessage}</p>
          </div>
        ) : (
          <table className="w-full min-w-[1350px] border-collapse">
            <thead className="sticky top-0 z-20 bg-white shadow-sm">
              <tr>
                {tableHeaders.map((header) => (
                  <th
                    key={header.label}
                    className={`whitespace-nowrap border-b border-gray-100 p-4 text-[12px] font-bold tracking-wider text-[#64748b] ${header.align} ${
                      header.label === "ACTIONS"
                        ? "sticky right-0 z-30 bg-white shadow-[-4px_0_10px_rgba(0,0,0,0.02)]"
                        : "bg-white/95 backdrop-blur-sm"
                    }`}
                  >
                    {header.label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="bg-white">
              {entries.map((row) => (
                <tr
                  key={row.entryId}
                  className="group border-b border-gray-50 transition-colors last:border-none hover:bg-slate-50/50"
                >
                  <td className="whitespace-nowrap p-4 text-center text-[12.5px] font-medium text-[#475569]">
                    {formatDate(row.transactionDate)}
                  </td>

                  <td className="whitespace-nowrap p-4 text-left">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-[#f8fafc]">
                        <Package size={17} className="text-gray-400" />
                      </div>

                      <div>
                        <p className="text-[14px] font-bold text-[#047857]">
                          {row.itemName}
                        </p>

                        <p className="mt-0.5 text-[11px] font-medium text-gray-400">
                          {row.itemCode}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="whitespace-nowrap p-4 text-center">
                    <span className="rounded-md bg-[#f1f5f9] px-3 py-1.5 text-[12px] font-semibold text-[#475569]">
                      {row.category}
                    </span>
                  </td>

                  <td className="whitespace-nowrap p-4 text-center text-[13px] font-medium text-[#64748b]">
                    {row.supplierName}
                  </td>

                  <td className="whitespace-nowrap p-4 text-center text-[13px] font-medium text-[#64748b]">
                    {row.invoiceNo}
                  </td>

                  <td className="whitespace-nowrap p-4 text-center text-[14px] font-bold text-[#334155]">
                    {Number(row.quantity).toLocaleString("en-IN")} {row.unit}
                  </td>

                  <td className="whitespace-nowrap p-4 text-center text-[13px] font-medium text-[#64748b]">
                    ₹ {Number(row.unitPrice).toLocaleString("en-IN")}
                  </td>

                  <td className="whitespace-nowrap p-4 text-center text-[14px] font-bold text-[#334155]">
                    ₹ {Number(row.totalAmount).toLocaleString("en-IN")}
                  </td>

                  <td className="whitespace-nowrap p-4 text-center">
                    <span
                      className={`inline-flex rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide ${
                        row.status === "In Stock"
                          ? "border-[#d1fae5] bg-[#ecfdf5] text-[#047857]"
                          : row.status === "Low Stock"
                            ? "border-[#ffedd5] bg-[#fff7ed] text-[#ea580c]"
                            : "border-[#fee2e2] bg-[#fef2f2] text-[#ef4444]"
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>

                  <td className="sticky right-0 z-20 bg-white p-4 shadow-[-4px_0_10px_rgba(0,0,0,0.02)] transition-colors group-hover:bg-slate-50">
                    <div className="flex items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => onView(Number(row.itemId))}
                        className="rounded-lg border border-gray-200 bg-white p-2 text-gray-500 transition-all hover:border-blue-300 hover:text-blue-600"
                        aria-label={`View ${row.itemName}`}
                        title="View item details"
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onEdit(Number(row.itemId))}
                        className="rounded-lg border border-gray-200 bg-white p-2 text-gray-500 transition-all hover:border-green-300 hover:text-green-600"
                        aria-label={`Edit ${row.itemName}`}
                        title="Edit item"
                      >
                        <Edit2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {entries.length === 0 && (
                <tr>
                  <td
                    colSpan={10}
                    className="bg-white py-16 text-center font-medium text-gray-400"
                  >
                    No inventory entries found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <div className="flex items-center justify-center border-t border-gray-100 bg-white p-4 sm:p-5">
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
            disabled={currentPage === 1 || loading}
            className="flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={17} />
            Prev
          </button>

          <div className="flex h-10 min-w-10 items-center justify-center rounded-lg bg-[#0F2C23] px-4 text-sm font-semibold text-white shadow-sm">
            {currentPage}
          </div>

          <button
            type="button"
            onClick={() =>
              onPageChange(Math.min(currentPage + 1, totalPages))
            }
            disabled={
              currentPage === totalPages ||
              totalPages === 0 ||
              loading
            }
            className="flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}