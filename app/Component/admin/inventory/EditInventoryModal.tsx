"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Barcode,
  Building2,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  Hash,
  History,
  IndianRupee,
  Loader2,
  Package,
  Save,
  Scale,
  Tag,
  Trash2,
  User,
  X,
} from "lucide-react";
import { showToast } from "../../ui/Toast";

type EditInventoryModalProps = {
  isOpen: boolean;
  itemId: number | null;
  onClose: () => void;
  onSaved: () => void;
};

type SupplierOption = {
  id: number;
  name: string;
  supplierCode: string;
};

const INVENTORY_CATEGORIES = [
  "Housekeeping & Cleaning",
  "Guest Amenities",
  "Linen & Laundry",
  "Kitchen & Service Supplies",
  "Machines & Appliances",
  "Maintenance & General Supplies",
  "Others",
] as const;

const INVENTORY_UNITS = [
  "kg",
  "gram",
  "ltr",
  "pack",
  "piece",
  "box",
] as const;

const getToday = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const formatDate = (value: string | null) => {
  if (!value) return "—";

  const [year, month, day] = String(value)
    .slice(0, 10)
    .split("-")
    .map(Number);

  if (!year || !month || !day) return "—";

  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

type InventoryDatePickerProps = {
  value: string;
  max: string;
  onChange: (value: string) => void;
  ariaLabel?: string;
};

const formatPickerDate = (date: string) => {
  if (!date) return "Select date";

  const [year, month, day] = date.split("-").map(Number);

  if (!year || !month || !day) return "Select date";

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

function InventoryDatePicker({
  value,
  max,
  onChange,
  ariaLabel = "Select transaction date",
}: InventoryDatePickerProps) {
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

  const maxDate = parseDate(max);

  const isDisabled = (date: Date) => {
    if (!maxDate) return false;

    const normalized = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    );

    return normalized > maxDate;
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
    <div ref={containerRef} className="relative min-w-0 z-30">
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        className={`flex w-full min-w-0 items-center gap-3 rounded-xl border bg-white px-4 py-3 text-left text-sm transition-colors ${
          isOpen
            ? "border-[#b89565] ring-2 ring-[#b89565]/15"
            : "border-gray-200 hover:border-[#b89565]"
        }`}
        aria-expanded={isOpen}
        aria-label={ariaLabel}
      >
        <CalendarDays
          size={17}
          className="shrink-0 text-[#b89565]"
        />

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
        <div className="absolute left-0 top-full z-[120] mt-2 w-[290px] max-w-[calc(100vw-2rem)] rounded-2xl border border-gray-100 bg-white p-4 shadow-2xl">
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

const initialForm = {
  itemName: "",
  itemCode: "",
  category: "",
  unit: "",
  brand: "",
  barcode: "",
  currentStock: "0",
  minStockLevel: "0",
  changedBy: "",

  latestTransactionId: "",
  supplierId: "",
  invoiceNo: "",
  transactionDate: "",
  quantity: "",
  unitPrice: "",
  discount: "0",
  createdBy: "",
  notes: "",
};

export default function EditInventoryModal({
  isOpen,
  itemId,
  onClose,
  onSaved,
}: EditInventoryModalProps) {
  const [formData, setFormData] = useState(initialForm);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierOption[]>([]);
  const [supplierSearch, setSupplierSearch] = useState("");

  const [isFetching, setIsFetching] = useState(false);
  const [isLoadingSuppliers, setIsLoadingSuppliers] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingTransactionId, setDeletingTransactionId] =
    useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const loadItem = useCallback(async () => {
    if (!itemId) return;

    setIsFetching(true);
    setErrorMessage("");

    try {
      const response = await fetch(`/api/inventory/${itemId}`, {
        cache: "no-store",
      });

      const responseText = await response.text();
      let result: any;

      try {
        result = JSON.parse(responseText);
      } catch {
        throw new Error(
          "Edit item API returned HTML instead of JSON. Check app/api/inventory/[itemId]/route.ts.",
        );
      }

      if (!response.ok || !result.success || !result.item) {
        throw new Error(result.error || "Failed to fetch item.");
      }

      const item = result.item;
      const latestPurchase = result.latestPurchase || null;

      const safeCategory = INVENTORY_CATEGORIES.includes(
        item.category as (typeof INVENTORY_CATEGORIES)[number],
      )
        ? item.category
        : "";

      const safeUnit = INVENTORY_UNITS.includes(
        item.unit as (typeof INVENTORY_UNITS)[number],
      )
        ? item.unit
        : "";

      setFormData({
        itemName: item.name || "",
        itemCode: item.itemCode || "",
        category: safeCategory,
        unit: safeUnit,
        brand: item.brand === "—" ? "" : item.brand || "",
        barcode: item.barcode === "—" ? "" : item.barcode || "",
        currentStock: String(item.currentStock ?? 0),
        minStockLevel: String(item.minStockLevel ?? 0),
        changedBy: "",

        latestTransactionId: latestPurchase
          ? String(latestPurchase.id)
          : "",
        supplierId: latestPurchase?.supplier?.id
          ? String(latestPurchase.supplier.id)
          : "",
        invoiceNo:
          latestPurchase?.invoiceNo === "—"
            ? ""
            : latestPurchase?.invoiceNo || "",
        transactionDate: latestPurchase?.transactionDate || "",
        quantity: latestPurchase
          ? String(latestPurchase.quantity ?? "")
          : "",
        unitPrice: latestPurchase
          ? String(latestPurchase.unitPrice ?? "")
          : "",
        discount: latestPurchase
          ? String(latestPurchase.discountAmount ?? 0)
          : "0",
        createdBy:
          latestPurchase?.createdBy === "—"
            ? ""
            : latestPurchase?.createdBy || "",
        notes: latestPurchase?.notes || "",
      });

      setSupplierSearch(
        latestPurchase?.supplier?.name
          ? `${latestPurchase.supplier.name}${
              latestPurchase.supplier.supplierCode
                ? ` (${latestPurchase.supplier.supplierCode})`
                : ""
            }`
          : "",
      );

      setTransactions(
        Array.isArray(result.transactions) ? result.transactions : [],
      );
    } catch (error) {
      console.error("Edit item fetch error:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to fetch item.",
      );
    } finally {
      setIsFetching(false);
    }
  }, [itemId]);

  useEffect(() => {
    if (!isOpen || !itemId) return;

    void loadItem();
  }, [isOpen, itemId, loadItem]);

  useEffect(() => {
    if (!isOpen) return;

    const fetchSuppliers = async () => {
      setIsLoadingSuppliers(true);

      try {
        const response = await fetch("/api/inventory/suppliers", {
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.error || "Failed to fetch suppliers.");
        }

        setSuppliers(Array.isArray(result.data) ? result.data : []);
      } catch (error) {
        console.error("Supplier fetch error:", error);
        setSuppliers([]);
      } finally {
        setIsLoadingSuppliers(false);
      }
    };

    void fetchSuppliers();
  }, [isOpen]);

  const currentStock = Number(formData.currentStock || 0);
  const minStockLevel = Number(formData.minStockLevel || 0);

  const derivedStatus = useMemo(() => {
    if (!Number.isFinite(currentStock) || currentStock <= 0) {
      return "Out of Stock";
    }

    if (
      Number.isFinite(minStockLevel) &&
      currentStock <= minStockLevel
    ) {
      return "Low Stock";
    }

    return "In Stock";
  }, [currentStock, minStockLevel]);

  const statusClass =
    derivedStatus === "In Stock"
      ? "bg-green-50 text-green-700 border-green-100"
      : derivedStatus === "Low Stock"
        ? "bg-amber-50 text-amber-700 border-amber-100"
        : "bg-red-50 text-red-600 border-red-100";

  const latestTransactionTotal = Math.max(
    Number(formData.quantity || 0) * Number(formData.unitPrice || 0) -
      Number(formData.discount || 0),
    0,
  );

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/15";

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleTransactionQuantityChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const value = event.target.value;

    setFormData((previous) => {
      const previousQuantity = Number(previous.quantity || 0);
      const nextQuantity = Number(value || 0);
      const stockChange = nextQuantity - previousQuantity;
      const nextCurrentStock = Math.max(
        Number(previous.currentStock || 0) + stockChange,
        0,
      );

      return {
        ...previous,
        quantity: value,
        currentStock: String(nextCurrentStock),
      };
    });
  };

  const handleSupplierInputChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const value = event.target.value;
    setSupplierSearch(value);

    const selectedSupplier = suppliers.find(
      (supplier) =>
        value === supplier.name ||
        value === `${supplier.name} (${supplier.supplierCode})`,
    );

    setFormData((previous) => ({
      ...previous,
      supplierId: selectedSupplier ? String(selectedSupplier.id) : "",
    }));
  };

  const handleClose = () => {
    if (isSaving || deletingTransactionId !== null) return;

    setFormData(initialForm);
    setSupplierSearch("");
    setTransactions([]);
    setErrorMessage("");
    onClose();
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!itemId) return;

    setIsSaving(true);

    try {
      const response = await fetch(`/api/inventory/${itemId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to update item.");
      }

      showToast(
        "Inventory item and latest stock-up transaction updated.",
        "success",
      );

      await loadItem();
      onSaved();
    } catch (error) {
      console.error("Edit item error:", error);

      showToast(
        error instanceof Error
          ? error.message
          : "Failed to update item.",
        "error",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteTransaction = async (transaction: any) => {
    if (!itemId) return;

    const confirmed = window.confirm(
      `Delete this ${transaction.entryType === "IN" ? "stock-up" : "stock-down"} transaction? Current stock will be reverted automatically.`,
    );

    if (!confirmed) return;

    setDeletingTransactionId(Number(transaction.id));

    try {
      const response = await fetch(
        `/api/inventory/${itemId}/transactions/${transaction.id}`,
        {
          method: "DELETE",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "Failed to delete inventory transaction.",
        );
      }

      showToast(
        "Transaction deleted and stock reverted.",
        "success",
      );

      await loadItem();
      onSaved();
    } catch (error) {
      console.error("Delete transaction error:", error);

      showToast(
        error instanceof Error
          ? error.message
          : "Failed to delete transaction.",
        "error",
      );
    } finally {
      setDeletingTransactionId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-100 bg-white px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Inventory Management
            </p>

            <h2 className="mt-0.5 truncate font-serif text-lg font-bold text-[#0F2C23] sm:text-xl">
              Edit Item
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isSaving || deletingTransactionId !== null}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034] disabled:opacity-50"
            aria-label="Close edit item modal"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        {isFetching ? (
          <div className="flex min-h-[430px] flex-col items-center justify-center gap-4 bg-[#f8faf9]">
            <Loader2
              size={38}
              className="animate-spin text-[#0F2C23]"
            />

            <p className="text-sm font-medium text-gray-500">
              Loading item information...
            </p>
          </div>
        ) : errorMessage ? (
          <div className="flex min-h-[360px] flex-col items-center justify-center bg-[#f8faf9] px-5 py-12 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
              <AlertTriangle size={24} />
            </div>

            <h3 className="text-lg font-bold text-[#0F2C23]">
              Item could not be loaded
            </h3>

            <p className="mt-2 max-w-lg text-sm text-gray-500">
              {errorMessage}
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="overflow-y-auto bg-[#f8faf9] custom-scrollbar"
          >
            <div className="space-y-5 p-4 sm:p-6 lg:p-7">
              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f8f3eb] text-[#b89565]">
                      <Package size={19} />
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-[#0F2C23]">
                        Item Information
                      </h3>

                      <p className="mt-0.5 text-xs text-gray-400">
                        Update the item master details and stock limits.
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex self-start rounded-full border px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wide sm:self-auto ${statusClass}`}
                  >
                    {derivedStatus}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <Package size={14} className="text-gray-400" />
                      Item Name
                    </label>

                    <input
                      required
                      name="itemName"
                      value={formData.itemName}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <Hash size={14} className="text-gray-400" />
                      Item Code
                    </label>

                    <input
                      required
                      name="itemCode"
                      value={formData.itemCode}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <Tag size={14} className="text-gray-400" />
                      Category
                    </label>

                    <select
                      required
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option value="">Select category</option>

                      {INVENTORY_CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <Scale size={14} className="text-gray-400" />
                      Unit
                    </label>

                    <select
                      required
                      name="unit"
                      value={formData.unit}
                      onChange={handleChange}
                      className={inputClass}
                    >
                      <option value="">Select unit</option>

                      {INVENTORY_UNITS.map((unit) => (
                        <option key={unit} value={unit}>
                          {unit}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <Building2 size={14} className="text-gray-400" />
                      Brand
                    </label>

                    <input
                      name="brand"
                      value={formData.brand}
                      onChange={handleChange}
                      placeholder="Optional"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <Barcode size={14} className="text-gray-400" />
                      Barcode
                    </label>

                    <input
                      name="barcode"
                      value={formData.barcode}
                      onChange={handleChange}
                      placeholder="Optional"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Current Stock
                    </label>

                    <input
                      required
                      type="number"
                      min="0"
                      step="0.01"
                      name="currentStock"
                      value={formData.currentStock}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Minimum Stock Level
                    </label>

                    <input
                      required
                      type="number"
                      min="0"
                      step="0.01"
                      name="minStockLevel"
                      value={formData.minStockLevel}
                      onChange={handleChange}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Updated By
                    </label>

                    <input
                      name="changedBy"
                      value={formData.changedBy}
                      onChange={handleChange}
                      placeholder="Optional"
                      className={inputClass}
                    />
                  </div>
                </div>
              </section>

              {formData.latestTransactionId ? (
                <>
                  <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                    <div className="mb-5 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F0ED] text-[#0F2C23]">
                        <Building2 size={19} />
                      </div>

                      <div>
                        <h3 className="text-base font-bold text-[#0F2C23]">
                          Latest Stock-up Details
                        </h3>

                        <p className="mt-0.5 text-xs text-gray-400">
                          Edit the latest purchase transaction linked to this item.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                          Supplier
                        </label>

                        <input
                          type="text"
                          list="edit-inventory-supplier-options"
                          value={supplierSearch}
                          onChange={handleSupplierInputChange}
                          disabled={isLoadingSuppliers}
                          placeholder={
                            isLoadingSuppliers
                              ? "Loading suppliers..."
                              : "Type or select a supplier"
                          }
                          className={inputClass}
                        />

                        <datalist id="edit-inventory-supplier-options">
                          {suppliers.map((supplier) => (
                            <option
                              key={supplier.id}
                              value={`${supplier.name} (${supplier.supplierCode})`}
                            />
                          ))}
                        </datalist>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                          Invoice Number
                        </label>

                        <input
                          name="invoiceNo"
                          value={formData.invoiceNo}
                          onChange={handleChange}
                          placeholder="Optional"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                          Transaction Date
                        </label>

                        <InventoryDatePicker
                          value={formData.transactionDate}
                          max={getToday()}
                          onChange={(value: any) =>
                            setFormData((previous) => ({
                              ...previous,
                              transactionDate: value,
                            }))
                          }
                          ariaLabel="Select latest stock-up date"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                          Added By
                        </label>

                        <input
                          name="createdBy"
                          value={formData.createdBy}
                          onChange={handleChange}
                          placeholder="Optional"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </section>

                  <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                    <div className="mb-5 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f8f3eb] text-[#b89565]">
                        <IndianRupee size={19} />
                      </div>

                      <div>
                        <h3 className="text-base font-bold text-[#0F2C23]">
                          Latest Stock-up Amount
                        </h3>

                        <p className="mt-0.5 text-xs text-gray-400">
                          Changing quantity also adjusts current stock by the same difference.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                          Quantity
                        </label>

                        <input
                          required
                          type="number"
                          min="0.01"
                          step="0.01"
                          name="quantity"
                          value={formData.quantity}
                          onChange={handleTransactionQuantityChange}
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                          Unit Price
                        </label>

                        <input
                          required
                          type="number"
                          min="0"
                          step="0.01"
                          name="unitPrice"
                          value={formData.unitPrice}
                          onChange={handleChange}
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                          Discount
                        </label>

                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          name="discount"
                          value={formData.discount}
                          onChange={handleChange}
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                          Total Amount
                        </label>

                        <div className="w-full rounded-xl border border-[#d8c39f] bg-[#f8f3eb] px-4 py-3 text-sm font-bold text-[#0F2C23]">
                          ₹ {latestTransactionTotal.toLocaleString("en-IN")}
                        </div>
                      </div>
                    </div>
                  </section>

                  <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                    <div className="mb-4 flex items-center gap-3">
                      <FileText size={18} className="text-[#b89565]" />

                      <h3 className="text-base font-bold text-[#0F2C23]">
                        Latest Transaction Notes
                      </h3>
                    </div>

                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleChange}
                      rows={3}
                      placeholder="Optional"
                      className={`${inputClass} resize-none`}
                    />
                  </section>
                </>
              ) : (
                <section className="rounded-2xl border border-gray-100 bg-white p-6 text-sm text-gray-500 shadow-sm">
                  No stock-up transaction is available to edit.
                </section>
              )}

              <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                <div className="flex items-center justify-between gap-4 border-b border-gray-100 px-5 py-4">
                  <div>
                    <h3 className="text-base font-bold text-[#0F2C23]">
                      Transaction History
                    </h3>

                    <p className="mt-0.5 text-xs text-gray-400">
                      Deleting a transaction automatically reverses its stock effect.
                    </p>
                  </div>

                  <History size={19} className="text-[#b89565]" />
                </div>

                <div className="max-h-[390px] overflow-auto custom-scrollbar">
                  <table className="w-full min-w-[970px] border-collapse text-left text-sm">
                    <thead className="sticky top-0 z-10 bg-white">
                      <tr className="border-b border-gray-100">
                        {[
                          "DATE",
                          "TYPE",
                          "QUANTITY",
                          "SUPPLIER",
                          "INVOICE",
                          "AMOUNT",
                          "BY",
                          "ACTION",
                        ].map((header) => (
                          <th
                            key={header}
                            className="bg-white px-4 py-3.5 text-[11px] font-bold tracking-wider text-[#64748b] whitespace-nowrap"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {transactions.length === 0 ? (
                        <tr>
                          <td
                            colSpan={8}
                            className="px-4 py-12 text-center text-sm text-gray-400"
                          >
                            No transactions found.
                          </td>
                        </tr>
                      ) : (
                        transactions.map((transaction) => (
                          <tr
                            key={transaction.id}
                            className="transition-colors hover:bg-[#f8faf9]"
                          >
                            <td className="px-4 py-3.5 font-medium text-gray-600 whitespace-nowrap">
                              {formatDate(transaction.transactionDate)}
                            </td>

                            <td className="px-4 py-3.5">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wide ${
                                  transaction.entryType === "IN"
                                    ? "bg-green-50 text-green-700"
                                    : "bg-red-50 text-red-600"
                                }`}
                              >
                                {transaction.entryType === "IN" ? (
                                  <ArrowDown size={12} />
                                ) : (
                                  <ArrowUp size={12} />
                                )}

                                Stock {transaction.entryType}
                              </span>
                            </td>

                            <td
                              className={`px-4 py-3.5 font-bold whitespace-nowrap ${
                                transaction.entryType === "IN"
                                  ? "text-green-700"
                                  : "text-red-600"
                              }`}
                            >
                              {transaction.entryType === "IN" ? "+" : "-"}
                              {Number(transaction.quantity).toLocaleString(
                                "en-IN",
                              )}{" "}
                              {formData.unit}
                            </td>

                            <td className="px-4 py-3.5 text-gray-600 whitespace-nowrap">
                              {transaction.supplierName || "—"}
                            </td>

                            <td className="px-4 py-3.5 text-gray-600 whitespace-nowrap">
                              {transaction.invoiceNo || "—"}
                            </td>

                            <td className="px-4 py-3.5 font-semibold text-gray-800 whitespace-nowrap">
                              {transaction.entryType === "IN"
                                ? `₹ ${Number(
                                    transaction.totalAmount || 0,
                                  ).toLocaleString("en-IN")}`
                                : "—"}
                            </td>

                            <td className="px-4 py-3.5 text-gray-600 whitespace-nowrap">
                              {transaction.createdBy &&
                              transaction.createdBy !== "—" ? (
                                <span className="inline-flex items-center gap-2">
                                  <User
                                    size={14}
                                    className="text-gray-400"
                                  />

                                  {transaction.createdBy}
                                </span>
                              ) : (
                                "—"
                              )}
                            </td>

                            <td className="px-4 py-3.5">
                              <button
                                type="button"
                                onClick={() =>
                                  void handleDeleteTransaction(transaction)
                                }
                                disabled={
                                  deletingTransactionId ===
                                  Number(transaction.id)
                                }
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-white text-red-500 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                title="Delete transaction"
                                aria-label={`Delete transaction ${transaction.id}`}
                              >
                                {deletingTransactionId ===
                                Number(transaction.id) ? (
                                  <Loader2
                                    size={15}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <Trash2 size={15} />
                                )}
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>

            <div className="sticky bottom-0 flex flex-col-reverse gap-3 border-t border-gray-100 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-7">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSaving || deletingTransactionId !== null}
                className="w-full rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-50 sm:w-auto"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSaving || deletingTransactionId !== null}
                className="flex w-full min-w-[145px] items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:opacity-60 sm:w-auto"
              >
                {isSaving ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}