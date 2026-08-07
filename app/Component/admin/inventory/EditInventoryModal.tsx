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
  Edit2,
  FileText,
  Hash,
  History,
  IndianRupee,
  Info,
  Loader2,
  Lock,
  Package,
  Plus,
  Save,
  Scale,
  Tag,
  Trash2,
  User,
  X,
} from "lucide-react";

import { showToast } from "../../ui/Toast";
import DeleteInventoryTransactionModal from "./DeleteInventoryTransactionModal";

type EditInventoryModalProps = {
  isOpen: boolean;
  itemId: number | null;
  canDeleteTransactions?: boolean;
  onClose: () => void;
  onSaved: () => void;
};

type EntryType = "IN" | "OUT";
type TransactionMode = "new" | "correct";

type ItemForm = {
  itemName: string;
  itemCode: string;
  category: string;
  unit: string;
  brand: string;
  barcode: string;
  minStockLevel: string;
};

type TransactionForm = {
  entryType: EntryType;
  quantity: string;
  supplierName: string;
  invoiceNo: string;
  transactionDate: string;
  unitPrice: string;
  discount: string;
  createdBy: string;
  notes: string;
};

type InventoryTransaction = {
  id: number;
  entryType: EntryType;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  totalAmount: number | null;
  invoiceNo: string;
  transactionDate: string;
  createdAt: string;
  createdBy: string;
  notes: string;
  supplierName: string;
  isLatest: boolean;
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

const INVENTORY_UNITS = ["kg", "gram", "ltr", "pack", "piece", "box"] as const;

const getToday = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const emptyItemForm: ItemForm = {
  itemName: "",
  itemCode: "",
  category: "",
  unit: "",
  brand: "",
  barcode: "",
  minStockLevel: "0",
};

const createEmptyTransactionForm = (): TransactionForm => ({
  entryType: "IN",
  quantity: "",
  supplierName: "",
  invoiceNo: "",
  transactionDate: getToday(),
  unitPrice: "",
  discount: "0",
  createdBy: "",
  notes: "",
});

const formatDate = (value: string | null | undefined) => {
  if (!value) return "—";

  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);

  if (!year || !month || !day) return "—";

  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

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

  return (
    <div ref={containerRef} className="relative z-40 min-w-0">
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
        <div className="absolute left-0 top-full z-[140] mt-2 w-[290px] max-w-[calc(100vw-2rem)] rounded-2xl border border-gray-100 bg-white p-4 shadow-2xl">
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() =>
                setViewDate(
                  (previous) =>
                    new Date(
                      previous.getFullYear(),
                      previous.getMonth() - 1,
                      1,
                    ),
                )
              }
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
              onClick={() =>
                setViewDate(
                  (previous) =>
                    new Date(
                      previous.getFullYear(),
                      previous.getMonth() + 1,
                      1,
                    ),
                )
              }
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
                onChange(max || toDateValue(new Date()));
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

export default function EditInventoryModal({
  isOpen,
  itemId,
  canDeleteTransactions = false,
  onClose,
  onSaved,
}: EditInventoryModalProps) {
  const [itemForm, setItemForm] = useState<ItemForm>(emptyItemForm);
  const [currentStock, setCurrentStock] = useState(0);
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
  const [latestTransaction, setLatestTransaction] =
    useState<InventoryTransaction | null>(null);

  const [transactionMode, setTransactionMode] =
    useState<TransactionMode>("new");
  const [newTransaction, setNewTransaction] = useState<TransactionForm>(
    createEmptyTransactionForm,
  );
  const [correctionTransaction, setCorrectionTransaction] =
    useState<TransactionForm>(createEmptyTransactionForm);

  const [isFetching, setIsFetching] = useState(false);
  const [isSavingItem, setIsSavingItem] = useState(false);
  const [isSavingTransaction, setIsSavingTransaction] = useState(false);
  const [deletingTransactionId, setDeletingTransactionId] = useState<
    number | null
  >(null);
  const [transactionToDelete, setTransactionToDelete] =
    useState<InventoryTransaction | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const busy =
    isSavingItem || isSavingTransaction || deletingTransactionId !== null;

  const resetState = useCallback(() => {
    setItemForm(emptyItemForm);
    setCurrentStock(0);
    setTransactions([]);
    setLatestTransaction(null);
    setTransactionMode("new");
    setNewTransaction(createEmptyTransactionForm());
    setCorrectionTransaction(createEmptyTransactionForm());
    setTransactionToDelete(null);
    setErrorMessage("");
  }, []);

  const loadItem = useCallback(async () => {
    if (!itemId) return;

    setIsFetching(true);
    setErrorMessage("");

    try {
      const response = await fetch(`/api/inventory/${itemId}`, {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success || !result.item) {
        throw new Error(result.error || "Failed to fetch inventory item.");
      }

      const item = result.item;
      const latest = result.latestTransaction || null;

      setItemForm({
        itemName: item.name || "",
        itemCode: item.itemCode || "",
        category: INVENTORY_CATEGORIES.includes(item.category)
          ? item.category
          : "",
        unit: INVENTORY_UNITS.includes(item.unit) ? item.unit : "",
        brand: item.brand === "—" ? "" : item.brand || "",
        barcode: item.barcode === "—" ? "" : item.barcode || "",
        minStockLevel: String(item.minStockLevel ?? 0),
      });

      setCurrentStock(Number(item.currentStock || 0));
      setTransactions(
        Array.isArray(result.transactions) ? result.transactions : [],
      );
      setLatestTransaction(latest);

      setNewTransaction(createEmptyTransactionForm());

      if (latest) {
        setCorrectionTransaction({
          entryType: latest.entryType === "OUT" ? "OUT" : "IN",
          quantity: String(latest.quantity ?? ""),
          supplierName:
            latest.supplierName && latest.supplierName !== "—"
              ? latest.supplierName
              : "",
          invoiceNo: latest.invoiceNo === "—" ? "" : latest.invoiceNo || "",
          transactionDate: latest.transactionDate || getToday(),
          unitPrice:
            latest.entryType === "IN" ? String(latest.unitPrice ?? 0) : "",
          discount:
            latest.entryType === "IN"
              ? String(latest.discountAmount ?? 0)
              : "0",
          createdBy: latest.createdBy === "—" ? "" : latest.createdBy || "",
          notes: latest.notes || "",
        });
      } else {
        setCorrectionTransaction(createEmptyTransactionForm());
        setTransactionMode("new");
      }
    } catch (error) {
      console.error("Inventory item fetch error:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to fetch inventory item.",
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

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || busy) return;

      if (transactionToDelete) {
        setTransactionToDelete(null);
        return;
      }

      resetState();
      onClose();
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [busy, isOpen, onClose, resetState, transactionToDelete]);

  const currentStatus = useMemo(() => {
    const minimum = Number(itemForm.minStockLevel || 0);

    if (currentStock <= 0) return "Out of Stock";
    if (currentStock <= minimum) return "Low Stock";
    return "In Stock";
  }, [currentStock, itemForm.minStockLevel]);

  const statusClass =
    currentStatus === "In Stock"
      ? "border-green-100 bg-green-50 text-green-700"
      : currentStatus === "Low Stock"
        ? "border-amber-100 bg-amber-50 text-amber-700"
        : "border-red-100 bg-red-50 text-red-600";

  const calculateTransactionTotal = (form: TransactionForm) => {
    if (form.entryType === "OUT") return 0;

    return Math.max(
      Number(form.quantity || 0) * Number(form.unitPrice || 0) -
        Number(form.discount || 0),
      0,
    );
  };

  const calculateNewStock = (form: TransactionForm) => {
    const quantity = Number(form.quantity || 0);

    return form.entryType === "IN"
      ? currentStock + quantity
      : currentStock - quantity;
  };

  const calculateCorrectedStock = (form: TransactionForm) => {
    if (!latestTransaction) return currentStock;

    const oldEffect =
      latestTransaction.entryType === "IN"
        ? Number(latestTransaction.quantity || 0)
        : -Number(latestTransaction.quantity || 0);

    const stockBeforeLatest = currentStock - oldEffect;
    const newQuantity = Number(form.quantity || 0);
    const newEffect = form.entryType === "IN" ? newQuantity : -newQuantity;

    return stockBeforeLatest + newEffect;
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/15";

  const handleItemChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;

    setItemForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const updateEntryType = (
    form: TransactionForm,
    setForm: React.Dispatch<React.SetStateAction<TransactionForm>>,
    entryType: EntryType,
  ) => {
    if (entryType === "OUT") {
      setForm({
        ...form,
        entryType,
        supplierName: "",
        invoiceNo: "",
        unitPrice: "",
        discount: "0",
      });
      return;
    }

    setForm({
      ...form,
      entryType,
    });
  };

  const closeModal = () => {
    if (busy) return;

    resetState();
    onClose();
  };

  const saveItemDetails = async () => {
    if (!itemId) return;

    setIsSavingItem(true);

    try {
      const response = await fetch(`/api/inventory/${itemId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(itemForm),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to update item details.");
      }

      showToast(result.message || "Inventory item details updated.", "success");
      onSaved();
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "Failed to update item details.",
        "error",
      );
    } finally {
      setIsSavingItem(false);
    }
  };

  const validateTransactionForm = (
    form: TransactionForm,
    resultingStock: number,
  ) => {
    const quantity = Number(form.quantity);
    const unitPrice = Number(form.unitPrice || 0);
    const discount = Number(form.discount || 0);

    if (!form.transactionDate) return "Transaction date is required.";
    if (!Number.isFinite(quantity) || quantity <= 0) {
      return "Quantity must be greater than zero.";
    }
    if (resultingStock < -0.000001) {
      return "Stock Out quantity cannot exceed the available stock.";
    }

    if (form.entryType === "IN") {
      if (!Number.isFinite(unitPrice) || unitPrice < 0) {
        return "Unit price cannot be negative.";
      }
      if (!Number.isFinite(discount) || discount < 0) {
        return "Discount cannot be negative.";
      }
      if (discount > quantity * unitPrice) {
        return "Discount cannot exceed the gross purchase amount.";
      }
    }

    return null;
  };

  const saveTransaction = async () => {
    if (!itemId) return;

    const isCorrection = transactionMode === "correct";
    const form = isCorrection ? correctionTransaction : newTransaction;
    const resultingStock = isCorrection
      ? calculateCorrectedStock(form)
      : calculateNewStock(form);

    const validationError = validateTransactionForm(form, resultingStock);

    if (validationError) {
      showToast(validationError, "error");
      return;
    }

    if (isCorrection && !latestTransaction) {
      showToast("There is no latest transaction to correct.", "error");
      return;
    }

    setIsSavingTransaction(true);

    try {
      const url = isCorrection
        ? `/api/inventory/${itemId}/transactions/${latestTransaction?.id}`
        : `/api/inventory/${itemId}/transactions`;

      const response = await fetch(url, {
        method: isCorrection ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "Failed to save inventory transaction.",
        );
      }

      showToast(result.message || "Inventory transaction saved.", "success");
      onSaved();
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "Failed to save inventory transaction.",
        "error",
      );
    } finally {
      setIsSavingTransaction(false);
    }
  };

  const deleteLatestTransaction = async () => {
    const transaction = transactionToDelete;

    if (!itemId || !canDeleteTransactions || !transaction?.isLatest) return;

    setDeletingTransactionId(transaction.id);

    try {
      const response = await fetch(
        `/api/inventory/${itemId}/transactions/${transaction.id}`,
        {
          method: "DELETE",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to delete transaction.");
      }

      showToast(result.message || "Latest transaction deleted.", "success");
      setTransactionToDelete(null);
      onSaved();
    } catch (error) {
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

  const renderTransactionFields = (
    form: TransactionForm,
    setForm: React.Dispatch<React.SetStateAction<TransactionForm>>,
  ) => {
    const resultingStock =
      transactionMode === "correct"
        ? calculateCorrectedStock(form)
        : calculateNewStock(form);

    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Transaction Type
            </label>

            <select
              value={form.entryType}
              onChange={(event) =>
                updateEntryType(form, setForm, event.target.value as EntryType)
              }
              className={inputClass}
            >
              <option value="IN">Stock In</option>
              <option value="OUT">Stock Out</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Quantity
            </label>

            <input
              type="number"
              min="0.01"
              step="0.01"
              value={form.quantity}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  quantity: event.target.value,
                }))
              }
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Transaction Date
            </label>

            <InventoryDatePicker
              value={form.transactionDate}
              max={getToday()}
              onChange={(value) =>
                setForm((previous) => ({
                  ...previous,
                  transactionDate: value,
                }))
              }
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Recorded By
            </label>

            <input
              value={form.createdBy}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  createdBy: event.target.value,
                }))
              }
              placeholder="Optional"
              className={inputClass}
            />
          </div>
        </div>

        {form.entryType === "IN" && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Supplier
              </label>

              <input
                type="text"
                value={form.supplierName}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    supplierName: event.target.value,
                  }))
                }
                maxLength={255}
                placeholder="Enter supplier name"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Invoice Number
              </label>

              <input
                value={form.invoiceNo}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    invoiceNo: event.target.value,
                  }))
                }
                placeholder="Optional"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Unit Price
              </label>

              <input
                type="number"
                min="0"
                step="0.01"
                value={form.unitPrice}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    unitPrice: event.target.value,
                  }))
                }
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
                value={form.discount}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    discount: event.target.value,
                  }))
                }
                className={inputClass}
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_280px]">
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Notes
            </label>

            <textarea
              rows={3}
              value={form.notes}
              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  notes: event.target.value,
                }))
              }
              placeholder="Reason, department, correction details, or other notes"
              className={`${inputClass} resize-none`}
            />
          </div>

          <div className="rounded-2xl border border-[#d8c39f] bg-[#f8f3eb] p-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8c6b3f]">
              Result Preview
            </p>

            <div className="mt-3 space-y-2 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-gray-500">Current stock</span>
                <span className="font-bold text-[#0F2C23]">
                  {currentStock.toLocaleString("en-IN")} {itemForm.unit}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-gray-500">Stock after save</span>
                <span
                  className={`font-bold ${
                    resultingStock < 0 ? "text-red-600" : "text-[#0F2C23]"
                  }`}
                >
                  {resultingStock.toLocaleString("en-IN")} {itemForm.unit}
                </span>
              </div>

              {form.entryType === "IN" && (
                <div className="flex items-center justify-between gap-3 border-t border-[#d8c39f]/60 pt-2">
                  <span className="text-gray-500">Purchase total</span>
                  <span className="font-bold text-[#0F2C23]">
                    {formatCurrency(calculateTransactionTotal(form))}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeModal();
      }}
    >
      <div className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-100 bg-white px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Inventory Ledger
            </p>
            <h2 className="mt-0.5 truncate font-serif text-lg font-bold text-[#0F2C23] sm:text-xl">
              Edit Item &amp; Stock Transactions
            </h2>
          </div>

          <button
            type="button"
            onClick={closeModal}
            disabled={busy}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034] disabled:opacity-50"
            aria-label="Close inventory edit modal"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        {isFetching ? (
          <div className="flex min-h-[430px] flex-col items-center justify-center gap-4 bg-[#f8faf9]">
            <Loader2 size={38} className="animate-spin text-[#0F2C23]" />
            <p className="text-sm font-medium text-gray-500">
              Loading inventory information...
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
          <div className="min-h-0 flex-1 overflow-y-auto bg-[#f8faf9] custom-scrollbar">
            <div className="space-y-5 p-4 sm:p-6 lg:p-7">
              <section className="overflow-hidden rounded-2xl bg-[#0F2C23] p-5 shadow-sm sm:p-6">
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-[#d6bd93]">
                      <Package size={25} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#d6bd93]">
                        {itemForm.itemCode || "Inventory Item"}
                      </p>
                      <h3 className="mt-1 truncate font-serif text-xl font-bold text-white sm:text-2xl">
                        {itemForm.itemName || "Inventory Item"}
                      </h3>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                      <p className="text-[10px] uppercase tracking-wider text-white/45">
                        Current Stock
                      </p>
                      <p className="mt-1 font-bold text-white">
                        {currentStock.toLocaleString("en-IN")} {itemForm.unit}
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                      <p className="text-[10px] uppercase tracking-wider text-white/45">
                        Transactions
                      </p>
                      <p className="mt-1 font-bold text-white">
                        {transactions.length}
                      </p>
                    </div>
                    <div className="col-span-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 sm:col-span-1">
                      <p className="text-[10px] uppercase tracking-wider text-white/45">
                        Status
                      </p>
                      <span
                        className={`mt-1 inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase ${statusClass}`}
                      >
                        {currentStatus}
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f8f3eb] text-[#b89565]">
                      <Package size={19} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#0F2C23]">
                        Item Master Details
                      </h3>
                      <p className="mt-0.5 text-xs text-gray-400">
                        Current stock is read-only and changes only through
                        transactions.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={saveItemDetails}
                    disabled={busy}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1a4034] disabled:opacity-50"
                  >
                    {isSavingItem ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Save size={16} />
                    )}
                    Save Item Details
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <Package size={14} className="text-gray-400" />
                      Item Name
                    </label>
                    <input
                      name="itemName"
                      value={itemForm.itemName}
                      onChange={handleItemChange}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <Hash size={14} className="text-gray-400" />
                      Item Code
                    </label>
                    <input
                      name="itemCode"
                      value={itemForm.itemCode}
                      onChange={handleItemChange}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                      <Tag size={14} className="text-gray-400" />
                      Category
                    </label>
                    <select
                      name="category"
                      value={itemForm.category}
                      onChange={handleItemChange}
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
                      name="unit"
                      value={itemForm.unit}
                      onChange={handleItemChange}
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
                      value={itemForm.brand}
                      onChange={handleItemChange}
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
                      value={itemForm.barcode}
                      onChange={handleItemChange}
                      placeholder="Optional"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Current Stock
                    </label>
                    <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-bold text-[#0F2C23]">
                      {currentStock.toLocaleString("en-IN")} {itemForm.unit}
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Minimum Stock Level
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      name="minStockLevel"
                      value={itemForm.minStockLevel}
                      onChange={handleItemChange}
                      className={inputClass}
                    />
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <h3 className="text-base font-bold text-[#0F2C23]">
                      Stock Transaction
                    </h3>
                    <p className="mt-0.5 text-xs text-gray-400">
                      Add a new movement normally. Use correction only to fix
                      the latest ledger entry.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 rounded-xl bg-gray-100 p-1">
                    <button
                      type="button"
                      onClick={() => setTransactionMode("new")}
                      className={`flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition-colors ${
                        transactionMode === "new"
                          ? "bg-white text-[#0F2C23] shadow-sm"
                          : "text-gray-500"
                      }`}
                    >
                      <Plus size={15} />
                      New Transaction
                    </button>

                    <button
                      type="button"
                      disabled={!latestTransaction}
                      onClick={() => setTransactionMode("correct")}
                      className={`flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                        transactionMode === "correct"
                          ? "bg-white text-[#0F2C23] shadow-sm"
                          : "text-gray-500"
                      }`}
                    >
                      <Edit2 size={15} />
                      Correct Latest
                    </button>
                  </div>
                </div>

                <div
                  className={`mb-5 flex items-start gap-3 rounded-xl border p-4 ${
                    transactionMode === "new"
                      ? "border-emerald-100 bg-emerald-50/60"
                      : "border-amber-100 bg-amber-50/70"
                  }`}
                >
                  <Info
                    size={18}
                    className={`mt-0.5 shrink-0 ${
                      transactionMode === "new"
                        ? "text-emerald-600"
                        : "text-amber-600"
                    }`}
                  />
                  <p
                    className={`text-sm leading-6 ${
                      transactionMode === "new"
                        ? "text-emerald-800"
                        : "text-amber-800"
                    }`}
                  >
                    {transactionMode === "new"
                      ? "This creates a new Stock In or Stock Out row. Supplier, price, invoice and discount belong to that individual Stock In transaction."
                      : "This replaces only the latest transaction and recalculates current stock by reversing the old entry before applying the corrected one."}
                  </p>
                </div>

                {transactionMode === "new" ? (
                  renderTransactionFields(newTransaction, setNewTransaction)
                ) : latestTransaction ? (
                  renderTransactionFields(
                    correctionTransaction,
                    setCorrectionTransaction,
                  )
                ) : (
                  <div className="rounded-xl border border-gray-100 bg-gray-50 p-5 text-sm text-gray-500">
                    No transaction is available to correct.
                  </div>
                )}

                <div className="mt-5 flex justify-end">
                  <button
                    type="button"
                    onClick={saveTransaction}
                    disabled={
                      busy ||
                      (transactionMode === "correct" && !latestTransaction)
                    }
                    className="flex min-w-[190px] items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isSavingTransaction ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : transactionMode === "new" ? (
                      <Plus size={17} />
                    ) : (
                      <Save size={17} />
                    )}
                    {transactionMode === "new"
                      ? "Add Transaction"
                      : "Save Latest Correction"}
                  </button>
                </div>
              </section>

              <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                <div className="flex items-center justify-between gap-4 border-b border-gray-100 px-5 py-4">
                  <div>
                    <h3 className="text-base font-bold text-[#0F2C23]">
                      Transaction History
                    </h3>
                    <p className="mt-0.5 text-xs text-gray-400">
                      Only the latest transaction can be corrected or deleted
                      safely.
                    </p>
                  </div>
                  <History size={19} className="text-[#b89565]" />
                </div>

                <div className="max-h-[390px] overflow-auto custom-scrollbar">
                  <table className="w-full min-w-[1120px] border-collapse text-left text-sm">
                    <thead className="sticky top-0 z-10 bg-white">
                      <tr className="border-b border-gray-100">
                        {[
                          "DATE",
                          "TYPE",
                          "QUANTITY",
                          "SUPPLIER",
                          "UNIT PRICE",
                          "INVOICE",
                          "AMOUNT",
                          "BY",
                          "ACTION",
                        ].map((header) => (
                          <th
                            key={header}
                            className="whitespace-nowrap bg-white px-4 py-3.5 text-[11px] font-bold tracking-wider text-[#64748b]"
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
                            colSpan={9}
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
                            <td className="whitespace-nowrap px-4 py-3.5 font-medium text-gray-600">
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
                              className={`whitespace-nowrap px-4 py-3.5 font-bold ${
                                transaction.entryType === "IN"
                                  ? "text-green-700"
                                  : "text-red-600"
                              }`}
                            >
                              {transaction.entryType === "IN" ? "+" : "-"}
                              {Number(transaction.quantity).toLocaleString(
                                "en-IN",
                              )}{" "}
                              {itemForm.unit}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 text-gray-600">
                              {transaction.supplierName || "—"}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 text-gray-600">
                              {transaction.entryType === "IN"
                                ? formatCurrency(transaction.unitPrice)
                                : "—"}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 text-gray-600">
                              {transaction.invoiceNo || "—"}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-gray-800">
                              {transaction.entryType === "IN"
                                ? formatCurrency(
                                    Number(transaction.totalAmount || 0),
                                  )
                                : "—"}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 text-gray-600">
                              {transaction.createdBy &&
                              transaction.createdBy !== "—" ? (
                                <span className="inline-flex items-center gap-2">
                                  <User size={14} className="text-gray-400" />
                                  {transaction.createdBy}
                                </span>
                              ) : (
                                "—"
                              )}
                            </td>
                            <td className="px-4 py-3.5">
                              {transaction.isLatest ? (
                                canDeleteTransactions ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setTransactionToDelete(transaction)
                                    }
                                    disabled={busy}
                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-white text-red-500 transition-colors hover:bg-red-50 disabled:opacity-50"
                                    title="Delete latest transaction"
                                    aria-label={`Delete latest transaction ${transaction.id}`}
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 text-xs text-gray-400">
                                    <Lock size={14} /> No delete permission
                                  </span>
                                )
                              ) : (
                                <span className="inline-flex items-center gap-1.5 text-xs text-gray-400">
                                  <Lock size={14} /> Locked
                                </span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          </div>
        )}

        <div className="flex shrink-0 items-center justify-end border-t border-gray-100 bg-white px-5 py-4 sm:px-7">
          <button
            type="button"
            onClick={closeModal}
            disabled={busy}
            className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-50"
          >
            Close
          </button>
        </div>

        <DeleteInventoryTransactionModal
          transaction={transactionToDelete}
          unit={itemForm.unit}
          isDeleting={deletingTransactionId !== null}
          onClose={() => {
            if (deletingTransactionId === null) {
              setTransactionToDelete(null);
            }
          }}
          onConfirm={() => void deleteLatestTransaction()}
        />
      </div>
    </div>
  );
}