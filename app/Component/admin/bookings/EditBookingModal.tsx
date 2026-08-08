"use client";

import {
  useState,
  useEffect,
  type ChangeEvent,
} from "react";
import type {
  PartySelectedMenu,
} from "@/lib/partyBooking";
import { X, Save } from "lucide-react";
import { showToast } from "../../ui/Toast";

import GuestInformation from "./GuestInformation";

type BookingType =
  | "Room Booking"
  | "Wedding & Event Booking"
  | "Party Booking";

// Disabled booking types preserved for future use.
// | "Dining Reservation"
// | "Pool Booking";

const normalizeBookingType = (value: unknown): BookingType =>
  value === "Party Booking"
    ? "Party Booking"
    : value === "Wedding & Event Booking"
      ? "Wedding & Event Booking"
      : "Room Booking";
import BookingDetails from "./BookingDetails";
import PaymentInformation from "./PaymentInformation";
import BookingSummary from "./BookingSummary";

type RoomOption = {
  id: number | string;
  room_no?: string;
  room_name?: string;
  name?: string;
  room_type?: string;
  floor?: string;
  price?: number;
  base_price?: number;
  max_adults?: number;
  max_children?: number;
  cover_image?: string;
  description?: string;
  status?: string;
  cleaning_status?: string;
  isBooked?: boolean;
  isOperational?: boolean;
};

type BookingRawData = {
  booking_id?: string;
  guest_name?: string;
  email?: string;
  phone_code?: string;
  phone_number?: string;
  address?: string;
  id_proof_type?: string;
  id_proof_number?: string;
  id_file_name?: string;

  booking_type?: string;
  check_in_date?: string;
  check_out_date?: string;
  start_date?: string;
  end_date?: string;
  reservation_date?: string;
  booking_date?: string;

  need_room?: boolean | number;
  special_requests?: string;

  rooms_count?: number;
  adults_count?: number;
  children_count?: number;
  room_type?: string;
  room_no?: string | number;
  all_room_nos?: Array<string | number>;
  meal_plan?: string;

  event_name?: string;
  expected_guests?: string | number;
  dining_guests_count?: string | number;
  pool_guests_count?: string | number;
  rooms_required?: string | number;
  food_package?: string;
  decoration_package?: string;
  table_count?: string | number;
  reservation_time?: string;
  venue_hall?: string;
  dining_occasion?: string;
  occasion?: string;
  pool_slot?: string;

  party_date?: string;
  party_expected_guests?: string | number;
  party_venue_area?: string;
  party_occasion?: string;
  party_price_per_head?: string | number;
  party_selected_menu?: PartySelectedMenu | string;

  discount?: string | number;
  payment_method?: string;
  payment_status?: string;
  transaction_id?: string;

  total_amount?: string | number;
  grand_total?: string | number;
  total_tax_amount?: string | number;
  tax_percentage?: string | number;
  cgst_amount?: string | number;
  sgst_amount?: string | number;
};

type BookingItem = {
  id: string | number;
  dbId: string | number;
  rawData: BookingRawData;
};

type EditBookingModalProps = {
  booking: BookingItem | null;
  onClose: () => void;
  onSaved?: () => void;
};

type RoomsAvailabilityResponse = {
  success: boolean;
  rooms?: RoomOption[];
  error?: string;
};

type UpdateBookingResponse = {
  success: boolean;
  error?: string;
};

const getErrorMessage = (error: any, fallback: string) =>
  error instanceof Error ? error.message : fallback;

const isAbortError = (error: any) =>
  error instanceof DOMException && error.name === "AbortError";

const parsePartySelectedMenu = (
  value: unknown,
): PartySelectedMenu => {
  if (
    value &&
    typeof value === "object" &&
    !Array.isArray(value)
  ) {
    return value as PartySelectedMenu;
  }

  if (
    typeof value === "string" &&
    value.trim()
  ) {
    try {
      const parsed =
        JSON.parse(value);

      if (
        parsed &&
        typeof parsed === "object" &&
        !Array.isArray(parsed)
      ) {
        return parsed as PartySelectedMenu;
      }
    } catch {
      return {};
    }
  }

  return {};
};

export default function EditBookingModal({
  booking,
  onClose,
  onSaved,
}: EditBookingModalProps) {
  // --- STATE VARIABLES ---
  const [guestName, setGuestName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneCode, setPhoneCode] = useState("+91");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");
  const [idProofType, setIdProofType] = useState("");
  const [idProofNumber, setIdProofNumber] = useState("");
  const [idFileName, setIdFileName] = useState("");

  const [bookingType, setBookingType] = useState<BookingType>("Room Booking");
  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");
  const [needRoom, setNeedRoom] = useState(false);
  const [specialRequests, setSpecialRequests] = useState("");

  const [showGuestSelector, setShowGuestSelector] = useState(false);

  const [rooms, setRooms] = useState(1);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [roomType, setRoomType] = useState("");
  const [roomIds, setRoomIds] = useState<string[]>([]);
  const [mealPlan, setMealPlan] = useState("");

  const [eventName, setEventName] = useState("");
  const [totalGuests, setTotalGuests] = useState("");
  const [roomsRequired, setRoomsRequired] = useState("");
  const [foodPackage, setFoodPackage] = useState("");
  const [decorationPackage, setDecorationPackage] = useState("");
  const [occasion, setOccasion] = useState("");

  const [partyGuests, setPartyGuests] = useState("");
  const [partyVenue, setPartyVenue] = useState("");
  const [partyOccasion, setPartyOccasion] = useState("");
  const [partyPricePerHead, setPartyPricePerHead] = useState(0);
  const [partySelectedMenu, setPartySelectedMenu] =
    useState<PartySelectedMenu>({});

  // Dining and pool state is disabled for now.
  // const [tableSize, setTableSize] = useState("");
  // const [reservationTime, setReservationTime] = useState("");
  // const [poolSlot, setPoolSlot] = useState("");

  const [manualTotalAmount, setManualTotalAmount] = useState("");
  const [discountAmount, setDiscountAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [transactionId, setTransactionId] = useState("");

  const [roomOptions, setRoomOptions] = useState<RoomOption[]>([]);

  const usesRooms =
    bookingType === "Room Booking" ||
    (
      bookingType !== "Party Booking" &&
      needRoom
    );

  // 1️⃣ PEHLA useEffect (Data bharne ke liye)
  useEffect(() => {
    if (booking && booking.rawData) {
      const data = booking.rawData;

      setRoomIds([]);
      setRoomOptions([]);

      const formatSafeDate = (dateString?: string) => {
        if (!dateString) return "";
        const d = new Date(dateString);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
      };

      setGuestName(data.guest_name || "");
      setEmail(data.email || "");
      setPhoneCode(data.phone_code || "+91");
      setPhoneNumber(data.phone_number || "");
      setAddress(data.address || "");
      setIdProofType(data.id_proof_type || "");
      setIdProofNumber(data.id_proof_number || "");
      setIdFileName(data.id_file_name || "");

      const normalizedBookingType =
        normalizeBookingType(
          data.booking_type,
        );

      setBookingType(
        normalizedBookingType,
      );

      const hydratedStartDate =
        formatSafeDate(
          normalizedBookingType === "Party Booking"
            ? data.party_date ||
                data.check_in_date
            : data.check_in_date ||
                data.start_date ||
                data.reservation_date ||
                data.booking_date,
        );

      setCheckInDate(
        hydratedStartDate,
      );

      setCheckOutDate(
        normalizedBookingType === "Party Booking"
          ? hydratedStartDate
          : formatSafeDate(
              data.check_out_date ||
                data.end_date,
            ),
      );

      setNeedRoom(
        normalizedBookingType === "Party Booking"
          ? false
          : data.need_room === 1 ||
              data.need_room === true,
      );
      setSpecialRequests(data.special_requests || "");

      setRooms(Number(data.rooms_count) || 1);
      setAdults(Number(data.adults_count) || 2);
      setChildren(Number(data.children_count) || 0);
      setRoomType(data.room_type || "");
      setMealPlan(data.meal_plan || "");

      setEventName(data.event_name || "");
      setTotalGuests(data.expected_guests ? String(data.expected_guests) : "");
      setRoomsRequired(data.rooms_required ? String(data.rooms_required) : "");
      setFoodPackage(data.food_package || "");
      setDecorationPackage(data.decoration_package || "");
      setOccasion(
        data.venue_hall ||
          // data.dining_occasion ||
          data.occasion ||
          "",
      );

      setPartyGuests(
        data.party_expected_guests
          ? String(
              data.party_expected_guests,
            )
          : "",
      );

      setPartyVenue(
        data.party_venue_area || "",
      );

      setPartyOccasion(
        data.party_occasion || "",
      );

      setPartyPricePerHead(
        Number(
          data.party_price_per_head ||
            0,
        ),
      );

      setPartySelectedMenu(
        parsePartySelectedMenu(
          data.party_selected_menu,
        ),
      );

      // Dining and pool field hydration is disabled for now.
      // setTableSize(data.table_count || "");
      // setReservationTime(data.reservation_time || "");
      // setPoolSlot(data.pool_slot || "");

      setDiscountAmount(data?.discount ? String(data?.discount) : "");
      setPaymentMethod(data.payment_method || "");
      setPaymentStatus(data.payment_status || "");
      setTransactionId(data.transaction_id || "");

      const savedTotalAmount =
        Number(
          data.total_amount || 0,
        );

      const savedGrandTotal =
        Number(
          data.grand_total || 0,
        );

      const savedTaxAmount =
        Number(
          data.total_tax_amount || 0,
        );

      const savedDiscountAmount =
        Number(
          data.discount || 0,
        );

      const originalBasePrice =
        savedTotalAmount > 0
          ? savedTotalAmount
          : Math.max(
              savedGrandTotal -
                savedTaxAmount +
                savedDiscountAmount,
              0,
            );

      if (
        normalizedBookingType ===
        "Party Booking"
      ) {
        const automaticPartyBase =
          Number(
            data.party_expected_guests ||
              0,
          ) *
          Number(
            data.party_price_per_head ||
              0,
          );

        const hasManualPartyOverride =
          originalBasePrice > 0 &&
          Math.abs(
            originalBasePrice -
              automaticPartyBase,
          ) > 0.01;

        setManualTotalAmount(
          hasManualPartyOverride
            ? String(
                originalBasePrice.toFixed(
                  2,
                ),
              )
            : "",
        );
      } else {
        setManualTotalAmount(
          originalBasePrice > 0
            ? String(
                originalBasePrice.toFixed(
                  2,
                ),
              )
            : "",
        );
      }
    }
  }, [booking]);

  // 2️⃣ DUSRA useEffect (Room ID match karne ke liye)
  useEffect(() => {
    if (roomOptions.length > 0 && booking && booking.rawData) {
      const dbRoomNos =
        booking.rawData.all_room_nos ||
        (booking.rawData.room_no ? [String(booking.rawData.room_no)] : []);

      const matchedIds = roomOptions
        .filter((r) => dbRoomNos.includes(String(r.room_no)))
        .map((r) => String(r.id));

      if (matchedIds.length > 0 && roomIds.length === 0) {
        setRoomIds(matchedIds);
      }
    }
  }, [roomOptions, booking]);

  // Fetch all room options and mark date conflicts on the server.
  useEffect(() => {
    const controller = new AbortController();

    const fetchAvailability = async () => {
      if (
        !usesRooms ||
        !checkInDate ||
        !checkOutDate
      ) {
        setRoomOptions([]);
        setRoomIds([]);
        return;
      }

      try {
        const params = new URLSearchParams({
          in: checkInDate,
          out: checkOutDate,
        });

        if (booking?.dbId) {
          params.set("bookingId", String(booking.dbId));
        }

        const response = await fetch(
          `/api/rooms/availability?${params.toString()}`,
          {
            cache: "no-store",
            signal: controller.signal,
          },
        );

        const result = (await response.json()) as RoomsAvailabilityResponse;

        if (!response.ok || !result.success) {
          throw new Error(result.error || "Failed to fetch room availability.");
        }

        setRoomOptions(Array.isArray(result.rooms) ? result.rooms : []);
      } catch (error: any) {
        if (!isAbortError(error)) {
          console.error("Error fetching rooms:", error);
          setRoomOptions([]);
        }
      }
    };

    void fetchAvailability();

    return () => controller.abort();
  }, [
    checkInDate,
    checkOutDate,
    booking?.dbId,
    usesRooms,
  ]);

  // --- Calculations ---
  const getNights = () => {
    if (!checkInDate || !checkOutDate) return 1;
    const diff =
      new Date(checkOutDate).getTime() - new Date(checkInDate).getTime();
    return diff > 0 ? diff / (1000 * 3600 * 24) : 1;
  };

  const getRoomCharges = () => {
    const nights = getNights();
    let totalPerNight = 0;
    if (roomIds && roomIds.length > 0) {
      roomIds.forEach((id) => {
        const room = roomOptions.find((r) => String(r.id) === String(id));
        if (room) totalPerNight += Number(room.price || room.base_price || 0);
      });
    }
    return totalPerNight * nights;
  };

  // Keep saved totals unchanged until a pricing input is edited.
  const {
    taxableAmount,
    taxDetails,
    grandTotal: grandTotalAmount,
  } = (() => {
    const dbRoomNos =
      booking?.rawData?.all_room_nos ||
      (booking?.rawData?.room_no ? [String(booking.rawData.room_no)] : []);

    const dbRoomIds = roomOptions
      .filter((room) => dbRoomNos.includes(String(room.room_no)))
      .map((room) => String(room.id));

    const selectedRoomIds = [...roomIds].sort();
    const originalRoomIds = [...dbRoomIds].sort();

    const isRoomsChanged =
      JSON.stringify(selectedRoomIds) !== JSON.stringify(originalRoomIds);

    const savedDiscount = Number(booking?.rawData?.discount || 0);
    const isDiscountChanged = Number(discountAmount || 0) !== savedDiscount;

    const savedGrandTotal = Number(
      Number(booking?.rawData?.grand_total || 0) > 0
        ? booking?.rawData.grand_total
        : booking?.rawData?.total_amount || 0,
    );

    const savedTax = Number(booking?.rawData?.total_tax_amount || 0);

    const savedBaseAmount = savedGrandTotal - savedTax + savedDiscount;

    const isManualPriceChanged =
      Number(manualTotalAmount || 0) !== Number(savedBaseAmount || 0);

    const originalStartValue =
      booking?.rawData?.check_in_date ||
      booking?.rawData?.start_date ||
      booking?.rawData?.reservation_date ||
      booking?.rawData?.booking_date;

    const originalEndValue =
      booking?.rawData?.check_out_date || booking?.rawData?.end_date;

    const originalStart = originalStartValue
      ? new Date(originalStartValue).getTime()
      : Number.NaN;

    const originalEnd = originalEndValue
      ? new Date(originalEndValue).getTime()
      : Number.NaN;

    const originalNights =
      Number.isFinite(originalStart) &&
      Number.isFinite(originalEnd) &&
      originalEnd > originalStart
        ? (originalEnd - originalStart) / (1000 * 60 * 60 * 24)
        : 1;

    const usesRoomPricing = usesRooms;

    const isNightsChanged =
      usesRoomPricing &&
      getNights() !==
        originalNights;

    const isPartyBooking =
      bookingType ===
      "Party Booking";

    const isPartyGuestsChanged =
      isPartyBooking &&
      Number(
        partyGuests || 0,
      ) !==
        Number(
          booking?.rawData
            ?.party_expected_guests ||
            0,
        );

    const isPriceAltered =
      isRoomsChanged ||
      isDiscountChanged ||
      isManualPriceChanged ||
      isNightsChanged ||
      isPartyGuestsChanged;

    if (!isPriceAltered && booking?.rawData) {
      return {
        taxableAmount: Math.max(0, savedGrandTotal - savedTax),
        taxDetails: {
          percent: Number(booking.rawData.tax_percentage || 0),
          cgst: Number(booking.rawData.cgst_amount || 0),
          sgst: Number(booking.rawData.sgst_amount || 0),
          totalTax: savedTax,
        },
        grandTotal: savedGrandTotal,
      };
    }

    const discount = Math.max(0, Number(discountAmount) || 0);

    let baseAmount =
      Math.max(
        Number(
          manualTotalAmount,
        ) || 0,
        0,
      );

    if (
      isPartyBooking &&
      baseAmount <= 0
    ) {
      baseAmount =
        Math.max(
          Number(
            partyGuests,
          ) || 0,
          0,
        ) *
        Math.max(
          Number(
            partyPricePerHead,
          ) || 0,
          0,
        );
    } else if (
      usesRoomPricing &&
      (
        isRoomsChanged ||
        isNightsChanged ||
        baseAmount <= 0
      )
    ) {
      baseAmount =
        getRoomCharges();
    }

    const taxable = Math.max(0, baseAmount - discount);
    const percent = taxable > 5500 ? 12 : 5;
    const totalTax = (taxable * percent) / 100;

    return {
      taxableAmount: taxable,
      taxDetails: {
        percent,
        cgst: totalTax / 2,
        sgst: totalTax / 2,
        totalTax,
      },
      grandTotal: taxable + totalTax,
    };
  })();

  const handleUpdateBooking = async () => {
    if (
      !guestName.trim() ||
      !email.trim() ||
      !phoneNumber.trim() ||
      !bookingType ||
      !checkInDate
    ) {
      showToast("Please fill all required guest and booking fields", "error");
      return;
    }

    const needsEndDate =
      bookingType === "Room Booking" ||
      bookingType === "Wedding & Event Booking" ||
      needRoom;

    if (needsEndDate && !checkOutDate) {
      showToast("Please select the checkout or event end date", "error");
      return;
    }

    if ((bookingType === "Room Booking" || needRoom) && roomIds.length === 0) {
      showToast("Please select at least one room", "error");
      return;
    }

    if (
      bookingType === "Wedding & Event Booking" &&
      (!totalGuests || !occasion)
    ) {
      showToast("Please enter expected guests and select a venue", "error");
      return;
    }

    if (
      bookingType === "Party Booking"
    ) {
      const guestCount =
        Number(
          partyGuests,
        );

      if (
        !Number.isInteger(
          guestCount,
        ) ||
        guestCount <= 0
      ) {
        showToast(
          "Please enter a valid number of party guests",
          "error",
        );
        return;
      }

      if (!partyVenue) {
        showToast(
          "Please select a party venue / area",
          "error",
        );
        return;
      }

      if (
        !Number.isFinite(
          partyPricePerHead,
        ) ||
        partyPricePerHead <= 0
      ) {
        showToast(
          "Party price per head could not be loaded",
          "error",
        );
        return;
      }
    }

    // Dining validation is disabled for now.
    // if (
    //   bookingType === "Dining Reservation" &&
    //   (!reservationTime || !totalGuests)
    // ) {
    //   showToast("Please enter reservation time and guest count", "error");
    //   return;
    // }

    // Pool validation is disabled for now.
    // if (
    //   bookingType === "Pool Booking" &&
    //   (!poolSlot || !totalGuests)
    // ) {
    //   showToast("Please select a pool slot and guest count", "error");
    //   return;
    // }

    const payload = {
      id: booking?.dbId,
      guestName: guestName.trim(),
      email: email.trim(),
      phoneCode,
      phoneNumber: phoneNumber.trim(),
      address: address.trim(),
      idProofType,
      idProofNumber,
      bookingType,
      checkInDate,
      checkOutDate:
        bookingType === "Party Booking"
          ? checkInDate
          : needsEndDate
            ? checkOutDate
            : checkInDate,
      needRoom:
        bookingType === "Party Booking"
          ? false
          : needRoom,
      specialRequests,
      roomsCount: rooms,
      adultsCount: adults,
      childrenCount: children,
      roomType,
      roomIds,
      mealPlan,
      eventName,
      totalGuests,
      roomsRequired,
      foodPackage,
      decorationPackage,
      occasion,

      partyGuests,
      partyVenue,
      partyOccasion,
      partyPricePerHead,
      partySelectedMenu,

      // Dining and pool payload fields are disabled for now.
      // tableSize,
      // reservationTime,
      // poolSlot,

      paymentMethod,
      paymentStatus,
      manualTotalAmount:
        Number(
          manualTotalAmount,
        ) || 0,
      discount: Number(discountAmount) || 0,
      taxPercentage: taxDetails.percent,
      cgstAmount: taxDetails.cgst,
      sgstAmount: taxDetails.sgst,
      totalTaxAmount: taxDetails.totalTax,
      totalAmount: grandTotalAmount,
      transactionId,
    };

    try {
      const response = await fetch("/api/bookings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as UpdateBookingResponse;

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to update booking.");
      }

      showToast("Booking updated successfully");
      if (typeof onSaved === "function") {
        onSaved();
      } else {
        onClose();
      }
    } catch (error: any) {
      showToast(getErrorMessage(error, "Failed to update booking"), "error");
    }
  };

  if (!booking)   return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Edit booking"
    >
      <div className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl">
        {/* Modal Header */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-100 bg-white px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Booking management
            </p>

            <h2 className="mt-0.5 truncate font-serif text-lg font-bold text-[#0F2C23] sm:text-xl">
              Edit Reservation
            </h2>

            <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-gray-500">
              <span>
                Editing booking for{" "}
                <span className="font-semibold text-gray-700">
                  {guestName || "Guest"}
                </span>
              </span>

              <span className="hidden text-gray-300 sm:inline">•</span>

              <span>
                Booking ID:{" "}
                <span className="font-semibold text-[#0F2C23]">
                  {booking.rawData?.booking_id || booking.id || "Not available"}
                </span>
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034]"
            aria-label="Close edit booking"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        {/* Modal Content Scrollable Area */}
        <div className="min-h-0 flex-1 overflow-y-auto bg-[#f8faf9]">
          <div className="grid grid-cols-1 items-start gap-6 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_390px] lg:p-7">
            {/* Form Column */}
            <div className="min-w-0 space-y-6">
              <GuestInformation
                guestName={guestName}
                setGuestName={setGuestName}
                email={email}
                setEmail={setEmail}
                phoneCode={phoneCode}
                setPhoneCode={setPhoneCode}
                phoneNumber={phoneNumber}
                setPhoneNumber={setPhoneNumber}
                address={address}
                setAddress={setAddress}
                idProofType={idProofType}
                setIdProofType={setIdProofType}
                idProofNumber={idProofNumber}
                setIdProofNumber={setIdProofNumber}
                idFileName={idFileName}
                handleFileChange={(event: ChangeEvent<HTMLInputElement>) => {
                  const file = event.target.files?.[0];

                  if (file) {
                    setIdFileName(file.name);
                  }
                }}
              />

              {/* Dining and pool BookingDetails props are disabled:
                  tableSize={tableSize}
                  setTableSize={setTableSize}
                  reservationTime={reservationTime}
                  setReservationTime={setReservationTime}
                  poolSlot={poolSlot}
                  setPoolSlot={setPoolSlot}
              */}

              <BookingDetails
                bookingType={bookingType}
                setBookingType={setBookingType}
                checkInDate={checkInDate}
                setCheckInDate={setCheckInDate}
                checkOutDate={checkOutDate}
                setCheckOutDate={setCheckOutDate}
                needRoom={needRoom}
                setNeedRoom={setNeedRoom}
                showGuestSelector={showGuestSelector}
                setShowGuestSelector={setShowGuestSelector}
                rooms={rooms}
                setRooms={setRooms}
                adults={adults}
                setAdults={setAdults}
                children={children}
                setChildren={setChildren}
                roomType={roomType}
                setRoomType={setRoomType}
                roomIds={roomIds}
                setRoomIds={setRoomIds}
                roomOptions={roomOptions}
                mealPlan={mealPlan}
                setMealPlan={setMealPlan}
                specialRequests={specialRequests}
                setSpecialRequests={setSpecialRequests}
                eventName={eventName}
                setEventName={setEventName}
                totalGuests={totalGuests}
                setTotalGuests={setTotalGuests}
                occasion={occasion}
                setOccasion={setOccasion}
                roomsRequired={roomsRequired}
                setRoomsRequired={setRoomsRequired}
                foodPackage={foodPackage}
                setFoodPackage={setFoodPackage}
                decorationPackage={decorationPackage}
                setDecorationPackage={setDecorationPackage}
                partyGuests={partyGuests}
                setPartyGuests={setPartyGuests}
                partyVenue={partyVenue}
                setPartyVenue={setPartyVenue}
                partyOccasion={partyOccasion}
                setPartyOccasion={setPartyOccasion}
                partyPricePerHead={partyPricePerHead}
                setPartyPricePerHead={setPartyPricePerHead}
                partySelectedMenu={partySelectedMenu}
                setPartySelectedMenu={setPartySelectedMenu}
              />

              <PaymentInformation
                discountAmount={discountAmount}
                setDiscountAmount={setDiscountAmount}
                manualTotalAmount={manualTotalAmount}
                setManualTotalAmount={setManualTotalAmount}
                paymentMethod={paymentMethod}
                setPaymentMethod={setPaymentMethod}
                paymentStatus={paymentStatus}
                setPaymentStatus={setPaymentStatus}
                transactionId={transactionId}
                setTransactionId={setTransactionId}
              />
            </div>

            {/* Sidebar Summary */}
            <div className="w-full self-start lg:sticky lg:top-6">
              {/* Dining and pool BookingSummary props are disabled:
                  reservationTime={reservationTime}
                  poolSlot={poolSlot}
                  tableSize={tableSize}
              */}

              <BookingSummary
                sticky={false}
                bookingType={bookingType}
                roomType={roomType}
                needRoom={needRoom}
                adults={adults}
                checkInDate={checkInDate}
                checkOutDate={checkOutDate}
                calculatedNights={getNights()}
                getRoomCharges={getRoomCharges}
                getDiscount={() => Number(discountAmount) || 0}
                grandTotalAmount={grandTotalAmount}
                paymentMethod={paymentMethod}
                paymentStatus={paymentStatus}
                transactionId={transactionId}
                roomIds={roomIds}
                roomOptions={roomOptions}
                eventName={eventName}
                totalGuests={totalGuests}
                occasion={occasion}
                partyGuests={partyGuests}
                partyVenue={partyVenue}
                partyOccasion={partyOccasion}
                partyPricePerHead={partyPricePerHead}
                partySelectedMenu={partySelectedMenu}
                manualTotalAmount={manualTotalAmount}
                taxableAmount={taxableAmount}
                taxDetails={taxDetails}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 justify-end gap-3 border-t border-gray-100 bg-white px-5 py-4 sm:px-7">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleUpdateBooking}
            className="flex items-center gap-2 rounded-xl bg-[#0F2C23] px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#153a2f]"
          >
            <Save size={16} />
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}