"use client";

import {
  BadgeIndianRupee,
  CreditCard,
  Loader2,
  ReceiptText,
  Save,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

type PaymentStatus = "Pending" | "Paid" | "Refunded" | "Cancelled";

type PaymentMethod = "UPI" | "Card" | "Cash" | "Bank Transfer" | "Pay Later";

type PaymentOrder = {
  id: number;
  orderNumber: string;
  guestName: string;
  subtotal: number;
  discount: number;
  grandTotal: number;
  paymentMethod: string;
  paymentStatus: string;
  transactionId: string;
};

type UpdateFoodOrderPaymentModalProps = {
  order: PaymentOrder | null;
  canAdd: boolean;
  onClose: () => void;
  onSaved: () => void;
};

type PaymentResponse = {
  success: boolean;
  message?: string;
  error?: string;
  payment?: {
    discount: number;
    taxableAmount: number;
    taxPercentage: number;
    cgstAmount: number;
    sgstAmount: number;
    totalTaxAmount: number;
    grandTotal: number;
    paymentMethod: string;
    paymentStatus: PaymentStatus;
    transactionId: string;
  };
};

const PAYMENT_METHODS: PaymentMethod[] = [
  "UPI",
  "Card",
  "Cash",
  "Bank Transfer",
  "Pay Later",
];

const ONLINE_PAYMENT_METHODS = new Set<PaymentMethod>([
  "UPI",
  "Card",
  "Bank Transfer",
]);

const normalizePaymentStatus = (value: unknown): PaymentStatus => {
  if (value === "Paid" || value === "Refunded" || value === "Cancelled") {
    return value;
  }

  return "Pending";
};

const getAllowedStatuses = (currentStatus: PaymentStatus): PaymentStatus[] => {
  if (currentStatus === "Paid") {
    return ["Paid", "Refunded"];
  }

  if (currentStatus === "Cancelled") {
    return ["Cancelled", "Pending"];
  }

  if (currentStatus === "Refunded") {
    return ["Refunded"];
  }

  return ["Pending", "Paid", "Cancelled"];
};

const toMoney = (value: unknown) => {
  const amount = Number(value);

  return Number.isFinite(amount) ? Number(amount.toFixed(2)) : 0;
};

const calculateFinancials = (
  subtotalValue: unknown,
  discountValue: unknown,
) => {
  const subtotal = Math.max(toMoney(subtotalValue), 0);

  const discount = Math.max(toMoney(discountValue), 0);

  const taxableAmount = Math.max(subtotal - discount, 0);

  const taxPercentage = taxableAmount <= 0 ? 0 : taxableAmount > 5500 ? 12 : 5;

  const totalTaxAmount = toMoney((taxableAmount * taxPercentage) / 100);

  return {
    subtotal,
    discount,
    taxableAmount: toMoney(taxableAmount),
    taxPercentage,
    cgstAmount: toMoney(totalTaxAmount / 2),
    sgstAmount: toMoney(totalTaxAmount / 2),
    totalTaxAmount,
    grandTotal: toMoney(taxableAmount + totalTaxAmount),
  };
};

const formatCurrency = (value: unknown) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const readJsonResponse = async <T,>(response: Response): Promise<T> => {
  const responseText = await response.text();

  if (!responseText) {
    throw new Error(
      `The server returned an empty response (${response.status}).`,
    );
  }

  try {
    return JSON.parse(responseText) as T;
  } catch {
    console.error("Non-JSON payment response:", responseText.slice(0, 500));

    throw new Error(
      `The payment API returned an invalid response (${response.status}).`,
    );
  }
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#b89565] focus:bg-white focus:ring-2 focus:ring-[#b89565]/10 disabled:cursor-not-allowed disabled:opacity-60";

export default function UpdateFoodOrderPaymentModal({
  order,
  canAdd,
  onClose,
  onSaved,
}: UpdateFoodOrderPaymentModalProps) {
  const [discountAmount, setDiscountAmount] = useState("");

  const [paymentMethod, setPaymentMethod] = useState("");

  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("Pending");

  const [transactionId, setTransactionId] = useState("");

  const [isSaving, setIsSaving] = useState(false);

  const currentPaymentStatus = useMemo(
    () => normalizePaymentStatus(order?.paymentStatus),
    [order?.paymentStatus],
  );

  const allowedStatuses = useMemo(
    () => getAllowedStatuses(currentPaymentStatus),
    [currentPaymentStatus],
  );

  const financials = useMemo(
    () => calculateFinancials(order?.subtotal, discountAmount),
    [discountAmount, order?.subtotal],
  );

  useEffect(() => {
    if (!order) {
      return;
    }

    setDiscountAmount(String(Number(order.discount || 0)));

    setPaymentMethod(order.paymentMethod || "");

    setPaymentStatus(normalizePaymentStatus(order.paymentStatus));

    setTransactionId(order.transactionId || "");

    setIsSaving(false);
  }, [order]);

  const handleClose = () => {
    if (isSaving) {
      return;
    }

    onClose();
  };

  const handlePaymentMethodChange = (value: string) => {
    setPaymentMethod(value);

    if (value === "Pay Later") {
      setPaymentStatus("Pending");
      setTransactionId("");
    }
  };

  const handlePaymentStatusChange = (value: PaymentStatus) => {
    setPaymentStatus(value);

    if (value === "Paid" && paymentMethod === "Pay Later") {
      setPaymentMethod("");
    }
  };

  const handleSave = async () => {
    if (!canAdd || isSaving || !order) {
      if (!canAdd) {
        toast.error(
          "You do not have permission to update food-order payments.",
        );
      }

      return;
    }

    const discount = Number(discountAmount);

    if (
      discountAmount.trim() === "" ||
      !Number.isFinite(discount) ||
      discount < 0
    ) {
      toast.error("Enter a valid approved discount.");
      return;
    }

    if (!paymentMethod) {
      toast.error("Select a payment method.");
      return;
    }

    if (paymentMethod === "Pay Later" && paymentStatus !== "Pending") {
      toast.error(
        "Pay Later orders must remain Pending until payment is collected.",
      );
      return;
    }

    if (paymentStatus === "Paid" && paymentMethod === "Pay Later") {
      toast.error(
        "Choose the actual payment method before marking the payment as Paid.",
      );
      return;
    }

    if (
      paymentStatus === "Paid" &&
      ONLINE_PAYMENT_METHODS.has(paymentMethod as PaymentMethod) &&
      !transactionId.trim()
    ) {
      toast.error(
        "Enter the transaction or reference number for this payment.",
      );
      return;
    }

    setIsSaving(true);

    const toastId = toast.loading("Updating payment...");

    try {
      const response = await fetch(`/api/food-orders/${order.id}/payment`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          discount: financials.discount,
          paymentMethod,
          paymentStatus,
          transactionId: transactionId.trim(),
        }),
      });

      const result = await readJsonResponse<PaymentResponse>(response);

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to update payment.");
      }

      toast.success(result.message || "Payment updated successfully.", {
        id: toastId,
      });

      onSaved();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update payment.",
        {
          id: toastId,
        },
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (!order || !canAdd) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Update food-order payment"
    >
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-100 bg-white px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Food order payment
            </p>

            <h2 className="mt-0.5 truncate font-serif text-lg font-bold text-[#0F2C23] sm:text-xl">
              Update Payment
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              Update payment details and approved discount.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isSaving}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close payment modal"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto bg-[#f8faf9]">
          <div className="space-y-6 p-4 sm:p-6 lg:p-7">
            <section className="relative overflow-hidden rounded-2xl bg-[#0F2C23] p-5 shadow-sm sm:p-7">
              <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full border-[35px] border-white/5" />
              <div className="absolute -bottom-24 right-20 h-48 w-48 rounded-full bg-[#b89565]/10" />

              <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-white/15 bg-white/10 text-[#d6bd93] shadow-lg sm:h-24 sm:w-24">
                    <CreditCard size={38} />
                  </div>

                  <div className="min-w-0">
                    <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#d6bd93]">
                      Payment record
                    </p>

                    <h3 className="truncate font-serif text-2xl font-bold text-white sm:text-3xl">
                      {order.orderNumber}
                    </h3>

                    <p className="mt-1.5 text-sm text-white/65">
                      Payment for{" "}
                      <span className="font-semibold text-white/90">
                        {order.guestName}
                      </span>
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <span
                        className={`rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wide ${
                          currentPaymentStatus === "Paid"
                            ? "border-emerald-300/25 bg-emerald-400/15 text-emerald-100"
                            : currentPaymentStatus === "Refunded" ||
                                currentPaymentStatus === "Cancelled"
                              ? "border-red-300/25 bg-red-400/15 text-red-100"
                              : "border-amber-300/25 bg-amber-400/15 text-amber-100"
                        }`}
                      >
                        {currentPaymentStatus}
                      </span>

                      <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white/85">
                        {order.paymentMethod || "Method pending"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 md:min-w-[470px]">
                  <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3.5 py-3">
                    <BadgeIndianRupee
                      size={17}
                      className="shrink-0 text-[#d6bd93]"
                    />

                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-white/45">
                        Subtotal
                      </p>

                      <p className="mt-0.5 truncate text-xs font-semibold text-white">
                        {formatCurrency(financials.subtotal)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3.5 py-3">
                    <BadgeIndianRupee
                      size={17}
                      className="shrink-0 text-[#d6bd93]"
                    />

                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-white/45">
                        Discount
                      </p>

                      <p className="mt-0.5 truncate text-xs font-semibold text-white">
                        {formatCurrency(financials.discount)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3.5 py-3">
                    <BadgeIndianRupee
                      size={17}
                      className="shrink-0 text-[#d6bd93]"
                    />

                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-white/45">
                        Updated total
                      </p>

                      <p className="mt-0.5 truncate text-xs font-semibold text-white">
                        {formatCurrency(financials.grandTotal)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_360px]">
              <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f8f3eb] text-[#b89565]">
                    <CreditCard size={18} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-bold text-[#0F2C23]">
                      Payment Information
                    </h3>

                    <p className="mt-0.5 text-xs text-gray-400">
                      Update discount, method, status and reference
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 p-5 sm:p-6 md:grid-cols-2">
                  <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <BadgeIndianRupee
                        size={18}
                        className="text-emerald-700"
                      />

                      <label className="text-sm font-semibold text-emerald-800">
                        Approved discount
                      </label>
                    </div>

                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={discountAmount}
                      onChange={(event) => {
                        const value = event.target.value;

                        if (value === "" || Number(value) >= 0) {
                          setDiscountAmount(value);
                        }
                      }}
                      disabled={isSaving}
                      placeholder="₹ 0"
                      className="w-full rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                    />

                    <p className="mt-2 text-xs text-emerald-700/70">
                      Current: {formatCurrency(order.discount)}
                    </p>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                      Payment method
                    </label>

                    <div className="relative">
                      <CreditCard
                        size={17}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <select
                        value={paymentMethod}
                        onChange={(event) =>
                          handlePaymentMethodChange(event.target.value)
                        }
                        disabled={isSaving}
                        className={`${inputClass} pl-10`}
                      >
                        <option value="">Select method</option>

                        {PAYMENT_METHODS.map((method) => (
                          <option key={method} value={method}>
                            {method}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                      Payment status
                    </label>

                    <select
                      value={paymentStatus}
                      onChange={(event) =>
                        handlePaymentStatusChange(
                          event.target.value as PaymentStatus,
                        )
                      }
                      disabled={isSaving}
                      className={inputClass}
                    >
                      {allowedStatuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>

                    <p className="mt-2 text-xs leading-5 text-gray-400">
                      Paid payments may be corrected or refunded.
                    </p>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                      Transaction or reference number
                    </label>

                    <div className="relative">
                      <ReceiptText
                        size={17}
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />

                      <input
                        value={transactionId}
                        onChange={(event) =>
                          setTransactionId(event.target.value)
                        }
                        disabled={isSaving || paymentMethod === "Pay Later"}
                        placeholder="UPI, card or receipt reference"
                        className={`${inputClass} pl-10`}
                      />
                    </div>

                    {paymentStatus === "Paid" &&
                    ONLINE_PAYMENT_METHODS.has(
                      paymentMethod as PaymentMethod,
                    ) ? (
                      <p className="mt-2 text-xs font-medium text-amber-600">
                        Required for UPI, Card and Bank Transfer.
                      </p>
                    ) : null}
                  </div>
                </div>
              </section>

              <div className="space-y-5 lg:sticky lg:top-6">
                <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                  <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f8f3eb] text-[#b89565]">
                      <BadgeIndianRupee size={18} />
                    </div>

                    <div>
                      <h3 className="font-bold text-[#0F2C23]">
                        Updated Charges
                      </h3>

                      <p className="mt-0.5 text-xs text-gray-400">
                        Recalculated automatically
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 p-5 text-sm">
                    {[
                      ["Subtotal", formatCurrency(financials.subtotal)],
                      ["Discount", `- ${formatCurrency(financials.discount)}`],
                      [
                        "Taxable amount",
                        formatCurrency(financials.taxableAmount),
                      ],
                      [
                        `CGST (${financials.taxPercentage / 2}%)`,
                        formatCurrency(financials.cgstAmount),
                      ],
                      [
                        `SGST (${financials.taxPercentage / 2}%)`,
                        formatCurrency(financials.sgstAmount),
                      ],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="flex items-center justify-between gap-4 border-b border-gray-100 pb-3 last:border-0"
                      >
                        <span className="text-gray-500">{label}</span>

                        <span className="font-semibold text-gray-800">
                          {value}
                        </span>
                      </div>
                    ))}

                    <div className="flex items-center justify-between gap-4 rounded-xl bg-[#f8faf9] px-4 py-3">
                      <span className="font-bold text-[#0F2C23]">
                        Grand total
                      </span>

                      <span className="text-lg font-bold text-[#0F2C23]">
                        {formatCurrency(financials.grandTotal)}
                      </span>
                    </div>
                  </div>
                </section>

                <section className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
                      <ShieldCheck size={19} />
                    </div>

                    <div>
                      <h3 className="font-bold text-emerald-900">
                        Payment Rules
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-emerald-800/70">
                        Pay Later remains Pending. Online paid transactions
                        require a reference number.
                      </p>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-gray-100 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-7">
          <button
            type="button"
            onClick={handleClose}
            disabled={isSaving}
            className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#0F2C23] px-7 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}

            {isSaving ? "Saving..." : "Update Payment"}
          </button>
        </div>
      </div>
    </div>
  );
}