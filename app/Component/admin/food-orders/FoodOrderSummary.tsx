"use client";

import {
  ConciergeBell,
  IndianRupee,
  ReceiptText,
  ShoppingBag,
  User,
} from "lucide-react";

type SelectedOrderItem = {
  foodItemId: number;
  itemName: string;
  category: string;
  variantKey: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
};

type Props = {
  guestName: string;
  phoneCode: string;
  phoneNumber: string;
  items: SelectedOrderItem[];
  subtotal: number;
  discount: number;
  taxableAmount: number;
  taxDetails: {
    percent: number;
    cgst: number;
    sgst: number;
    totalTax: number;
  };
  grandTotal: number;
  paymentMethod: string;
  paymentStatus: string;
  orderType?: string;
  serviceReference?: string;
  transactionId?: string;
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
  
export default function FoodOrderSummary({
  guestName,
  phoneCode,
  phoneNumber,
  items,
  subtotal,
  discount,
  taxableAmount,
  taxDetails,
  grandTotal,
  paymentMethod,
  paymentStatus,
  orderType,
  serviceReference,
  transactionId,
}: Props) {
  const totalQuantity = items.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  const statusClass =
    paymentStatus === "Paid"
      ? "bg-emerald-100 text-emerald-700"
      : paymentStatus === "Refunded" || paymentStatus === "Cancelled"
        ? "bg-red-100 text-red-700"
        : "bg-amber-100 text-amber-700";

  return (
    <aside className="w-full">
      <div className="sticky top-24 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="bg-[#0F2C23] px-6 py-5 text-white">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#d5bd96]">
            Live summary
          </p>

          <h2 className="mt-1 text-xl font-bold">Food order request</h2>

          <p className="mt-1 text-sm text-white/65">
            Review orders before sending the request.
          </p>
        </div>

        <div className="space-y-5 p-6">
          <div className="space-y-3 rounded-2xl bg-gray-50 p-4">
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="flex items-center gap-2 text-gray-500">
                <User size={16} /> Guest
              </span>

              <span className="max-w-[60%] truncate font-semibold text-gray-800">
                {guestName || "Not entered"}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="flex items-center gap-2 text-gray-500">
                <ShoppingBag size={16} /> Items
              </span>

              <span className="font-semibold text-gray-800">
                {items.length} lines / {totalQuantity} quantity
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-gray-500">Contact</span>

              <span className="font-semibold text-gray-800">
                {phoneNumber ? `${phoneCode} ${phoneNumber}` : "Not entered"}
              </span>
            </div>

            {orderType && (
              <div className="flex items-center justify-between gap-4 text-sm">
                <span className="flex items-center gap-2 text-gray-500">
                  <ConciergeBell size={16} /> Service
                </span>

                <span className="max-w-[60%] truncate text-right font-semibold text-gray-800">
                  {orderType}
                  {serviceReference ? ` · ${serviceReference}` : ""}
                </span>
              </div>
            )}
          </div>

          <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
            {items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-200 px-4 py-7 text-center text-sm text-gray-400">
                No food items selected.
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={`${item.foodItemId}-${item.variantKey}`}
                  className="rounded-xl border border-gray-100 p-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#0F2C23]">
                        {item.itemName}
                      </p>

                      <p className="mt-0.5 text-xs text-gray-400">
                        {item.variantLabel} × {item.quantity}
                      </p>
                    </div>

                    <p className="shrink-0 text-sm font-bold text-[#0F2C23]">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="space-y-3 border-t border-gray-100 pt-5 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-gray-500">Subtotal</span>
              <span className="font-semibold text-gray-800">
                {formatCurrency(subtotal)}
              </span>
            </div>

            {discount > 0 && (
              <div className="flex justify-between gap-4 text-emerald-700">
                <span>Discount</span>
                <span className="font-semibold">
                  - {formatCurrency(discount)}
                </span>
              </div>
            )}

            <div className="flex justify-between gap-4">
              <span className="text-gray-500">Taxable amount</span>
              <span className="font-semibold text-gray-800">
                {formatCurrency(taxableAmount)}
              </span>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-gray-500">GST ({taxDetails.percent}%)</span>
              <span className="font-semibold text-gray-800">
                {formatCurrency(taxDetails.totalTax)}
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#f4f8f6] p-4">
            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-2 font-bold text-[#0F2C23]">
                <IndianRupee size={18} />
                Grand total
              </span>
              <span className="text-2xl font-bold text-[#0F2C23]">
                {formatCurrency(grandTotal)}
              </span>
            </div>
          </div>

          <div className="space-y-3 border-t border-gray-100 pt-5">
            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-gray-500">Payment method</span>
              <span className="font-semibold text-gray-800">
                {paymentMethod || "Not selected"}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 text-sm">
              <span className="text-gray-500">Payment status</span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${statusClass}`}
              >
                {paymentStatus || "Pending"}
              </span>
            </div>

            {transactionId && (
              <div className="rounded-xl border border-gray-100 bg-gray-50 p-3">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-gray-500">
                  <ReceiptText size={14} />
                  Reference
                </p>
                <p className="mt-1 break-all text-sm font-semibold text-gray-800">
                  {transactionId}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}