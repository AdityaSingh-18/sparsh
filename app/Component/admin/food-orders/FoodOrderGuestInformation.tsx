"use client";

import {
  ConciergeBell,
  Hash,
  Mail,
  MapPin,
  Phone,
  User,
} from "lucide-react";

export type FoodOrderType = "Dine In" | "Room Service" | "Takeaway";

type Props = {
  guestName: string;
  setGuestName: (value: string) => void;
  email: string;
  setEmail: (value: string) => void;
  phoneCode: string;
  setPhoneCode: (value: string) => void;
  phoneNumber: string;
  setPhoneNumber: (value: string) => void;
  address: string;
  setAddress: (value: string) => void;

  // Optional so the existing edit modal remains compatible.
  orderType?: FoodOrderType;
  setOrderType?: (value: FoodOrderType) => void;
  serviceReference?: string;
  setServiceReference?: (value: string) => void;
};

const inputClass = "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#b89565] focus:bg-white focus:ring-2 focus:ring-[#b89565]/10";

export default function FoodOrderGuestInformation({
  guestName,
  setGuestName,
  email,
  setEmail,
  phoneCode,
  setPhoneCode,
  phoneNumber,
  setPhoneNumber,
  address,
  setAddress,
  orderType,
  setOrderType,
  serviceReference = "",
  setServiceReference,
}: Props) {
  const hasServiceFields = Boolean(orderType && setOrderType);

  const serviceLabel =
    orderType === "Room Service"
      ? "Room number"
      : orderType === "Dine In"
        ? "Table number"
        : "Pickup reference";

  const servicePlaceholder =
    orderType === "Room Service"
      ? "Example: 104"
      : orderType === "Dine In"
        ? "Example: Table 3"
        : "Optional pickup reference";

  return (
    <section className="mb-6 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="border-b border-gray-100 bg-gradient-to-r from-[#f5f8f6] to-white px-6 py-5 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#b89565]">
          Step 1
        </p>

        <h2 className="mt-1 text-xl font-bold text-[#0F2C23]">
          {hasServiceFields ? "Guest and service details" : "Guest information"}
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Add the guest contact details and serving location for this food
          order.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 p-6 sm:p-8 md:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Guest name <span className="text-red-500">*</span>
          </label>

          <div className="relative">
            <User
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              required
              value={guestName}
              onChange={(event) => setGuestName(event.target.value)}
              placeholder="Enter guest name"
              className={`${inputClass} pl-10`}
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Email address <span className="text-red-500">*</span>
          </label>

          <div className="relative">
            <Mail
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              required
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="guest@example.com"
              className={`${inputClass} pl-10`}
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Contact <span className="text-red-500">*</span>
          </label>

          <div className="flex">
            <select
              value={phoneCode}
              onChange={(event) => setPhoneCode(event.target.value)}
              className="rounded-l-xl border border-r-0 border-gray-200 bg-gray-50 px-3 py-3 text-sm outline-none transition focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
              aria-label="Phone country code"
            >
              <option value="+91">+91</option>
              <option value="+1">+1</option>
              <option value="+44">+44</option>
            </select>

            <div className="relative flex-1">
              <Phone
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                required
                inputMode="numeric"
                maxLength={10}
                value={phoneNumber}
                onChange={(event) =>
                  setPhoneNumber(
                    event.target.value.replace(/\D/g, "").slice(0, 15),
                  )
                }
                placeholder="Enter contact number"
                className={`${inputClass} rounded-l-none pl-10`}
              />
            </div>
          </div>
        </div>

        {hasServiceFields && orderType && setOrderType && (
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-gray-700">
              Order type <span className="text-red-500">*</span>
            </label>

            <div className="relative">
              <ConciergeBell
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <select
                value={orderType}
                onChange={(event) =>
                  setOrderType(event.target.value as FoodOrderType)
                }
                className={`${inputClass} pl-10`}
              >
                <option value="Dine In">Dine In</option>
                <option value="Room Service">Room Service</option>
                <option value="Takeaway">Takeaway</option>
              </select>
            </div>
          </div>
        )}

        {hasServiceFields && orderType && setServiceReference && (
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-gray-700">
              {serviceLabel}
              {orderType !== "Takeaway" && (
                <span className="text-red-500"> *</span>
              )}
            </label>

            <div className="relative">
              <Hash
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={serviceReference}
                onChange={(event) => setServiceReference(event.target.value)}
                placeholder={servicePlaceholder}
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>
        )}

        <div className={hasServiceFields ? "" : "md:col-span-1"}>
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Address or serving location
          </label>

          <div className="relative">
            <MapPin
              size={17}
              className="pointer-events-none absolute left-3 top-3.5 text-gray-400"
            />

            <textarea
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="Room, table, hall or delivery address"
              rows={3}
              className={`${inputClass} resize-none pl-10`}
            />
          </div>
        </div>
      </div>
    </section>
  );
}