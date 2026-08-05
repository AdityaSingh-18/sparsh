"use client";

import type { ElementType, ReactNode } from "react";
import {
  BadgeIndianRupee,
  CalendarDays,
  ChefHat,
  Clock3,
  CreditCard,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  ReceiptText,
  ShoppingBag,
  User,
  X,
  Loader2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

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

const statusLabel = (value: string) =>
  String(value || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const getOrderStatusBadge = (status: string) => {
  const normalizedStatus = String(status || "")
    .trim()
    .toLowerCase();

  if (normalizedStatus === "delivered") {
    return "border-emerald-300/25 bg-emerald-400/15 text-emerald-100";
  }

  if (normalizedStatus === "rejected") {
    return "border-red-300/25 bg-red-400/15 text-red-100";
  }

  if (normalizedStatus === "approved") {
    return "border-blue-300/25 bg-blue-400/15 text-blue-100";
  }

  if (normalizedStatus === "processing") {
    return "border-violet-300/25 bg-violet-400/15 text-violet-100";
  }

  if (normalizedStatus === "delivering") {
    return "border-cyan-300/25 bg-cyan-400/15 text-cyan-100";
  }

  return "border-amber-300/25 bg-amber-400/15 text-amber-100";
};

const getPaymentBadge = (status: string) => {
  const normalizedStatus = String(status || "")
    .trim()
    .toLowerCase();

  if (normalizedStatus === "paid") {
    return "border-emerald-300/25 bg-emerald-400/15 text-emerald-100";
  }

  if (normalizedStatus === "cancelled" || normalizedStatus === "refunded") {
    return "border-red-300/25 bg-red-400/15 text-red-100";
  }

  return "border-amber-300/25 bg-amber-400/15 text-amber-100";
};

function HeroInfo({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: ReactNode;
  icon: ElementType;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3.5 py-3">
      <Icon size={20} className="shrink-0 text-[#d6bd93]" />

      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wider text-white/45">
          {label}
        </p>

        <p className="mt-0.5 truncate text-xs font-semibold text-white">
          {value}
        </p>
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  helper,
  icon: Icon,
  valueClassName = "text-[#0F2C23]",
}: {
  label: string;
  value: ReactNode;
  helper?: ReactNode;
  icon: ElementType;
  valueClassName?: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
            {label}
          </p>

          <div
            className={`mt-1.5 truncate text-xl font-bold sm:text-2xl ${valueClassName}`}
          >
            {value}
          </div>

          {helper ? (
            <p className="mt-1 truncate text-xs text-gray-400">{helper}</p>
          ) : null}
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f8f3eb] text-[#b89565]">
          <Icon size={18} />
        </div>
      </div>
    </div>
  );
}

function SectionCard({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string;
  description?: string;
  icon: ElementType;
  children: ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f8f3eb] text-[#b89565]">
          <Icon size={18} />
        </div>

        <div className="min-w-0">
          <h3 className="font-bold text-[#0F2C23]">{title}</h3>

          {description ? (
            <p className="mt-0.5 text-xs text-gray-400">{description}</p>
          ) : null}
        </div>
      </div>

      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

function InfoRow({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: ReactNode;
  icon?: ElementType;
}) {
  return (
    <div className="flex items-start justify-between gap-5 border-b border-gray-100 py-3.5 first:pt-0 last:border-b-0 last:pb-0">
      <div className="flex min-w-0 items-center gap-2.5 text-sm text-gray-500">
        {Icon ? <Icon size={16} className="shrink-0 text-[#b89565]" /> : null}

        <span>{label}</span>
      </div>

      <div className="max-w-[62%] break-words text-right text-sm font-semibold text-gray-800">
        {value}
      </div>
    </div>
  );
}

export default function ViewFoodOrderModal({ orderId, onClose }: Props) {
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

  useEffect(() => {
    if (!orderId) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [onClose, orderId]);

  const itemCount = useMemo(
    () =>
      Array.isArray(order?.items)
        ? order.items.reduce(
            (total: number, item: any) =>
              total + Math.max(Number(item?.quantity) || 0, 0),
            0,
          )
        : 0,
    [order?.items],
  );

  if (!orderId) {
    return null;
  }

  const orderStatus = String(order?.status || "requested");
  const paymentStatus = String(order?.paymentStatus || "Pending");
  const history = Array.isArray(order?.history) ? order.history : [];
  const items = Array.isArray(order?.items) ? order.items : [];

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Food order details"
    >
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-100 bg-white px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Food order overview
            </p>

            <h2 className="mt-0.5 truncate font-serif text-lg font-bold text-[#0F2C23] sm:text-xl">
              Order Details
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034]"
            aria-label="Close food order details"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto bg-[#f8faf9]">
          {loading ? (
            <div className="flex min-h-[520px] flex-col items-center justify-center gap-2 text-gray-400">
              <Loader2
                size={30}
                className="mx-auto animate-spin text-[#0F2C23]"
              />

              <p className="font-semibold">Loading order details...</p>
            </div>
          ) : errorMessage ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center px-6 text-center">
              <p className="font-bold text-red-600">
                Food order could not be loaded
              </p>

              <p className="mt-2 max-w-xl text-sm text-gray-500">
                {errorMessage}
              </p>
            </div>
          ) : order ? (
            <div className="space-y-5 p-4 sm:space-y-6 sm:p-6 lg:p-7">
              <section className="relative overflow-hidden rounded-2xl bg-[#0F2C23] p-5 shadow-sm sm:p-7">
                <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full border-[35px] border-white/5" />
                <div className="absolute -bottom-24 right-20 h-48 w-48 rounded-full bg-[#b89565]/10" />

                <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                  <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-white/15 bg-white/10 text-[#d6bd93] shadow-lg sm:h-24 sm:w-24">
                      <ReceiptText size={38} />
                    </div>

                    <div className="min-w-0">
                      <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#d6bd93]">
                        Food order
                      </p>

                      <h3 className="truncate font-serif text-2xl font-bold text-white sm:text-3xl">
                        {order.orderNumber || "Order"}
                      </h3>

                      <p className="mt-1.5 text-sm text-white/65">
                        Order placed for{" "}
                        <span className="font-semibold text-white/90">
                          {order.guestName || "Guest"}
                        </span>
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <span
                          className={`rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wide ${getOrderStatusBadge(orderStatus)}`}
                        >
                          {statusLabel(orderStatus)}
                        </span>

                        <span
                          className={`rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wide ${getPaymentBadge(paymentStatus)}`}
                        >
                          {paymentStatus}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 md:min-w-[600px]">
                    <HeroInfo
                      label="Requested"
                      value={formatDateTime(order.createdAt)}
                      icon={CalendarDays}
                    />

                    <HeroInfo
                      label="Items"
                      value={`${itemCount} item${itemCount === 1 ? "" : "s"}`}
                      icon={ShoppingBag}
                    />

                    <HeroInfo
                      label="Grand total"
                      value={formatCurrency(order.grandTotal)}
                      icon={BadgeIndianRupee}
                    />
                  </div>
                </div>
              </section>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
                <SummaryCard
                  label="Order status"
                  value={statusLabel(orderStatus)}
                  helper="Current kitchen stage"
                  icon={PackageCheck}
                />

                <SummaryCard
                  label="Payment"
                  value={paymentStatus}
                  helper={order.paymentMethod || "Method not recorded"}
                  icon={CreditCard}
                  valueClassName={
                    paymentStatus.toLowerCase() === "paid"
                      ? "text-emerald-700"
                      : paymentStatus.toLowerCase() === "pending"
                        ? "text-amber-600"
                        : "text-red-600"
                  }
                />

                <SummaryCard
                  label="Subtotal"
                  value={formatCurrency(order.subtotal)}
                  helper={`${formatCurrency(order.discount)} discount`}
                  icon={BadgeIndianRupee}
                />

                <SummaryCard
                  label="Requested on"
                  value={formatDateTime(order.createdAt)}
                  helper="Asia/Kolkata"
                  icon={CalendarDays}
                />
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.55fr_0.75fr]">
                <div className="space-y-5">
                  <SectionCard
                    title="Guest Information"
                    description="Contact and delivery details"
                    icon={User}
                  >
                    <div className="grid grid-cols-1 gap-x-8 md:grid-cols-2">
                      <div>
                        <InfoRow
                          label="Guest name"
                          value={order.guestName || "Not provided"}
                          icon={User}
                        />

                        <InfoRow
                          label="Email"
                          value={order.email || "Not provided"}
                          icon={Mail}
                        />
                      </div>

                      <div>
                        <InfoRow
                          label="Phone"
                          value={
                            `${order.phoneCode || ""} ${order.phoneNumber || ""}`.trim() ||
                            "Not provided"
                          }
                          icon={Phone}
                        />

                        <InfoRow
                          label="Address"
                          value={order.address || "Not provided"}
                          icon={MapPin}
                        />
                      </div>
                    </div>
                  </SectionCard>

                  <SectionCard
                    title="Ordered Items"
                    description={`${items.length} menu selection${
                      items.length === 1 ? "" : "s"
                    }`}
                    icon={ShoppingBag}
                  >
                    <div className="-m-5 overflow-auto sm:-m-6">
                      <table className="w-full min-w-[680px]">
                        <thead className="bg-gray-50 text-left text-[11px] font-bold uppercase tracking-wider text-gray-400">
                          <tr>
                            <th className="p-4 sm:px-6">Item</th>
                            <th className="p-4">Variant</th>
                            <th className="p-4 text-center">Qty</th>
                            <th className="p-4 text-right">Unit</th>
                            <th className="p-4 text-right sm:pr-6">Total</th>
                          </tr>
                        </thead>

                        <tbody>
                          {items.map((item: any) => (
                            <tr
                              key={
                                item.id ??
                                `${item.foodItemId}-${item.variantKey}`
                              }
                              className="border-t border-gray-100 text-sm"
                            >
                              <td className="p-4 sm:pl-6">
                                <p className="font-bold text-[#0F2C23]">
                                  {item.itemName}
                                </p>

                                <p className="mt-1 text-xs text-gray-400">
                                  {item.category}
                                </p>
                              </td>

                              <td className="p-4 text-gray-600">
                                {item.variantLabel}
                              </td>

                              <td className="p-4 text-center font-semibold">
                                {item.quantity}
                              </td>

                              <td className="p-4 text-right text-gray-600">
                                {formatCurrency(item.unitPrice)}
                              </td>

                              <td className="p-4 text-right font-bold text-[#0F2C23] sm:pr-6">
                                {formatCurrency(item.lineTotal)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </SectionCard>

                  {order.specialInstructions || order.rejectionReason ? (
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <SectionCard
                        title="Kitchen Instructions"
                        description="Preparation notes"
                        icon={ChefHat}
                      >
                        <p className="text-sm leading-6 text-gray-500">
                          {order.specialInstructions ||
                            "No special instructions."}
                        </p>
                      </SectionCard>

                      {order.rejectionReason ? (
                        <section className="overflow-hidden rounded-2xl border border-red-100 bg-red-50 shadow-sm">
                          <div className="border-b border-red-100 px-5 py-4">
                            <h3 className="font-bold text-red-700">
                              Rejection Reason
                            </h3>
                          </div>

                          <p className="p-5 text-sm leading-6 text-red-600">
                            {order.rejectionReason}
                          </p>
                        </section>
                      ) : null}
                    </div>
                  ) : null}
                </div>

                <div className="w-full space-y-5 lg:sticky lg:top-6 lg:self-start">
                  <SectionCard
                    title="Payment and Tax"
                    description="Final financial breakdown"
                    icon={CreditCard}
                  >
                    <InfoRow
                      label="Subtotal"
                      value={formatCurrency(order.subtotal)}
                    />

                    <InfoRow
                      label="Discount"
                      value={
                        <span className="text-emerald-700">
                          - {formatCurrency(order.discount)}
                        </span>
                      }
                    />

                    <InfoRow
                      label="Taxable amount"
                      value={formatCurrency(order.taxableAmount)}
                    />

                    <InfoRow
                      label={`CGST (${Number(order.taxPercentage || 0) / 2}%)`}
                      value={formatCurrency(order.cgstAmount)}
                    />

                    <InfoRow
                      label={`SGST (${Number(order.taxPercentage || 0) / 2}%)`}
                      value={formatCurrency(order.sgstAmount)}
                    />

                    <InfoRow
                      label="Grand total"
                      value={
                        <span className="text-base font-bold text-[#0F2C23]">
                          {formatCurrency(order.grandTotal)}
                        </span>
                      }
                    />

                    <InfoRow
                      label="Payment method"
                      value={order.paymentMethod || "Not provided"}
                    />

                    <InfoRow label="Payment status" value={paymentStatus} />

                    <InfoRow
                      label="Transaction"
                      value={order.transactionId || "—"}
                    />
                  </SectionCard>

                  <SectionCard
                    title="Status Timeline"
                    description="Order activity history"
                    icon={Clock3}
                  >
                    {history.length > 0 ? (
                      <div className="space-y-4">
                        {history.map((entry: any) => (
                          <div
                            key={
                              entry.id ?? `${entry.toStatus}-${entry.createdAt}`
                            }
                            className="flex gap-3"
                          >
                            <div className="mt-1 h-3 w-3 shrink-0 rounded-full bg-[#0F2C23]" />

                            <div className="min-w-0 flex-1 border-b border-gray-100 pb-4 last:border-0 last:pb-0">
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

                              {entry.note ? (
                                <p className="mt-2 text-sm leading-5 text-gray-500">
                                  {entry.note}
                                </p>
                              ) : null}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400">
                        No timeline entries recorded.
                      </p>
                    )}
                  </SectionCard>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}