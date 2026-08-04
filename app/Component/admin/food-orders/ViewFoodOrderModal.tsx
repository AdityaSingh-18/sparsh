"use client";

import {
  CalendarDays,
  ChefHat,
  Clock3,
  CreditCard,
  IndianRupee,
  Loader2,
  Mail,
  MapPin,
  Phone,
  ReceiptText,
  User,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

type Props = {
  orderId: number | null;
  onClose: () => void;
};

type DetailResponse = {
  success: boolean;
  order?: any;
  error?: string;
};

const formatCurrency = (value: unknown) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const formatDateTime = (value: unknown) => {
  if (!value) return "—";
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) {
    return String(value);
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

const statusClass: Record<string, string> = {
  requested: "bg-amber-100 text-amber-700",
  approved: "bg-blue-100 text-blue-700",
  rejected: "bg-red-100 text-red-700",
  processing: "bg-violet-100 text-violet-700",
  delivering: "bg-cyan-100 text-cyan-700",
  delivered: "bg-emerald-100 text-emerald-700",
};

const statusLabel = (value: string) =>
  value.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export default function ViewFoodOrderModal({ 
  orderId, onClose 
}: Props) {
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!orderId) return;

    const controller = new AbortController();

    const fetchOrder = async () => {
      setLoading(true);
      setErrorMessage("");

      try {
        const response = await fetch(`/api/food-orders/${orderId}`, {
          cache: "no-store",
          signal: controller.signal,
        });

        const result = (await response.json()) as DetailResponse;

        if (!response.ok || !result.success || !result.order) {
          throw new Error(result.error || "Failed to load food order.");
        }

        setOrder(result.order);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        console.error("Food order details error:", error);
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to load food order.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void fetchOrder();
    return () => controller.abort();
  }, [orderId]);

  if (!orderId) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between gap-4 border-b border-gray-100 px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Food order details
            </p>
            <h2 className="mt-1 truncate font-serif text-xl font-bold text-[#0F2C23]">
              {order?.orderNumber || "Loading order..."}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F2C23] text-white hover:bg-[#1a4034]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto bg-[#f8faf9] p-4 sm:p-6">
          {loading ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center text-gray-400">
              <Loader2 size={34} className="mb-3 animate-spin text-[#0F2C23]" />
              Loading order details...
            </div>
          ) : errorMessage ? (
            <div className="flex min-h-[360px] items-center justify-center text-center text-red-500">
              {errorMessage}
            </div>
          ) : order ? (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    Status
                  </p>
                  <span
                    className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${statusClass[order.status] || "bg-gray-100 text-gray-700"}`}
                  >
                    {statusLabel(order.status)}
                  </span>
                </div>
                <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    Total
                  </p>
                  <p className="mt-2 text-xl font-bold text-[#0F2C23]">
                    {formatCurrency(order.grandTotal)}
                  </p>
                </div>
                <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    Payment
                  </p>
                  <p className="mt-2 font-bold text-[#0F2C23]">
                    {order.paymentStatus}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    {order.paymentMethod || "No method"}
                  </p>
                </div>
                <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    Requested
                  </p>
                  <p className="mt-2 text-sm font-bold text-[#0F2C23]">
                    {formatDateTime(order.createdAt)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center gap-3">
                    <User size={18} className="text-[#b89565]" />
                    <h3 className="font-bold text-[#0F2C23]">
                      Guest information
                    </h3>
                  </div>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between gap-4">
                      <span className="flex items-center gap-2 text-gray-500">
                        <User size={15} />
                        Name
                      </span>
                      <span className="text-right font-semibold">
                        {order.guestName}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="flex items-center gap-2 text-gray-500">
                        <Mail size={15} />
                        Email
                      </span>
                      <span className="break-all text-right font-semibold">
                        {order.email}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="flex items-center gap-2 text-gray-500">
                        <Phone size={15} />
                        Phone
                      </span>
                      <span className="font-semibold">
                        {order.phoneCode} {order.phoneNumber}
                      </span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span className="flex items-center gap-2 text-gray-500">
                        <MapPin size={15} />
                        Location
                      </span>
                      <span className="max-w-[60%] text-right font-semibold">
                        {order.address || "Not provided"}
                      </span>
                    </div>
                  </div>
                </section>

                <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center gap-3">
                    <CreditCard size={18} className="text-[#b89565]" />
                    <h3 className="font-bold text-[#0F2C23]">
                      Payment and tax
                    </h3>
                  </div>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Subtotal</span>
                      <span className="font-semibold">
                        {formatCurrency(order.subtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Discount</span>
                      <span className="font-semibold text-emerald-700">
                        - {formatCurrency(order.discount)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Taxable amount</span>
                      <span className="font-semibold">
                        {formatCurrency(order.taxableAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">CGST</span>
                      <span>{formatCurrency(order.cgstAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">SGST</span>
                      <span>{formatCurrency(order.sgstAmount)}</span>
                    </div>
                    <div className="flex justify-between border-t border-gray-100 pt-3">
                      <span className="font-bold text-[#0F2C23]">
                        Grand total
                      </span>
                      <span className="font-bold text-[#0F2C23]">
                        {formatCurrency(order.grandTotal)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Transaction</span>
                      <span className="font-semibold">
                        {order.transactionId || "—"}
                      </span>
                    </div>
                  </div>
                </section>
              </div>

              <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-4">
                  <ReceiptText size={18} className="text-[#b89565]" />
                  <h3 className="font-bold text-[#0F2C23]">Ordered items</h3>
                </div>
                <div className="overflow-auto">
                  <table className="w-full min-w-[650px]">
                    <thead className="bg-gray-50 text-left text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      <tr>
                        <th className="p-4">Item</th>
                        <th className="p-4">Variant</th>
                        <th className="p-4 text-center">Qty</th>
                        <th className="p-4 text-right">Unit</th>
                        <th className="p-4 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.items.map((item: any) => (
                        <tr
                          key={item.id}
                          className="border-t border-gray-50 text-sm"
                        >
                          <td className="p-4">
                            <p className="font-bold text-[#0F2C23]">
                              {item.itemName}
                            </p>
                            <p className="mt-1 text-xs text-gray-400">
                              {item.category}
                            </p>
                          </td>
                          <td className="p-4">{item.variantLabel}</td>
                          <td className="p-4 text-center font-semibold">
                            {item.quantity}
                          </td>
                          <td className="p-4 text-right">
                            {formatCurrency(item.unitPrice)}
                          </td>
                          <td className="p-4 text-right font-bold">
                            {formatCurrency(item.lineTotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {(order.specialInstructions || order.rejectionReason) && (
                <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <h3 className="flex items-center gap-2 font-bold text-[#0F2C23]">
                      <ChefHat size={17} className="text-[#b89565]" />
                      Kitchen instructions
                    </h3>
                    <p className="mt-3 text-sm leading-6 text-gray-500">
                      {order.specialInstructions || "No special instructions."}
                    </p>
                  </div>
                  {order.rejectionReason && (
                    <div className="rounded-2xl border border-red-100 bg-red-50 p-5">
                      <h3 className="font-bold text-red-700">
                        Rejection reason
                      </h3>
                      <p className="mt-3 text-sm leading-6 text-red-600">
                        {order.rejectionReason}
                      </p>
                    </div>
                  )}
                </section>
              )}

              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center gap-3">
                  <Clock3 size={18} className="text-[#b89565]" />
                  <h3 className="font-bold text-[#0F2C23]">Status timeline</h3>
                </div>
                <div className="space-y-4">
                  {order.history.map((entry: any) => (
                    <div key={entry.id} className="flex gap-3">
                      <div className="mt-1 h-3 w-3 shrink-0 rounded-full bg-[#0F2C23]" />
                      <div className="min-w-0 flex-1 border-b border-gray-100 pb-4 last:border-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-bold text-[#0F2C23]">
                            {statusLabel(entry.toStatus)}
                          </p>
                          <p className="text-xs text-gray-400">
                            {formatDateTime(entry.createdAt)}
                          </p>
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                          {entry.changedByName || "System"} ·{" "}
                          {statusLabel(entry.changedByRole || "system")}
                        </p>
                        {entry.note && (
                          <p className="mt-2 text-sm text-gray-500">
                            {entry.note}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}