"use client";

import React, { useEffect, useState } from "react";
import {
  BadgeIndianRupee,
  BedDouble,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  FileText,
  Hash,
  Hotel,
  Mail,
  MapPin,
  PartyPopper,
  Phone,
  ReceiptText,
  ShieldCheck,
  User,
  Users,
  Utensils,
  Waves,
  X,
} from "lucide-react";

import BookingConfirmationModal from "./BookingConfirmationModal";
import PartyQuotationModal from "./PartyQuotationModal";

type ViewBookingModalProps = {
  booking: any;
  onClose: () => void;
};

const hasValue = (value: unknown) =>
  value !== null && value !== undefined && String(value).trim() !== "";

const showValue = (value: unknown, fallback = "Not provided") =>
  hasValue(value) ? String(value) : fallback;

const numberValue = (value: unknown) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const formatCurrency = (value: unknown) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(numberValue(value));

const formatDate = (value: unknown) => {
  if (!hasValue(value)) return "Not provided";

  const date = new Date(String(value));

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (value: unknown) => {
  if (!hasValue(value)) return "Not provided";

  const date = new Date(String(value));

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const normalizeBoolean = (value: unknown) =>
  value === true || value === 1 || String(value).trim() === "1";

const parsePartySelectedMenu = (value: unknown): Record<string, string[]> => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(
        ([category, items]) => [
          category,
          Array.isArray(items)
            ? items.map((item) => String(item ?? "").trim()).filter(Boolean)
            : [],
        ],
      ),
    );
  }

  if (typeof value === "string" && value.trim()) {
    try {
      return parsePartySelectedMenu(JSON.parse(value));
    } catch {
      return {};
    }
  }

  return {};
};

function InfoRow({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: React.ReactNode;
  icon?: React.ElementType;
}) {
  return (
    <div className="flex items-start justify-between gap-5 border-b border-gray-100 py-3.5 last:border-b-0 last:pb-0 first:pt-0">
      <div className="flex min-w-0 items-center gap-2.5 text-sm text-gray-500">
        {Icon && <Icon size={16} className="shrink-0 text-[#b89565]" />}
        <span>{label}</span>
      </div>

      <div className="max-w-[62%] break-words text-right text-sm font-semibold text-gray-800">
        {value}
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  helper,
  icon: Icon,
  valueClass = "text-[#0F2C23]",
}: {
  label: string;
  value: React.ReactNode;
  helper?: React.ReactNode;
  icon: React.ElementType;
  valueClass?: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
            {label}
          </p>

          <div
            className={`mt-1.5 truncate text-xl font-bold sm:text-2xl ${valueClass}`}
          >
            {value}
          </div>

          {helper && (
            <p className="mt-1 truncate text-xs text-gray-400">{helper}</p>
          )}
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
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f8f3eb] text-[#b89565]">
          <Icon size={18} />
        </div>

        <div className="min-w-0">
          <h3 className="font-bold text-[#0F2C23]">{title}</h3>

          {description && (
            <p className="mt-0.5 text-xs text-gray-400">{description}</p>
          )}
        </div>
      </div>

      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

export default function ViewBookingModal({
  booking,
  onClose,
}: ViewBookingModalProps) {
  const [isBookingConfirmationOpen, setIsBookingConfirmationOpen] =
    useState(false);

  const [isPartyQuotationOpen, setIsPartyQuotationOpen] = useState(false);

  const [isDocumentPreviewOpen, setIsDocumentPreviewOpen] =
    useState(false);

  const data = booking?.rawData || booking || {};

  const bookingType = data.booking_type || booking?.type?.name || "Booking";

  const isRoom = bookingType === "Room Booking";
  const isEvent = bookingType === "Wedding & Event Booking";
  const isParty = bookingType === "Party Booking";
  const isDining = bookingType === "Dining Reservation";
  const isPool = bookingType === "Pool Booking";

  const usesRooms = isRoom || normalizeBoolean(data.need_room);

  const roomNumbers = Array.isArray(data.all_room_nos)
    ? data.all_room_nos.map(String)
    : hasValue(data.room_no)
      ? [String(data.room_no)]
      : [];

  const startDate =
    data.party_date ||
    data.check_in_date ||
    data.start_date ||
    data.reservation_date ||
    data.booking_date;

  const endDate = isParty ? null : data.check_out_date || data.end_date;

  const paymentStatus = showValue(data.payment_status, "Pending");

  const normalizedPaymentStatus = paymentStatus.trim().toLowerCase();

  const bookingDbId = Number(booking?.dbId || data.id || 0);

  const canShowBookingConfirmation =
    isRoom &&
    normalizedPaymentStatus === "paid" &&
    Number.isInteger(bookingDbId) &&
    bookingDbId > 0;

  const canShowPartyQuotation =
    isParty && Number.isInteger(bookingDbId) && bookingDbId > 0;

  const bookingId = showValue(data.booking_id || booking?.id, "Booking");

  const grandTotal =
    numberValue(data.grand_total) > 0 ? data.grand_total : data.total_amount;

  const guestCount = isParty
    ? data.party_expected_guests
    : isEvent
      ? data.expected_guests
      : isDining
        ? data.dining_guests_count || data.expected_guests
        : isPool
          ? data.pool_guests_count || data.expected_guests
          : data.adults_count;

  const resourceLabel = usesRooms
    ? roomNumbers.length > 0
      ? roomNumbers.join(", ")
      : showValue(data.rooms_count || data.rooms_required, "No room recorded")
    : isParty
      ? showValue(data.party_venue_area, "Party venue not recorded")
      : isEvent
        ? showValue(data.venue_hall || data.occasion, "Venue not recorded")
        : isDining
          ? showValue(
              data.dining_occasion || data.occasion,
              "Dining reservation",
            )
          : showValue(data.pool_slot, "Pool session");

  const resourceTitle = usesRooms
    ? "Room numbers"
    : isParty
      ? "Party venue"
      : isEvent
        ? "Venue"
        : isDining
          ? "Dining"
          : "Pool session";

  const statusBadge =
    normalizedPaymentStatus === "paid"
      ? "border-emerald-300/25 bg-emerald-400/15 text-emerald-100"
      : normalizedPaymentStatus === "cancelled" ||
          normalizedPaymentStatus === "refunded" ||
          normalizedPaymentStatus === "failed"
        ? "border-red-300/25 bg-red-400/15 text-red-100"
        : "border-amber-300/25 bg-amber-400/15 text-amber-100";

  const storedBookingStatus = String(data.booking_status || "").trim();

  const recordStatus =
    normalizedPaymentStatus !== "paid"
      ? "-"
      : storedBookingStatus === "Checked In" ||
          storedBookingStatus === "Checked Out" ||
          storedBookingStatus === "Booked"
        ? storedBookingStatus
        : "Booked";

  const bookingTypeIcon =
    isEvent || isParty
      ? PartyPopper
      : isDining
        ? Utensils
        : isPool
          ? Waves
          : BedDouble;

  const partySelectedMenu = parsePartySelectedMenu(data.party_selected_menu);

  const documentValue = showValue(data.id_proof_file);

  const documentUrl = hasValue(data.id_proof_file)
    ? String(data.id_proof_file).trim()
    : "";

  const canOpenDocument =
    Boolean(documentUrl) &&
    (documentUrl.startsWith("/") ||
      documentUrl.startsWith("http://") ||
      documentUrl.startsWith("https://"));

  const documentPath = documentUrl
    .split("?")[0]
    .split("#")[0]
    .toLowerCase();

  const isDocumentPdf =
    documentPath.endsWith(".pdf");

  const documentTitle = hasValue(data.id_proof_type)
    ? `${String(data.id_proof_type)} document`
    : "Identity document";

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") {
        return;
      }

      if (isDocumentPreviewOpen) {
        setIsDocumentPreviewOpen(false);
        return;
      }

      if (isPartyQuotationOpen) {
        setIsPartyQuotationOpen(false);
        return;
      }

      if (isBookingConfirmationOpen) {
        setIsBookingConfirmationOpen(false);
        return;
      }

      onClose();
    };

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;

      document.removeEventListener("keydown", handleEscape);
    };
  }, [
    isBookingConfirmationOpen,
    isPartyQuotationOpen,
    isDocumentPreviewOpen,
    onClose,
  ]);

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
      aria-label="Booking details"
    >
      <div className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-100 bg-white px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Booking overview
            </p>

            <h2 className="mt-0.5 truncate font-serif text-lg font-bold text-[#0F2C23] sm:text-xl">
              Reservation Details
            </h2>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {canShowBookingConfirmation && (
              <button
                type="button"
                onClick={() => setIsBookingConfirmationOpen(true)}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#e8d8bf] bg-[#fffaf2] px-3.5 py-2.5 text-xs font-bold text-[#8c6b3f] transition-colors hover:bg-[#f8f0e3] sm:px-4 sm:text-sm"
              >
                <ReceiptText size={17} />
                <span className="hidden sm:inline">Booking Confirmation</span>
                <span className="sm:hidden">Confirmation</span>
              </button>
            )}

            {canShowPartyQuotation && (
              <button
                type="button"
                onClick={() => setIsPartyQuotationOpen(true)}
                className="flex items-center justify-center gap-2 rounded-xl border border-[#d8e7e1] bg-[#f3faf7] px-3.5 py-2.5 text-xs font-bold text-[#0F2C23] transition-colors hover:bg-[#e8f5ef] sm:px-4 sm:text-sm"
              >
                <PartyPopper size={17} />
                <span className="hidden sm:inline">Party Quotation</span>
                <span className="sm:hidden">Quotation</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034]"
              aria-label="Close booking details"
            >
              <X size={18} strokeWidth={2.5} />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto bg-[#f8faf9]">
          <div className="space-y-5 p-4 sm:space-y-6 sm:p-6 lg:p-7">
            <section className="relative overflow-hidden rounded-2xl bg-[#0F2C23] p-5 shadow-sm sm:p-7">
              <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full border-[35px] border-white/5" />
              <div className="absolute -bottom-24 right-20 h-48 w-48 rounded-full bg-[#b89565]/10" />

              <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-white/15 bg-white/10 text-[#d6bd93] shadow-lg sm:h-24 sm:w-24">
                    {React.createElement(bookingTypeIcon, { size: 36 })}
                  </div>

                  <div className="min-w-0">
                    <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#d6bd93]">
                      {bookingType}
                    </p>

                    <h3 className="truncate font-serif text-2xl font-bold text-white sm:text-3xl">
                      {bookingId}
                    </h3>

                    <p className="mt-1.5 text-sm text-white/65">
                      Booking record for{" "}
                      <span className="font-semibold text-white/90">
                        {showValue(data.guest_name, "Guest")}
                      </span>
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <span
                        className={`rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wide ${statusBadge}`}
                      >
                        {paymentStatus}
                      </span>

                      <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white/85">
                        {recordStatus}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 md:min-w-[460px]">
                  <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3.5 py-3">
                    <Hash size={17} className="shrink-0 text-[#d6bd93]" />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-white/45">
                        Bill number
                      </p>
                      <p className="mt-0.5 truncate text-xs font-semibold text-white">
                        {showValue(data.bill_number, "Not assigned")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3.5 py-3">
                    <CalendarDays
                      size={17}
                      className="shrink-0 text-[#d6bd93]"
                    />
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider text-white/45">
                        {isParty ? "Party date" : "Start date"}
                      </p>
                      <p className="mt-0.5 truncate text-xs font-semibold text-white">
                        {formatDate(startDate)}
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
                        Grand total
                      </p>
                      <p className="mt-0.5 truncate text-xs font-semibold text-white">
                        {formatCurrency(grandTotal)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4 sm:gap-4">
              <SummaryCard
                label={resourceTitle}
                value={resourceLabel}
                helper={
                  usesRooms
                    ? `${roomNumbers.length || numberValue(data.rooms_count)} selected`
                    : bookingType
                }
                icon={
                  usesRooms
                    ? BedDouble
                    : isParty
                      ? PartyPopper
                      : isEvent
                        ? Hotel
                        : isDining
                          ? Utensils
                          : Waves
                }
              />

              <SummaryCard
                label="Guests"
                value={showValue(guestCount, isRoom ? "Not recorded" : "0")}
                helper={
                  isRoom
                    ? `${showValue(data.children_count, "0")} children`
                    : "Expected attendance"
                }
                icon={Users}
              />

              <SummaryCard
                label="Payment"
                value={paymentStatus}
                helper={showValue(data.payment_method, "Method not recorded")}
                icon={CreditCard}
                valueClass={
                  normalizedPaymentStatus === "paid"
                    ? "text-emerald-700"
                    : normalizedPaymentStatus === "cancelled" ||
                        normalizedPaymentStatus === "refunded"
                      ? "text-red-600"
                      : "text-amber-600"
                }
              />

              <SummaryCard
                label="Booked On"
                value={formatDate(data.created_at)}
                helper={formatDateTime(data.created_at)}
                icon={CalendarDays}
              />
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.55fr_0.75fr]">
              <div className="space-y-5">
                <SectionCard
                  title="Booking Information"
                  description="Schedule and booking-specific details"
                  icon={bookingTypeIcon}
                >
                  <div className="grid grid-cols-1 gap-x-8 md:grid-cols-2">
                    <div>
                      <InfoRow
                        label={
                          isParty
                            ? "Party date"
                            : isEvent
                              ? "Event start"
                              : isRoom || usesRooms
                                ? "Arrival date"
                                : "Booking date"
                        }
                        value={formatDate(startDate)}
                        icon={CalendarDays}
                      />

                      {(isRoom || usesRooms || isEvent) && !isParty && (
                        <InfoRow
                          label={isEvent ? "Event end" : "Departure date"}
                          value={
                            hasValue(endDate) ? formatDate(endDate) : "Same day"
                          }
                          icon={Clock3}
                        />
                      )}

                      {usesRooms && (
                        <>
                          <InfoRow
                            label="Room numbers"
                            value={
                              roomNumbers.length > 0
                                ? roomNumbers.join(", ")
                                : "Not recorded"
                            }
                            icon={BedDouble}
                          />

                          <InfoRow
                            label="Room type"
                            value={showValue(data.room_type)}
                            icon={Hotel}
                          />

                          <InfoRow
                            label="Meal plan"
                            value={showValue(data.meal_plan)}
                            icon={Utensils}
                          />
                        </>
                      )}
                    </div>

                    <div>
                      {usesRooms && (
                        <>
                          <InfoRow
                            label="Adults"
                            value={showValue(data.adults_count, "Not recorded")}
                            icon={Users}
                          />

                          <InfoRow
                            label="Children"
                            value={showValue(data.children_count, "0")}
                            icon={Users}
                          />
                        </>
                      )}

                      {isParty && (
                        <>
                          <InfoRow
                            label="Venue / area"
                            value={showValue(data.party_venue_area)}
                            icon={MapPin}
                          />

                          <InfoRow
                            label="Expected guests"
                            value={showValue(data.party_expected_guests)}
                            icon={Users}
                          />

                          <InfoRow
                            label="Price per head"
                            value={formatCurrency(data.party_price_per_head)}
                            icon={BadgeIndianRupee}
                          />

                          <InfoRow
                            label="Occasion"
                            value={showValue(
                              data.party_occasion,
                              "Not specified",
                            )}
                            icon={PartyPopper}
                          />
                        </>
                      )}

                      {isEvent && (
                        <>
                          <InfoRow
                            label="Event name"
                            value={showValue(data.event_name)}
                            icon={PartyPopper}
                          />

                          <InfoRow
                            label="Venue"
                            value={showValue(data.venue_hall || data.occasion)}
                            icon={MapPin}
                          />

                          <InfoRow
                            label="Expected guests"
                            value={showValue(data.expected_guests)}
                            icon={Users}
                          />

                          <InfoRow
                            label="Food package"
                            value={showValue(data.food_package)}
                            icon={Utensils}
                          />

                          <InfoRow
                            label="Decoration"
                            value={showValue(data.decoration_package)}
                            icon={PartyPopper}
                          />
                        </>
                      )}

                      {isDining && (
                        <>
                          <InfoRow
                            label="Reservation time"
                            value={showValue(data.reservation_time)}
                            icon={Clock3}
                          />

                          <InfoRow
                            label="Dining guests"
                            value={showValue(
                              data.dining_guests_count || data.expected_guests,
                            )}
                            icon={Users}
                          />

                          <InfoRow
                            label="Tables"
                            value={showValue(data.table_count)}
                            icon={Utensils}
                          />

                          <InfoRow
                            label="Occasion"
                            value={showValue(
                              data.dining_occasion || data.occasion,
                            )}
                            icon={PartyPopper}
                          />
                        </>
                      )}

                      {isPool && (
                        <>
                          <InfoRow
                            label="Pool session"
                            value={showValue(data.pool_slot)}
                            icon={Clock3}
                          />

                          <InfoRow
                            label="Pool guests"
                            value={showValue(
                              data.pool_guests_count || data.expected_guests,
                            )}
                            icon={Users}
                          />
                        </>
                      )}
                    </div>
                  </div>
                </SectionCard>

                {isParty && (
                  <SectionCard
                    title="Selected Party Menu"
                    description="Menu choices saved with this Party Booking"
                    icon={Utensils}
                  >
                    {Object.entries(partySelectedMenu).filter(
                      ([, items]) => items.length > 0,
                    ).length === 0 ? (
                      <p className="text-sm text-gray-400">
                        No menu items were selected.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {Object.entries(partySelectedMenu)
                          .filter(([, items]) => items.length > 0)
                          .map(([category, items]) => (
                            <div
                              key={category}
                              className="rounded-xl border border-gray-100 bg-gray-50 p-4"
                            >
                              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#8c6b3f]">
                                {category}
                              </p>

                              <div className="mt-2 flex flex-wrap gap-2">
                                {items.map((item) => (
                                  <span
                                    key={item}
                                    className="rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-600"
                                  >
                                    {item}
                                  </span>
                                ))}
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </SectionCard>
                )}

                <SectionCard
                  title="Guest Information"
                  description="Primary guest and identity details"
                  icon={User}
                >
                  <div className="grid grid-cols-1 gap-x-8 md:grid-cols-2">
                    <div>
                      <InfoRow
                        label="Guest name"
                        value={showValue(data.guest_name)}
                        icon={User}
                      />

                      <InfoRow
                        label="Email"
                        value={showValue(data.email)}
                        icon={Mail}
                      />

                      <InfoRow
                        label="Phone"
                        value={`${showValue(
                          data.phone_code,
                          "+91",
                        )} ${showValue(data.phone_number)}`}
                        icon={Phone}
                      />

                      <InfoRow
                        label="Address"
                        value={showValue(data.address)}
                        icon={MapPin}
                      />
                    </div>

                    <div>
                      <InfoRow
                        label="Identity type"
                        value={showValue(data.id_proof_type)}
                        icon={ShieldCheck}
                      />

                      <InfoRow
                        label="Identity number"
                        value={showValue(data.id_proof_number)}
                        icon={FileText}
                      />

                      <InfoRow
                        label="Identity document"
                        value={
                          canOpenDocument ? (
                            <button
                              type="button"
                              onClick={() =>
                                setIsDocumentPreviewOpen(true)
                              }
                              className="text-blue-600 hover:underline"
                            >
                              View document
                            </button>
                          ) : (
                            documentValue
                          )
                        }
                        icon={FileText}
                      />
                    </div>
                  </div>
                </SectionCard>
              </div>

              <div className="space-y-5">
                <SectionCard
                  title="Payment Summary"
                  description="Saved billing and transaction details"
                  icon={BadgeIndianRupee}
                >
                  <InfoRow
                    label="Base amount"
                    value={formatCurrency(data.total_amount)}
                    icon={BadgeIndianRupee}
                  />

                  <InfoRow
                    label="Discount"
                    value={formatCurrency(data.discount)}
                    icon={BadgeIndianRupee}
                  />

                  <InfoRow
                    label={`GST (${numberValue(data.tax_percentage)}%)`}
                    value={formatCurrency(data.total_tax_amount)}
                    icon={ReceiptText}
                  />

                  <InfoRow
                    label="CGST"
                    value={formatCurrency(data.cgst_amount)}
                    icon={ReceiptText}
                  />

                  <InfoRow
                    label="SGST"
                    value={formatCurrency(data.sgst_amount)}
                    icon={ReceiptText}
                  />

                  <div className="mt-4 rounded-xl bg-[#f4f8f6] p-4">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
                      Grand total
                    </p>

                    <p className="mt-1 text-2xl font-bold text-[#0F2C23]">
                      {formatCurrency(grandTotal)}
                    </p>
                  </div>
                </SectionCard>

                <SectionCard
                  title="Payment Record"
                  description="Status and payment reference"
                  icon={CreditCard}
                >
                  <InfoRow
                    label="Status"
                    value={
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wide ${
                          normalizedPaymentStatus === "paid"
                            ? "bg-emerald-100 text-emerald-700"
                            : normalizedPaymentStatus === "cancelled" ||
                                normalizedPaymentStatus === "refunded"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {paymentStatus}
                      </span>
                    }
                    icon={CheckCircle2}
                  />

                  <InfoRow
                    label="Method"
                    value={showValue(data.payment_method)}
                    icon={CreditCard}
                  />

                  <InfoRow
                    label="Transaction ID"
                    value={showValue(data.transaction_id)}
                    icon={ReceiptText}
                  />

                  <InfoRow
                    label="Paid on"
                    value={formatDateTime(data.paid_at)}
                    icon={CalendarDays}
                  />
                </SectionCard>

                <SectionCard
                  title="Additional Notes"
                  description="Requests saved with this booking"
                  icon={FileText}
                >
                  <p className="whitespace-pre-wrap text-sm leading-6 text-gray-600">
                    {showValue(
                      data.special_requests,
                      "No special requests were recorded.",
                    )}
                  </p>
                </SectionCard>
              </div>
            </div>
          </div>
        </div>
      </div>
      {isDocumentPreviewOpen && canOpenDocument && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              setIsDocumentPreviewOpen(false);
            }
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Identity document preview"
        >
          <div className="flex h-[90vh] max-h-[900px] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-gray-100 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#b89565]">
                  Document Preview
                </p>

                <h2 className="mt-0.5 truncate font-serif text-xl font-bold text-[#0F2C23]">
                  {documentTitle}
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  setIsDocumentPreviewOpen(false)
                }
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034]"
                aria-label="Close identity document preview"
              >
                <X size={17} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-hidden bg-[#f4f6f5] pb-6">
              <div className="relative h-full w-full overflow-hidden rounded-xl">
                {isDocumentPdf ? (
                  <iframe
                    src={documentUrl}
                    title="Identity document PDF preview"
                    className="h-full w-full border-0 bg-white"
                  />
                ) : (
                  <img
                    src={documentUrl}
                    alt={documentTitle}
                    className="h-full w-full object-contain"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {isBookingConfirmationOpen && canShowBookingConfirmation && (
        <BookingConfirmationModal
          bookingDbId={bookingDbId}
          onClose={() => setIsBookingConfirmationOpen(false)}
        />
      )}

      {isPartyQuotationOpen && canShowPartyQuotation && (
        <PartyQuotationModal
          bookingDbId={bookingDbId}
          onClose={() => setIsPartyQuotationOpen(false)}
        />
      )}
    </div>
  );
}