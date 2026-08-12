"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import {
  AlertCircle,
  BedDouble,
  Briefcase,
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Home,
  Loader2,
  Maximize,
  MessageCircle,
  QrCode,
  Star,
  Tv,
  Users,
  Waves,
  Wifi,
  Wind,
  X,
} from "lucide-react";

const INITIAL_BOOKING_FORM = {
  guestName: "",
  email: "",
  phoneNumber: "",
  checkInDate: "",
  checkOutDate: "",
};

const getIndiaDateValue = () => {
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

const parseDateValue = (value: string) => {
  if (!value) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) {
    return null;
  }

  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
};

const toDateValue = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatPickerDate = (value: string) => {
  const date = parseDateValue(value);

  if (!date) {
    return "Select date";
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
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

function BookingDatePicker({
  value,
  min,
  onChange,
  align = "left",
}: {
  value: string;
  min: string;
  onChange: (value: string) => void;
  align?: "left" | "right";
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedDate = parseDateValue(value);

  const minimumDate =
    parseDateValue(min) || parseDateValue(getIndiaDateValue()) || new Date();

  const fallbackDate = selectedDate || minimumDate;

  const [isOpen, setIsOpen] = useState(false);

  const [viewDate, setViewDate] = useState(
    new Date(fallbackDate.getFullYear(), fallbackDate.getMonth(), 1),
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);

      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  useEffect(() => {
    const nextDate = parseDateValue(value) || parseDateValue(min);

    if (!nextDate) {
      return;
    }

    setViewDate(new Date(nextDate.getFullYear(), nextDate.getMonth(), 1));
  }, [value, min]);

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

  const minimumMonth = new Date(
    minimumDate.getFullYear(),
    minimumDate.getMonth(),
    1,
  );

  const canGoPrevious = viewDate.getTime() > minimumMonth.getTime();

  const isDisabled = (date: Date) => {
    const normalized = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    );

    return normalized.getTime() < minimumDate.getTime();
  };

  const changeMonth = (offset: number) => {
    setViewDate(
      (previous) =>
        new Date(previous.getFullYear(), previous.getMonth() + offset, 1),
    );
  };

  const quickDateValue = toDateValue(minimumDate);

  const todayValue = getIndiaDateValue();

  return (
    <div ref={containerRef} className={`relative min-w-0 ${isOpen ? "z-[200]" : "z-40"}`}>
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        className={`flex w-full items-center gap-3 rounded-xl border bg-white px-3.5 py-3 text-left transition-all ${
          isOpen
            ? "border-[#b89565] ring-2 ring-[#b89565]/10"
            : "border-gray-200 hover:border-[#b89565]/70 hover:bg-[#fffdf9]"
        }`}
        aria-expanded={isOpen}
        aria-label="Select booking date"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#f8f3eb] text-[#b89565]">
          <CalendarDays size={17} />
        </span>

        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-[#334155]">
          {formatPickerDate(value)}
        </span>

        <ChevronDown
          size={16}
          className={`shrink-0 text-gray-400 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          className={`absolute top-full z-[150] mt-2 w-[300px] max-w-[calc(100vw-2.5rem)] rounded-2xl border border-gray-100 bg-white p-4 shadow-2xl ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              disabled={!canGoPrevious}
              onClick={() => changeMonth(-1)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:bg-gray-50 hover:text-[#0F2C23] disabled:cursor-not-allowed disabled:opacity-30"
              aria-label="Previous month"
            >
              <ChevronLeft size={17} />
            </button>

            <div className="text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gray-400">
                Select Date
              </p>

              <p className="mt-0.5 text-sm font-bold text-[#0F2C23]">
                {monthLabel(viewDate)}
              </p>
            </div>

            <button
              type="button"
              onClick={() => changeMonth(1)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:bg-gray-50 hover:text-[#0F2C23]"
              aria-label="Next month"
            >
              <ChevronRight size={17} />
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

          <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
            <button
              type="button"
              onClick={() => {
                onChange("");
                setIsOpen(false);
              }}
              className="text-xs font-semibold text-gray-400 transition-colors hover:text-red-500"
            >
              Clear
            </button>

            <button
              type="button"
              onClick={() => {
                onChange(quickDateValue);

                setViewDate(
                  new Date(
                    minimumDate.getFullYear(),
                    minimumDate.getMonth(),
                    1,
                  ),
                );

                setIsOpen(false);
              }}
              className="text-xs font-bold text-[#0F2C23] transition-colors hover:text-[#b89565]"
            >
              {quickDateValue === todayValue ? "Today" : "Check-in Date"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function RoomDetail() {
  const params = useParams();
  const roomSlugFromUrl = params?.slug || params?.id;

  const [activeTab, setActiveTab] = useState("Overview");
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [roomData, setRoomData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalImageIndex, setModalImageIndex] = useState(0);

  // Booking Flow States
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingStep, setBookingStep] = useState(1);
  const [generatedBookingId, setGeneratedBookingId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 🔥 Room Availability States
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [isRoomAvailable, setIsRoomAvailable] = useState<boolean | null>(null);
  const [availabilityError, setAvailabilityError] = useState("");
  const [confirmedGrandTotal, setConfirmedGrandTotal] = useState<number | null>(
    null,
  );

  const [bookingForm, setBookingForm] = useState({
    ...INITIAL_BOOKING_FORM,
  });

  const adminWhatsAppNumber = "918432550503";
  const todayValue = getIndiaDateValue();

  const resetBookingModal = () => {
    setBookingStep(1);
    setGeneratedBookingId("");
    setIsSubmitting(false);
    setIsCheckingAvailability(false);
    setIsRoomAvailable(null);
    setAvailabilityError("");
    setConfirmedGrandTotal(null);
    setBookingForm({
      ...INITIAL_BOOKING_FORM,
    });
  };

  const openBookingModal = () => {
    resetBookingModal();
    setIsBookingModalOpen(true);
  };

  const closeBookingModal = () => {
    if (isSubmitting) {
      return;
    }

    setIsBookingModalOpen(false);
    resetBookingModal();
  };

  // 1. Fetch Room Details
  useEffect(() => {
    if (!roomSlugFromUrl) return;

    setActiveImageIndex(0);
    setModalImageIndex(0);
    setIsModalOpen(false);

    const fetchRoomDetail = async () => {
      setIsLoading(true);

      try {
        const res = await fetch(`/api/public/rooms/${roomSlugFromUrl}`, {
          cache: "no-store",
        });

        const data = await res.json();

        if (!res.ok || !data.success || !data.room) {
          setRoomData(null);
          return;
        }

        setRoomData(data.room);
      } catch (error) {
        console.error("Failed to fetch room details:", error);

        setRoomData(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRoomDetail();
  }, [roomSlugFromUrl]);

  // RoomDetail.tsx mein ye wala useEffect use kar
  useEffect(() => {
    const checkAvailability = async () => {
      if (!bookingForm.checkInDate || !bookingForm.checkOutDate || !roomData) {
        setIsRoomAvailable(null);
        setAvailabilityError("");
        return;
      }

      setIsCheckingAvailability(true);
      setAvailabilityError("");

      try {
        const url =
          `/api/public/rooms/availability` +
          `?in=${encodeURIComponent(bookingForm.checkInDate)}` +
          `&out=${encodeURIComponent(bookingForm.checkOutDate)}`;

        const res = await fetch(url, {
          cache: "no-store",
        });

        const data = await res.json();

        if (!res.ok || !data.success || !Array.isArray(data.rooms)) {
          setIsRoomAvailable(null);
          setAvailabilityError(
            data.error || "Unable to check availability. Please try again.",
          );
          return;
        }

        const currentRoom = data.rooms.find(
          (room: any) => String(room.id) === String(roomData.id),
        );

        if (!currentRoom) {
          setIsRoomAvailable(null);
          setAvailabilityError(
            "Unable to check availability. Please try again.",
          );
          return;
        }

        setAvailabilityError("");
        setIsRoomAvailable(!Boolean(currentRoom.isBooked));
      } catch (error) {
        console.error("Failed to check room availability:", error);

        setIsRoomAvailable(null);
        setAvailabilityError("Unable to check availability. Please try again.");
      } finally {
        setIsCheckingAvailability(false);
      }
    };

    checkAvailability();
  }, [bookingForm.checkInDate, bookingForm.checkOutDate, roomData]);

  useEffect(() => {
    if (
      bookingForm.checkInDate &&
      bookingForm.checkOutDate &&
      bookingForm.checkOutDate < bookingForm.checkInDate
    ) {
      setBookingForm((previous) => ({
        ...previous,
        checkOutDate: "",
      }));

      setIsRoomAvailable(null);
      setAvailabilityError("");
    }
  }, [bookingForm.checkInDate, bookingForm.checkOutDate]);

  // 3. AMOUNT CALCULATION
  const calculateCosts = () => {
    if (
      !bookingForm.checkInDate ||
      !bookingForm.checkOutDate ||
      !roomData ||
      isRoomAvailable !== true
    ) {
      return {
        nights: 0,
        grandTotal: 0,
        taxDetails: { percent: 0, cgst: 0, sgst: 0, totalTax: 0 },
        baseAmount: 0,
      };
    }

    const inDate = parseDateValue(bookingForm.checkInDate);

    const outDate = parseDateValue(bookingForm.checkOutDate);

    if (!inDate || !outDate) {
      return {
        nights: 0,
        grandTotal: 0,
        taxDetails: {
          percent: 0,
          cgst: 0,
          sgst: 0,
          totalTax: 0,
        },
        baseAmount: 0,
      };
    }

    const diff = outDate.getTime() - inDate.getTime();

    let nights = 0;
    if (diff === 0) nights = 1;
    else if (diff > 0) nights = Math.round(diff / (1000 * 3600 * 24));

    if (nights <= 0)
      return {
        nights: 0,
        grandTotal: 0,
        taxDetails: { percent: 0, cgst: 0, sgst: 0, totalTax: 0 },
        baseAmount: 0,
      };

    const safePrice = Number(String(roomData.price).replace(/,/g, "")) || 0;
    const baseAmount = safePrice * nights;

    const taxPercent = baseAmount > 5500 ? 12 : 5;
    const totalTax = (baseAmount * taxPercent) / 100;
    const halfTax = totalTax / 2;
    const grandTotal = baseAmount + totalTax;

    return {
      nights,
      grandTotal,
      taxDetails: {
        percent: taxPercent,
        cgst: halfTax,
        sgst: halfTax,
        totalTax,
      },
      baseAmount,
    };
  };

  const { nights, grandTotal, taxDetails, baseAmount } = calculateCosts();

  // 4. SUBMIT BOOKING
  // 4. SUBMIT BOOKING (Is function ko replace kar)
  const handleBookNow = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!roomData || !bookingForm.checkInDate || !bookingForm.checkOutDate) {
      toast.error("Please select valid booking dates.");
      return;
    }

    setIsSubmitting(true);

    try {
      const checkRes = await fetch(
        `/api/public/rooms/availability?in=${encodeURIComponent(
          bookingForm.checkInDate,
        )}&out=${encodeURIComponent(bookingForm.checkOutDate)}`,
        {
          cache: "no-store",
        },
      );

      const checkData = await checkRes.json();

      if (
        !checkRes.ok ||
        !checkData.success ||
        !Array.isArray(checkData.rooms)
      ) {
        throw new Error(
          checkData.error || "Could not verify room availability.",
        );
      }

      const currentRoom = checkData.rooms.find(
        (room: any) => String(room.id) === String(roomData.id),
      );

      if (!currentRoom) {
        toast.error("This room is currently unavailable.");
        return;
      }

      if (currentRoom.isBooked) {
        toast.error("Sorry! This room has been booked for these dates.");
        return;
      }

      const payload = {
        guestName: bookingForm.guestName,
        email: bookingForm.email,
        phoneCode: "+91",
        phoneNumber: bookingForm.phoneNumber,
        bookingType: "Room Booking",
        checkInDate: bookingForm.checkInDate,
        checkOutDate: bookingForm.checkOutDate,
        needRoom: true,
        roomsCount: 1,
        adultsCount: roomData.max_adults || 2,
        childrenCount: roomData.max_children || 0,
        roomType: roomData.room_type,
        roomIds: [roomData.id],
        paymentMethod: "Manual (WhatsApp)",
        paymentStatus: "Pending",
        transactionId: "",
      };

      const response = await fetch("/api/public/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to submit booking request.");
      }

      toast.success("Request Submitted! Please complete the payment.", {
        duration: 3000,
      });

      const backendGrandTotal = Number(data.financials?.grandTotal);

      if (!Number.isFinite(backendGrandTotal)) {
        throw new Error("Invalid booking total received from server.");
      }

      setGeneratedBookingId(data.bookingId);
      setConfirmedGrandTotal(backendGrandTotal);
      setBookingStep(2);
    } catch (error: any) {
      console.error("Booking error:", error);

      toast.error(
        error.message || "Unable to submit booking. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const openModal = (index: number) => {
    setModalImageIndex(index);
    setIsModalOpen(true);
  };
  const closeModal = () => setIsModalOpen(false);
  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setModalImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };
  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setModalImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  if (isLoading)
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FCFAF5]">
        <Loader2 size={48} className="animate-spin text-[#b89565] mb-4" />
        <p className="text-[#0F2C23] font-serif text-lg">
          Loading Sanctuary...
        </p>
      </div>
    );
  if (!roomData)
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FCFAF5]">
        <p className="text-xl font-serif text-red-500">Room Not Found!</p>
      </div>
    );

  const images = [
    roomData.cover_image ||
      "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1920&q=80",
    ...(roomData.gallery || []),
  ];
  const highlights = [
    { icon: Users, label: `Up to ${roomData.max_adults || 2} Adults` },
    { icon: Maximize, label: roomData.sqft || "N/A Sqft" },
    {
      icon: Home,
      label:
        Number(roomData.floor) === 0
          ? "Ground Floor"
          : roomData.floor || "N/A Floor",
    },
    { icon: BedDouble, label: roomData.room_type || "Luxury" },
  ];
  const getAmenityIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes("pool")) return Waves;
    if (n.includes("wi-fi") || n.includes("wifi")) return Wifi;
    if (n.includes("kettle") || n.includes("coffee") || n.includes("tea"))
      return Coffee;
    if (n.includes("tv")) return Tv;
    if (n.includes("air") || n.includes("ac")) return Wind;
    if (n.includes("balcony")) return Maximize;
    if (n.includes("service")) return Briefcase;
    return Home;
  };
  const dynamicAmenities = (roomData.amenities || []).map(
    (amenity: string) => ({ icon: getAmenityIcon(amenity), label: amenity }),
  );
  const dynamicPolicies = roomData.policies
    ? roomData.policies.split("\n").filter((p: string) => p.trim() !== "")
    : [
        "Standard check-in execution is cataloged from 2:00 PM.",
        "Standard check-out parameters must conclude by 11:00 AM.",
      ];
  const reviewStats = [
    { stars: 5, percentage: 85 },
    { stars: 4, percentage: 10 },
    { stars: 3, percentage: 3 },
    { stars: 2, percentage: 1 },
    { stars: 1, percentage: 1 },
  ];
  const tabs = ["Overview", "Amenities", "Gallery", "Reviews", "Policies"];

  return (
    <div className="min-h-screen bg-[#FCFAF5] font-sans select-none pb-20">
      <Toaster />
      <div className="relative w-full h-[55vh] md:h-[65vh] min-h-[400px] bg-[#0F2C23] overflow-hidden">
        <Image
          src={images[0]}
          alt={roomData.room_name}
          fill
          priority
          className="object-cover opacity-60 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#FCFAF5] via-[#0F2C23]/40 to-[#0F2C23]/80" />
        <div className="absolute inset-0 flex flex-col justify-end max-w-7xl mx-auto px-4 md:px-8 pb-12 z-10">
          <div className="max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border text-xs font-semibold tracking-[0.2em] text-[#b89565] uppercase">
              ✨ Sanctuary Activated
            </span>
            <h2 className="text-4xl md:text-6xl font-serif text-white tracking-tight">
              {roomData.room_name}
            </h2>
          </div>
        </div>
      </div>

      <div className="py-12 md:py-20 max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex flex-col lg:flex-row lg:justify-between lg:items-end mb-10 gap-6 border-b border-[#0F2C23]/5 pb-8">
          <div>
            <span className="text-[#b89565] font-semibold tracking-[0.25em] text-xs uppercase block mb-3">
              {roomData.room_type}
            </span>
            <h1 className="text-3xl md:text-5xl font-serif text-[#0F2C23] mb-4">
              {roomData.room_name}
            </h1>
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-2xl md:text-3xl font-serif text-[#0F2C23] font-bold">
                ₹{Number(roomData.price).toLocaleString("en-IN")}
              </span>
              <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
                / night
              </span>
            </div>
          </div>
          <button
            onClick={openBookingModal}
            className="px-8 py-4 bg-[#0F2C23] text-white text-xs font-bold tracking-[0.2em] uppercase rounded-xl shadow-xl flex items-center gap-3 hover:bg-[#b89565] transition-colors"
          >
            <CalendarCheck2 size={14} className="text-[#b89565]" />
            <span>Book Accommodations</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
          <div className="lg:col-span-9 space-y-4">
            <div className="relative w-full aspect-video lg:h-[500px] rounded-2xl overflow-hidden border border-[#0F2C23]/5">
              <Image
                src={images[activeImageIndex]}
                alt="Showcase"
                fill
                className="object-cover transition-all duration-700"
              />
            </div>
            <div className="grid grid-cols-4 gap-3">
              {images.map((img: string, idx: number) => (
                <div
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative aspect-[4/3] rounded-xl overflow-hidden cursor-pointer border ${activeImageIndex === idx ? "border-[#b89565]" : "opacity-50"}`}
                >
                  <Image src={img} alt="Thumb" fill className="object-cover" />
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-3 bg-white border rounded-2xl p-6 flex flex-col justify-center shadow-sm">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest block border-b pb-4 mb-6">
              Spatial Specification
            </span>
            <div className="space-y-6">
              {highlights.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div key={idx} className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#FCFAF5] flex items-center justify-center text-[#b89565]">
                      <Icon size={16} />
                    </div>
                    <span className="text-xs font-semibold text-[#0F2C23]">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="border-b mb-10 sticky top-0 bg-[#FCFAF5]/90 backdrop-blur-md z-40 flex overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-4 px-6 text-xs font-semibold tracking-[0.2em] uppercase relative ${activeTab === tab ? "text-[#b89565]" : "text-gray-400"}`}
            >
              {tab}
              {activeTab === tab && (
                <span className="absolute bottom-0 left-0 w-full h-[1.5px] bg-[#b89565]" />
              )}
            </button>
          ))}
        </div>

        <div className="min-h-[250px] max-w-4xl">
          {activeTab === "Overview" && (
            <section>
              <h2 className="text-2xl font-serif text-[#0F2C23] mb-4">
                The Architectural Vision
              </h2>
              <div
                className="text-gray-600 font-light leading-relaxed text-sm md:text-base prose max-w-none"
                dangerouslySetInnerHTML={{
                  __html: roomData.description || "No description provided.",
                }}
              />
            </section>
          )}
          {activeTab === "Amenities" && (
            <section>
              <h2 className="text-2xl font-serif text-[#0F2C23] mb-6">
                Included In-Villa Comforts
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {dynamicAmenities.map((item: any, idx: number) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={idx}
                      className="flex items-center gap-3 text-[#3a4440]"
                    >
                      <Icon size={16} className="text-[#b89565]" />
                      <span>{item.label}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
          {activeTab === "Gallery" && (
            <section>
              <h2 className="text-2xl font-serif text-[#0F2C23] mb-6">
                Full Spatial Portfolio
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {images.map((img: string, idx: number) => (
                  <div
                    key={idx}
                    onClick={() => openModal(idx)}
                    className="relative aspect-video rounded-xl overflow-hidden border cursor-pointer hover:opacity-90 transition-opacity shadow-sm"
                  >
                    <Image
                      src={img}
                      alt="Gallery"
                      fill
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </section>
          )}
          {activeTab === "Reviews" && (
            <section>
              <h2 className="text-2xl font-serif text-[#0F2C23] mb-6">
                Guest Experience Metrics
              </h2>
              <div className="flex flex-col md:flex-row items-center gap-8 bg-white border rounded-2xl p-6 md:p-10 shadow-sm">
                <div className="text-center">
                  <span className="text-6xl font-serif text-[#0F2C23] font-bold">
                    4.9
                  </span>
                  <div className="flex text-[#b89565] my-3 gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={15} fill="currentColor" />
                    ))}
                  </div>
                </div>
                <div className="flex-1 w-full space-y-3.5">
                  {reviewStats.map((stat) => (
                    <div
                      key={stat.stars}
                      className="flex items-center gap-4 text-xs text-gray-500"
                    >
                      <span className="w-8 font-semibold">
                        {stat.stars} Stars
                      </span>
                      <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#0F2C23]"
                          style={{ width: `${stat.percentage}%` }}
                        />
                      </div>
                      <span className="w-8 text-right">{stat.percentage}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
          {activeTab === "Policies" && (
            <section>
              <h2 className="text-2xl font-serif text-[#0F2C23] mb-6">
                Estate House Guidelines
              </h2>
              <div className="bg-white border rounded-2xl p-6 md:p-8 space-y-4 shadow-sm">
                {dynamicPolicies.map((policy: string, idx: number) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 text-sm text-gray-600"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#b89565] mt-2 shrink-0" />
                    <p>{policy}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-sm"
          onClick={closeModal}
        >
          <button
            onClick={closeModal}
            className="absolute top-6 right-6 text-white hover:text-[#b89565] transition-colors z-50 p-2"
          >
            <X size={36} />
          </button>
          <button
            onClick={prevImage}
            className="absolute left-4 md:left-10 text-white hover:text-[#b89565] bg-white/10 hover:bg-white/20 p-3 rounded-full transition-all z-50"
          >
            <ChevronLeft size={32} />
          </button>
          <div
            className="relative w-full max-w-5xl md:max-w-6xl aspect-video mx-4 md:mx-20"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={images[modalImageIndex]}
              alt="Expanded Gallery View"
              fill
              className="object-contain"
            />
          </div>
          <button
            onClick={nextImage}
            className="absolute right-4 md:right-10 text-white hover:text-[#b89565] bg-white/10 hover:bg-white/20 p-3 rounded-full transition-all z-50"
          >
            <ChevronRight size={32} />
          </button>
        </div>
      )}

      {isBookingModalOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isSubmitting) {
              closeBookingModal();
            }
          }}
        >
          <div className="flex max-h-[94vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl animate-in fade-in zoom-in duration-200 sm:rounded-3xl">
            <div className="relative shrink-0 overflow-hidden bg-[#0F2C23] px-5 py-5 sm:px-7">
              <div className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full border-[28px] border-white/5" />

              <div className="relative flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#d6bd93]">
                    {bookingStep === 1 ? "Room Reservation" : "Booking Created"}
                  </p>

                  <h3 className="mt-1 truncate font-serif text-xl font-bold text-white sm:text-2xl">
                    {bookingStep === 1
                      ? "Reserve Your Stay"
                      : "Complete Payment"}
                  </h3>

                  <p className="mt-1 truncate text-xs text-white/55">
                    {roomData.room_name}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeBookingModal}
                  disabled={isSubmitting}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white transition-colors hover:bg-white/20 hover:text-white/80 disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label="Close booking modal"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto bg-[#f8faf9]">
              {bookingStep === 1 ? (
                <form onSubmit={handleBookNow} className="space-y-5 p-4 sm:p-6">
                  <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
                    <div className="mb-4">
                      <h4 className="font-bold text-[#0F2C23]">
                        Select your stay
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
                          Check-in
                        </label>

                        <BookingDatePicker
                          value={bookingForm.checkInDate}
                          min={todayValue}
                          onChange={(value) => {
                            setBookingForm((previous) => ({
                              ...previous,
                              checkInDate: value,
                              checkOutDate:
                                previous.checkOutDate &&
                                value &&
                                previous.checkOutDate < value
                                  ? ""
                                  : previous.checkOutDate,
                            }));

                            setIsRoomAvailable(null);
                            setAvailabilityError("");
                          }}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
                          Check-out
                        </label>

                        <BookingDatePicker
                          value={bookingForm.checkOutDate}
                          min={bookingForm.checkInDate || todayValue}
                          align="right"
                          onChange={(value) => {
                            setBookingForm((previous) => ({
                              ...previous,
                              checkOutDate: value,
                            }));

                            setIsRoomAvailable(null);
                            setAvailabilityError("");
                          }}
                        />
                      </div>
                    </div>

                    {bookingForm.checkInDate && bookingForm.checkOutDate && (
                      <div className="mt-4">
                        {isCheckingAvailability ? (
                          <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-500">
                            <Loader2 size={16} className="animate-spin" />
                            Checking room availability...
                          </div>
                        ) : isRoomAvailable === false ? (
                          <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
                            <AlertCircle
                              size={17}
                              className="mt-0.5 shrink-0"
                            />
                            This room is already booked for the selected dates.
                          </div>
                        ) : isRoomAvailable === true ? (
                          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                            <CheckCircle2
                              size={17}
                              className="mt-0.5 shrink-0"
                            />
                            Room is available for the selected dates.
                          </div>
                        ) : availabilityError ? (
                          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700">
                            <AlertCircle
                              size={17}
                              className="mt-0.5 shrink-0"
                            />
                            {availabilityError}
                          </div>
                        ) : null}
                      </div>
                    )}
                  </section>

                  <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
                    <div className="mb-4">
                      <h4 className="font-bold text-[#0F2C23]">
                        Guest details
                      </h4>

                      <p className="mt-0.5 text-xs text-gray-400">
                        Enter the contact details for this reservation.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
                          Full Name
                        </label>

                        <input
                          type="text"
                          required
                          placeholder="John Doe"
                          value={bookingForm.guestName}
                          onChange={(event) =>
                            setBookingForm((previous) => ({
                              ...previous,
                              guestName: event.target.value,
                            }))
                          }
                          className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-sm text-gray-700 outline-none transition-colors placeholder:text-gray-300 focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
                            Email
                          </label>

                          <input
                            type="email"
                            required
                            placeholder="john@example.com"
                            value={bookingForm.email}
                            onChange={(event) =>
                              setBookingForm((previous) => ({
                                ...previous,
                                email: event.target.value,
                              }))
                            }
                            className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-sm text-gray-700 outline-none transition-colors placeholder:text-gray-300 focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
                            Phone Number
                          </label>

                          <input
                            type="tel"
                            required
                            inputMode="numeric"
                            placeholder="9876543210"
                            maxLength={10}
                            value={bookingForm.phoneNumber}
                            onChange={(event) =>
                              setBookingForm((previous) => ({
                                ...previous,
                                phoneNumber: event.target.value.replace(
                                  /\D/g,
                                  "",
                                ),
                              }))
                            }
                            className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-sm text-gray-700 outline-none transition-colors placeholder:text-gray-300 focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
                          />
                        </div>
                      </div>
                    </div>
                  </section>

                  {nights > 0 && isRoomAvailable === true && (
                    <section className="rounded-2xl border border-[#e8e2d2] bg-[#fcfaf5] p-4 sm:p-5">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#9a815e]">
                            Stay Summary
                          </p>

                          <p className="mt-1 text-sm font-semibold text-[#0F2C23]">
                            {nights} night
                            {nights === 1 ? "" : "s"}
                          </p>
                        </div>

                        <CalendarCheck2 size={22} className="text-[#b89565]" />
                      </div>

                      <div className="mt-4 space-y-2 border-t border-[#e8e2d2] pt-4">
                        <div className="flex justify-between gap-4 text-sm text-gray-600">
                          <span>Room charges</span>

                          <span className="font-semibold">
                            ₹{baseAmount.toLocaleString("en-IN")}
                          </span>
                        </div>

                        <div className="flex justify-between gap-4 text-sm text-gray-600">
                          <span>
                            Taxes & Fees ({taxDetails.percent}
                            %)
                          </span>

                          <span className="font-semibold">
                            ₹{taxDetails.totalTax.toFixed(0)}
                          </span>
                        </div>

                        <div className="flex justify-between gap-4 border-t border-[#e8e2d2] pt-3 text-lg font-bold text-[#0F2C23]">
                          <span>Total</span>

                          <span>₹{grandTotal.toLocaleString("en-IN")}</span>
                        </div>
                      </div>
                    </section>
                  )}

                  <button
                    type="submit"
                    disabled={
                      isSubmitting ||
                      nights <= 0 ||
                      isRoomAvailable !== true ||
                      isCheckingAvailability
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F2C23] px-5 py-3.5 text-sm font-bold uppercase tracking-[0.12em] text-white shadow-lg transition-colors hover:bg-[#b89565] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="animate-spin" size={19} />
                        Creating Booking...
                      </>
                    ) : (
                      "Continue to Payment"
                    )}
                  </button>
                </form>
              ) : (
                <div className="flex flex-col items-center space-y-6 p-6 text-center sm:p-8">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <CheckCircle2 size={27} />
                  </div>

                  <div>
                    <h4 className="font-serif text-2xl font-bold text-[#0F2C23]">
                      Booking request saved
                    </h4>

                    <p className="mt-2 text-sm text-gray-500">
                      Booking ID:{" "}
                      <strong className="text-[#0F2C23]">
                        {generatedBookingId}
                      </strong>
                    </p>
                  </div>

                  <div className="flex w-full flex-col items-center rounded-2xl border-2 border-dashed border-[#b89565]/60 bg-[#FCFAF5] p-6">
                    <QrCode
                      size={92}
                      className="mb-4 text-[#0F2C23] opacity-70"
                    />

                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400">
                      Scan to Pay
                    </p>

                    <p className="mt-1 font-serif text-3xl font-bold text-[#0F2C23]">
                      ₹
                      {(confirmedGrandTotal ?? grandTotal).toLocaleString(
                        "en-IN",
                      )}
                    </p>
                  </div>

                  <p className="px-2 text-xs leading-5 text-gray-500">
                    After payment, send the screenshot and Transaction ID on
                    WhatsApp to confirm your room.
                  </p>

                  <a
                    href={`https://wa.me/${adminWhatsAppNumber}?text=Hello%20Admin,%20I%20have%20made%20the%20payment%20for%20Booking%20ID:%20${generatedBookingId}.%20Here%20is%20my%20screenshot%20and%20Transaction%20ID:`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 text-sm font-bold uppercase tracking-wider text-white shadow-lg transition-colors hover:bg-[#128C7E]"
                  >
                    <MessageCircle size={19} />
                    Send Payment Screenshot
                  </a>

                  <button
                    type="button"
                    onClick={closeBookingModal}
                    className="text-xs font-semibold text-gray-400 underline underline-offset-4 transition-colors hover:text-[#0F2C23]"
                  >
                    I will do it later
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}