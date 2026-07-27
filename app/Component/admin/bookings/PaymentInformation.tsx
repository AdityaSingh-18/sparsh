"use client";

import {
  BadgeIndianRupee,
  CreditCard,
  ReceiptText,
} from "lucide-react";

type PaymentInformationProps = {
  discountAmount: string;
  setDiscountAmount: (value: string) => void;
  manualTotalAmount: string;
  setManualTotalAmount: (value: string) => void;
  paymentMethod: string;
  setPaymentMethod: (value: string) => void;
  paymentStatus: string;
  setPaymentStatus: (value: string) => void;
  transactionId: string;
  setTransactionId: (value: string) => void;
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#b89565] focus:bg-white focus:ring-2 focus:ring-[#b89565]/10";

export default function PaymentInformation({
  discountAmount,
  setDiscountAmount,
  manualTotalAmount,
  setManualTotalAmount,
  paymentMethod,
  setPaymentMethod,
  paymentStatus,
  setPaymentStatus,
  transactionId,
  setTransactionId,
}: PaymentInformationProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm mb-6">
      <div className="border-b border-gray-100 bg-gradient-to-r from-[#f5f8f6] to-white px-6 py-5 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#b89565]">
          Step 3
        </p>
        <h2 className="mt-1 text-xl font-bold text-[#0F2C23]">
          Charges and payment
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Room pricing is calculated automatically. Enter a manual amount for
          an event or an approved pricing override.
        </p>

        {/* Dining and pool pricing note is disabled for now.
        <p className="mt-1 text-sm text-gray-500">
          The manual amount can also be used for dining and pool bookings.
        </p>
        */}
      </div>

      <div className="grid grid-cols-1 gap-5 p-6 sm:p-8 lg:grid-cols-2">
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
            value={discountAmount}
            onChange={(event) =>
              setDiscountAmount(event.target.value)
            }
            placeholder="₹ 0"
            className="w-full rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-800 outline-none focus:border-emerald-500"
          />
        </div>

        <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-4">
          <div className="mb-3 flex items-center gap-2">
            <ReceiptText
              size={18}
              className="text-amber-700"
            />
            <label className="text-sm font-semibold text-amber-800">
              Manual booking amount
            </label>
          </div>

          <input
            type="number"
            min={0}
            value={manualTotalAmount}
            onChange={(event) =>
              setManualTotalAmount(event.target.value)
            }
            placeholder="Enter event amount or leave blank for room pricing"
            className="w-full rounded-xl border border-amber-200 bg-white px-4 py-3 text-sm font-semibold text-[#0F2C23] outline-none focus:border-[#b89565]"
          />

          <p className="mt-2 text-xs leading-5 text-amber-700">
            A manual amount takes priority over the automatic room charge.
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
                setPaymentMethod(event.target.value)
              }
              className={`${inputClass} pl-10`}
            >
              <option value="">Select method</option>
              <option value="UPI">UPI</option>
              <option value="Card">Card</option>
              <option value="Cash">Cash</option>
              <option value="Bank Transfer">
                Bank transfer
              </option>
              <option value="Pay Later">
                Pay later
              </option>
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
              setPaymentStatus(event.target.value)
            }
            className={inputClass}
          >
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
            <option value="Refunded">Refunded</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div className="lg:col-span-2">
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Transaction or reference number
          </label>
          <input
            type="text"
            value={transactionId}
            onChange={(event) =>
              setTransactionId(event.target.value)
            }
            placeholder="UPI reference, bank transaction ID or receipt number"
            className={inputClass}
          />
        </div>
      </div>
    </section>
  );
}