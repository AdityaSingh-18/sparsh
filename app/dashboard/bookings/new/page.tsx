"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { showToast } from "../../../Component/ui/Toast";

import GuestInformation from "../../../Component/admin/bookings/GuestInformation";
import BookingDetails from "../../../Component/admin/bookings/BookingDetails";
import PaymentInformation from "../../../Component/admin/bookings/PaymentInformation";
import BookingSummary from "../../../Component/admin/bookings/BookingSummary";
import type { PartySelectedMenu } from "@/lib/partyBooking";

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

type BookingType = "Room Booking" | "Wedding & Event Booking" | "Party Booking";

// Disabled booking types preserved for future use.
// | "Dining Reservation"
// | "Pool Booking";

type AvailabilityResponse = {
  success: boolean;
  rooms?: RoomOption[];
  error?: string;
};

type IdentityUploadResponse = {
  success: boolean;
  url?: string;
  error?: string;
};

type CreateBookingResponse = {
  success: boolean;
  bookingId?: string;
  error?: string;
};

const getIndiaDate = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
};

const readJsonResponse = async <ResponseBody,>(
  response: Response,
): Promise<ResponseBody> => {
  const contentType = response.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
    const body = await response.text();

    console.error("Unexpected server response:", body);

    throw new Error(
      "The server returned an invalid response. Check the terminal for the API error.",
    );
  }
  return response.json() as Promise<ResponseBody>;
};

export default function NewBookingPage() {
  const router = useRouter();

  const [guestName, setGuestName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneCode, setPhoneCode] = useState("+91");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");
  const [idProofType, setIdProofType] = useState("");
  const [idProofNumber, setIdProofNumber] = useState("");
  const [idFile, setIdFile] = useState<File | null>(null);
  const [idFileName, setIdFileName] = useState("");
  const [idPreviewUrl, setIdPreviewUrl] = useState("");

  const [bookingType, setBookingType] = useState<BookingType>("Room Booking");
  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");
  const [needRoom, setNeedRoom] = useState(false);
  const [specialRequests, setSpecialRequests] = useState("");

  const [adults, setAdults] = useState(1);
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
  const [partySelectedMenu, setPartySelectedMenu] = useState<PartySelectedMenu>(
    {},
  );

  // Dining and pool state is disabled for now.
  // const [tableSize, setTableSize] = useState("");
  // const [reservationTime, setReservationTime] = useState("");
  // const [poolSlot, setPoolSlot] = useState("");

  const [manualTotalAmount, setManualTotalAmount] = useState("");
  const [discountAmount, setDiscountAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("Pending");
  const [transactionId, setTransactionId] = useState("");

  const [roomOptions, setRoomOptions] = useState<RoomOption[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const usesRooms =
    bookingType === "Room Booking" ||
    (bookingType !== "Party Booking" && needRoom);

  const selectedRooms = useMemo(
    () => roomOptions.filter((room) => roomIds.includes(String(room.id))),
    [roomIds, roomOptions],
  );

  const maximumAdults = useMemo(
    () =>
      selectedRooms.reduce(
        (total, room) => total + Math.max(Number(room.max_adults ?? 2) || 0, 0),
        0,
      ),
    [selectedRooms],
  );

  const maximumChildren = useMemo(
    () =>
      selectedRooms.reduce(
        (total, room) =>
          total + Math.max(Number(room.max_children ?? 0) || 0, 0),
        0,
      ),
    [selectedRooms],
  );

  useEffect(() => {
    if (!usesRooms) {
      setRoomIds([]);
      setRoomType("");
      setAdults(1);
      setChildren(0);
      setRoomOptions([]);
      return;
    }

    if (selectedRooms.length === 0) {
      setAdults(1);
      setChildren(0);
      return;
    }

    setAdults((current) =>
      Math.min(Math.max(current, 1), Math.max(maximumAdults, 1)),
    );

    setChildren((current) => Math.min(Math.max(current, 0), maximumChildren));
  }, [maximumAdults, maximumChildren, selectedRooms.length, usesRooms]);

  useEffect(() => {
    if (!usesRooms) return;

    if (!checkInDate || !checkOutDate) {
      setRoomOptions([]);
      setRoomIds([]);
      return;
    }

    const controller = new AbortController();

    const fetchAvailability = async () => {
      setIsSearching(true);

      try {
        const params = new URLSearchParams({
          in: checkInDate,
          out: checkOutDate,
        });

        const response = await fetch(
          `/api/rooms/availability?${params.toString()}`,
          {
            cache: "no-store",
            signal: controller.signal,
          },
        );

        const result = await readJsonResponse<AvailabilityResponse>(response);

        if (!response.ok || !result.success) {
          throw new Error(result.error || "Failed to fetch room availability.");
        }

        const rooms = Array.isArray(result.rooms) ? result.rooms : [];

        setRoomOptions(rooms);

        setRoomIds((currentIds) =>
          currentIds.filter((id) => {
            const room = rooms.find(
              (item: RoomOption) => String(item.id) === String(id),
            );

            return room && !room.isBooked && room.isOperational !== false;
          }),
        );
      } catch (error: any) {
        const isAbortError =
          error instanceof DOMException && error.name === "AbortError";

        if (!isAbortError) {
          console.error("Error fetching rooms:", error);
          setRoomOptions([]);
          setRoomIds([]);
          showToast(
            error instanceof Error
              ? error.message
              : "Unable to load available rooms",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    };

    void fetchAvailability();

    return () => controller.abort();
  }, [bookingType, checkInDate, checkOutDate, usesRooms]);

  useEffect(() => {
    return () => {
      if (idPreviewUrl) {
        URL.revokeObjectURL(idPreviewUrl);
      }
    };
  }, [idPreviewUrl]);

  const getNights = () => {
    if (!checkInDate || !checkOutDate) return 1;

    const difference =
      new Date(`${checkOutDate}T00:00:00`).getTime() -
      new Date(`${checkInDate}T00:00:00`).getTime();

    return difference > 0 ? difference / (1000 * 60 * 60 * 24) : 1;
  };

  const getRoomCharges = () => {
    const nightlyAmount = selectedRooms.reduce(
      (total, room) => total + Number(room.price || room.base_price || 0),
      0,
    );

    return nightlyAmount * getNights();
  };

  const getDiscount = () => Math.max(Number(discountAmount) || 0, 0);

  const getFinalCalculations = () => {
    const manualAmount = Math.max(Number(manualTotalAmount) || 0, 0);

    const partyAmount =
      bookingType === "Party Booking"
        ? Math.max(Number(partyGuests) || 0, 0) *
          Math.max(Number(partyPricePerHead) || 0, 0)
        : 0;

    const automaticBaseAmount =
      bookingType === "Party Booking"
        ? partyAmount
        : usesRooms
          ? getRoomCharges()
          : 0;

    const baseAmount = manualAmount > 0 ? manualAmount : automaticBaseAmount;

    const taxableAmount = Math.max(baseAmount - getDiscount(), 0);

    const percent = taxableAmount <= 0 ? 0 : taxableAmount > 5500 ? 12 : 5;

    const totalTax = (taxableAmount * percent) / 100;

    return {
      baseAmount,
      taxableAmount,
      taxDetails: {
        percent,
        cgst: totalTax / 2,
        sgst: totalTax / 2,
        totalTax,
      },
      grandTotal: taxableAmount + totalTax,
    };
  };

  const {
    baseAmount,
    taxableAmount,
    taxDetails,
    grandTotal: grandTotalAmount,
  } = getFinalCalculations();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];

    if (!allowedTypes.includes(file.type)) {
      showToast("Upload a JPG, PNG, WEBP or PDF document", "error");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast("Identity document must be smaller than 5 MB", "error");
      event.target.value = "";
      return;
    }

    if (idPreviewUrl) {
      URL.revokeObjectURL(idPreviewUrl);
    }

    setIdFile(file);
    setIdFileName(file.name);
    setIdPreviewUrl(URL.createObjectURL(file));
  };

  const clearIdentityFile = () => {
    if (idPreviewUrl) {
      URL.revokeObjectURL(idPreviewUrl);
    }

    setIdFile(null);
    setIdFileName("");
    setIdPreviewUrl("");
  };

  const validateForm = () => {
    if (
      !guestName.trim() ||
      !email.trim() ||
      !phoneNumber.trim() ||
      !bookingType ||
      !checkInDate
    ) {
      return "Complete all required guest and booking fields.";
    }

    if (
      (usesRooms || bookingType === "Wedding & Event Booking") &&
      !checkOutDate
    ) {
      return bookingType === "Wedding & Event Booking"
        ? "Select the event end date."
        : "Select the checkout date.";
    }

    if (usesRooms && roomIds.length === 0) {
      return "Select at least one available room.";
    }

    if (usesRooms && adults < 1) {
      return "At least one adult is required.";
    }

    if (usesRooms && adults > Math.max(maximumAdults, 1)) {
      return `The selected rooms allow a maximum of ${maximumAdults} adults.`;
    }

    if (usesRooms && children > maximumChildren) {
      return `The selected rooms allow a maximum of ${maximumChildren} children.`;
    }

    if (
      bookingType === "Wedding & Event Booking" &&
      (!occasion || !totalGuests)
    ) {
      return "Select an event venue and enter the expected guest count.";
    }

    if (checkInDate < getIndiaDate()) {
      if (bookingType === "Room Booking") {
        return "Arrival date cannot be in the past.";
      }

      if (bookingType === "Wedding & Event Booking") {
        return "Event start date cannot be in the past.";
      }

      return "Party date cannot be in the past.";
    }

    if (
      bookingType !== "Party Booking" &&
      checkOutDate &&
      checkOutDate < checkInDate
    ) {
      return bookingType === "Room Booking"
        ? "Departure date cannot be before the arrival date."
        : "Event end date cannot be before the event start date.";
    }

    if (bookingType === "Party Booking") {
      const guestCount = Number(partyGuests);

      if (!Number.isInteger(guestCount) || guestCount <= 0) {
        return "Enter a valid number of party guests.";
      }

      if (!partyVenue) {
        return "Select a party venue / area.";
      }

      if (!Number.isFinite(partyPricePerHead) || partyPricePerHead <= 0) {
        return "Party price per head could not be loaded. Check Party Menu Settings.";
      }
    }

    // Dining validation is disabled for now.
    // if (
    //   bookingType === "Dining Reservation" &&
    //   (!reservationTime || !totalGuests)
    // ) {
    //   return "Enter the dining time and guest count.";
    // }

    // Pool validation is disabled for now.
    // if (
    //   bookingType === "Pool Booking" &&
    //   (!poolSlot || !totalGuests)
    // ) {
    //   return "Select a pool slot and enter the guest count.";
    // }

    if (
      usesRooms &&
      checkOutDate &&
      new Date(`${checkOutDate}T00:00:00`) < new Date(`${checkInDate}T00:00:00`)
    ) {
      return "Checkout date cannot be before check-in date.";
    }

    return null;
  };

  const uploadIdentityDocument = async () => {
    if (!idFile) return "";

    const formData = new FormData();
    formData.append("file", idFile);

    const response = await fetch("/api/bookings/id-proof", {
      method: "POST",
      body: formData,
    });

    const result = await readJsonResponse<IdentityUploadResponse>(response);

    if (!response.ok || !result.success) {
      throw new Error(
        result.error || "Failed to upload the identity document.",
      );
    }

    return String(result.url || "");
  };

  const handleCreateBooking = async () => {
    const validationError = validateForm();

    if (validationError) {
      showToast(validationError);
      return;
    }

    setIsSubmitting(true);

    try {
      const uploadedIdentifyUrl = await uploadIdentityDocument();

      const payload = {
        guestName: guestName.trim(),
        email: email.trim(),
        phoneCode,
        phoneNumber: phoneNumber.trim(),
        address: address.trim(),
        idProofType,
        idProofNumber: idProofNumber.trim(),
        idProofFile: uploadedIdentifyUrl || null,

        bookingType,
        checkInDate,
        checkOutDate:
          bookingType === "Party Booking"
            ? checkInDate
            : usesRooms || bookingType === "Wedding & Event Booking"
              ? checkOutDate
              : checkInDate,
        needRoom: bookingType === "Party Booking" ? false : needRoom,
        specialRequests,

        roomsCount: roomIds.length,
        adultsCount: adults,
        childrenCount: children,
        roomType,
        roomIds,
        mealPlan,

        eventName,
        totalGuests,
        roomsRequired: roomIds.length,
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

        manualTotalAmount: Number(manualTotalAmount) || 0,
        discount: getDiscount(),
        paymentMethod,
        paymentStatus: paymentStatus || "Pending",
        transactionId,

        // The API recalculates these values from room prices,
        // dates, manual amount and discount.
        taxPercentage: taxDetails.percent,
        cgstAmount: taxDetails.cgst,
        sgstAmount: taxDetails.sgst,
        totalTaxAmount: taxDetails.totalTax,
        totalAmount: baseAmount,
        grandTotal: grandTotalAmount,
      };

      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await readJsonResponse<CreateBookingResponse>(response);

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to create booking.");
      }

      showToast(`Booking ${result.bookingId || ""} created successfully.`);
      router.push("/dashboard/bookings");
      router.refresh();
    } catch (error: any) {
      console.error(error);
      showToast(
        error instanceof Error
          ? error.message
          : "Something went wrong while creating the booking",
        "error",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard/bookings"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 shadow-sm transition-all hover:border-[#b89565] hover:text-[#b89565]"
            aria-label="Back to bookings"
          >
            <ArrowLeft size={19} />
          </Link>
          <div>
            <h1 className="font-serif text-3xl font-bold text-[#0F2C23]">
              Create New Booking
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-gray-500">
              <Link href="/dashboard" className="hover:text-[#b89565]">
                Dashboard
              </Link>
              <span>›</span>
              <Link href="/dashboard/bookings" className="hover:text-[#b89565]">
                Bookings
              </Link>
              <span>›</span>
              <span className="font-medium text-gray-700">New Booking</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_390px]">
        <div className="min-w-0">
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
            handleFileChange={handleFileChange}
            previewUrl={idPreviewUrl}
            previewMimeType={idFile?.type}
            onClearFile={clearIdentityFile}
          />

          {/* Dining and pool BookingDetails props are disabled for now:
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
            isSearching={isSearching}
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

          <div className="flex flex-col-reverse gap-3 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-end">
            <Link
              href="/dashboard/bookings"
              className="flex w-full items-center justify-center rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 sm:w-auto"
            >
              Cancel
            </Link>

            <button
              type="button"
              onClick={handleCreateBooking}
              disabled={isSubmitting || isSearching}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F2C23] px-7 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Creating Booking...
                </>
              ) : (
                "Create Booking"
              )}
            </button>
          </div>
        </div>

        {/* Dining and pool BookingSummary props are disabled for now:
            reservationTime={reservationTime}
            poolSlot={poolSlot}
            tableSize={tableSize}
        */}

        <BookingSummary
          bookingType={bookingType}
          roomType={roomType}
          needRoom={needRoom}
          adults={adults}
          children={children}
          checkInDate={checkInDate}
          checkOutDate={checkOutDate}
          calculatedNights={getNights()}
          getRoomCharges={getRoomCharges}
          getDiscount={getDiscount}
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
  );
}