"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import * as XLSX from "xlsx";
import { showToast } from "../../Component/ui/Toast";

import {
  CalendarDays,
  CheckSquare,
  Clock,
  XCircle,
  IndianRupee,
  Plus,
  BedDouble,
  PartyPopper,
  HandPlatter,
  WavesLadder,
  AlertTriangle,
  Loader2,
  X,
} from "lucide-react";

import BookingsTable from "../../Component/admin/bookings/BookingsTable";
import EditBookingModal from "../../Component/admin/bookings/EditBookingModal";
import ViewBookingModal from "../../Component/admin/bookings/ViewBookingModal";
import DeleteBookingModal from "../../Component/admin/bookings/DeleteBookingModal";

import { useDashboardAccess } from "@/lib/auth/DashboardAccessContext";

const normalizeFloor = (value: unknown) => {
  if (value === null || value === undefined || String(value).trim() === "") {
    return "—";
  }

  const floor = String(value).trim().toLowerCase();

  if (floor === "0") {
    return "Ground";
  }

  if (floor === "1") {
    return "1st Floor";
  }

  if (floor === "2") {
    return "2nd Floor";
  }

  if (floor === "3") {
    return "3rd Floor";
  }

  return String(value).trim();
};

const getToday = () => {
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

const toIndiaDateValue = (value: unknown) => {
  if (!value) return "";

  const textValue = String(value);

  if (/^\d{4}-\d{2}-\d{2}/.test(textValue)) {
    return textValue.slice(0, 10);
  }

  const parsedDate = value instanceof Date ? value : new Date(textValue);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(parsedDate);

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
};

type QuickDateFilter =
  | "none"
  | "bookedToday"
  | "checkInToday"
  | "checkOutToday";

type BookingStatus = "Booked" | "Checked In" | "Checked Out";

export default function BookingsPage() {
  const { can } = useDashboardAccess();

  const canAdd = can("bookings", "add");
  const canEdit = can("bookings", "edit");
  const canDelete = can("bookings", "delete");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [bookingToDelete, setBookingToDelete] = useState<any>(null);
  const [isDeletingBooking, setIsDeletingBooking] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState<number | null>(null);
  const [checkoutBookingId, setCheckoutBookingId] = useState<number | null>(
    null,
  );

  const [lateCheckInBookingId, setLateCheckInBookingId] = useState<
    number | null
  >(null);

  const [dbBookings, setDbBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [bookingFilter, setBookingFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [sortBy, setSortBy] = useState("latestBooking");
  const [fromDate, setFromDate] = useState("");
  const today = getToday();
  const [toDate, setToDate] = useState(today);
  const [quickDateFilter, setQuickDateFilter] =
    useState<QuickDateFilter>("none");
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [stats, setStats] = useState({
    totalBookings: 0,
    paid: 0,
    pending: 0,
    cancelled: 0,
    totalRevenue: 0,
  });

  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 20,
    totalItems: 0,
    totalPages: 0,
  });

  useEffect(() => {
    const activeConfirmationId = checkoutBookingId ?? lateCheckInBookingId;

    if (activeConfirmationId === null) {
      return;
    }

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && updatingStatusId !== activeConfirmationId) {
        setCheckoutBookingId(null);

        setLateCheckInBookingId(null);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener("keydown", handleEscape);
    };
  }, [checkoutBookingId, lateCheckInBookingId, updatingStatusId]);

  const handleDownloadExcel = async () => {
    try {
      const params = new URLSearchParams({
        bookingType: bookingFilter,
        paymentStatus: paymentFilter,
      });

      if (debouncedSearch) {
        params.set("search", debouncedSearch);
      }

      params.set("sortBy", sortBy);

      if (fromDate) {
        params.set("fromDate", fromDate);
      }

      if (toDate) {
        params.set("toDate", toDate);
      }

      const res = await fetch(`/api/bookings/export?${params.toString()}`, {
        cache: "no-store",
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.error || "Failed to fetch export data");
      }

      if (!Array.isArray(result.data) || result.data.length === 0) {
        showToast("No bookings found for the selected filters", "error");
        return;
      }

      const bookingsMap = new Map<string, any>();

      result.data.forEach((row: any, rowIndex: number) => {
        let booking = bookingsMap.get(row.booking_id);

        if (!booking) {
          booking = {
            ...row,
            rooms: [] as Array<{
              roomNo: string;
              floor: string;
            }>,
            seenRoomBookingIds: new Set<string>(),
          };

          bookingsMap.set(row.booking_id, booking);
        }

        const roomNo = String(row.room_no ?? "").trim();

        if (roomNo) {
          const roomBookingKey =
            row.room_booking_id !== null && row.room_booking_id !== undefined
              ? `room-booking-${row.room_booking_id}`
              : `export-row-${rowIndex}`;

          if (!booking.seenRoomBookingIds.has(roomBookingKey)) {
            booking.seenRoomBookingIds.add(roomBookingKey);

            booking.rooms.push({
              roomNo,
              floor: normalizeFloor(row.room_floor),
            });
          }
        }
      });

      const formatDate = (date: string | null) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
      };

      const worksheetData = Array.from(bookingsMap.values()).map((b) => {
        const checkInDate =
          b.party_date ||
          b.check_in_date ||
          b.start_date ||
          b.reservation_date ||
          b.booking_date;

        const checkOutDate = b.check_out_date || b.end_date;

        const baseAmount = Number(b.total_amount || 0);
        const discount = Number(b.discount || 0);
        const cgst = Number(b.cgst_amount || 0);
        const sgst = Number(b.sgst_amount || 0);
        const igst = Number(b.total_tax_amount || 0);
        const grandTotal =
          Number(b.grand_total) > 0 ? Number(b.grand_total) : baseAmount;

        return {
          "Guest Name": b.guest_name || "-",
          Contact: b.phone_number || "-",
          "Booking ID": b.booking_id || "-",
          "Bill No": b.bill_number || "-",
          "Booking Date": formatDate(b.created_at),
          "Check-in": formatDate(checkInDate),
          "Check-out": formatDate(checkOutDate),
          "Payment Status": b.payment_status || "Pending",
          Category: b.booking_type || "N/A",
          "Checkout Status": b.checkout_status || "N/A",
          "Room No":
            b.rooms.map((room: any) => room.roomNo).join(", ") || "N/A",
          Floor: b.rooms.map((room: any) => room.floor).join(", ") || "-",
          "Base Amount (₹)": baseAmount,
          "Discount (₹)": discount,
          "CGST (₹)": cgst,
          "SGST (₹)": sgst,
          "IGST (Total Tax) (₹)": igst,
          "Grand Total (₹)": grandTotal,
          "Payment Method": b.payment_method || "N/A",
          "Transaction ID": b.transaction_id || "N/A",
        };
      });

      const totals = worksheetData.reduce(
        (sum, row) => {
          sum.baseAmount += Number(row["Base Amount (₹)"] || 0);
          sum.discount += Number(row["Discount (₹)"] || 0);
          sum.cgst += Number(row["CGST (₹)"] || 0);
          sum.sgst += Number(row["SGST (₹)"] || 0);
          sum.igst += Number(row["IGST (Total Tax) (₹)"] || 0);
          sum.grandTotal += Number(row["Grand Total (₹)"] || 0);

          return sum;
        },
        {
          baseAmount: 0,
          discount: 0,
          cgst: 0,
          sgst: 0,
          igst: 0,
          grandTotal: 0,
        },
      );

      worksheetData.push({
        "Guest Name": "",
        Contact: "",
        "Booking ID": "",
        "Bill No": "",
        "Booking Date": "",
        "Check-in": "",
        "Check-out": "",
        "Payment Status": "",
        Category: "",
        "Checkout Status": "",
        "Room No": "",
        Floor: "",
        "Base Amount (₹)": totals.baseAmount,
        "Discount (₹)": totals.discount,
        "CGST (₹)": totals.cgst,
        "SGST (₹)": totals.sgst,
        "IGST (Total Tax) (₹)": totals.igst,
        "Grand Total (₹)": totals.grandTotal,
        "Payment Method": "",
        "Transaction ID": "",
      });

      const worksheet = XLSX.utils.json_to_sheet(worksheetData);

      worksheet["!cols"] = [
        { wch: 22 },
        { wch: 16 },
        { wch: 22 },
        { wch: 20 },
        { wch: 15 },
        { wch: 15 },
        { wch: 15 },
        { wch: 16 },
        { wch: 24 },
        { wch: 18 },
        { wch: 18 },
        { wch: 18 },
        { wch: 18 },
        { wch: 16 },
        { wch: 14 },
        { wch: 14 },
        { wch: 22 },
        { wch: 18 },
        { wch: 18 },
        { wch: 22 },
      ];
      const workbook = XLSX.utils.book_new();

      XLSX.utils.book_append_sheet(workbook, worksheet, "Bookings_Report");

      const rangeSuffix =
        fromDate || toDate
          ? `_${sortBy}_${fromDate || "start"}_${toDate || "end"}`
          : "";

      const fileName = `Bookings_Report${rangeSuffix}.xlsx`;

      XLSX.writeFile(workbook, fileName);
    } catch (error) {
      console.error("Export error:", error);
      showToast("Failed to export bookings", "error");
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setCurrentPage(1);
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [searchTerm]);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);

        const params = new URLSearchParams({
          page: currentPage.toString(),
          bookingType: bookingFilter,
          paymentStatus: paymentFilter,
        });

        if (debouncedSearch) {
          params.set("search", debouncedSearch);
        }

        params.set("sortBy", sortBy);

        if (fromDate) {
          params.set("fromDate", fromDate);
        }

        if (toDate) {
          params.set("toDate", toDate);
        }

        const res = await fetch(`/api/bookings?${params.toString()}`, {
          cache: "no-store",
        });
        const result = await res.json();

        if (result.success) {
          const uniqueRows = Array.from(
            new Map(
              result.data.map((item: any) => [item.booking_id, item]),
            ).values(),
          ) as any[];

          const formattedData = uniqueRows.map((row: any) => {
            const all_room_nos: string[] = [];
            const all_room_floors: string[] = [];

            result.data.forEach((item: any) => {
              if (item.booking_id === row.booking_id && item.room_no) {
                // Preserve every room assignment in API order.
                // The same room number may validly exist on another floor.
                all_room_nos.push(String(item.room_no));
                all_room_floors.push(
                  normalizeFloor(item.room_floor ?? item.floor),
                );
              }
            });

            let IconComponent = BedDouble;
            let typeName = "Room Booking";

            if (row.booking_type === "Wedding & Event Booking") {
              IconComponent = PartyPopper;
              typeName = "Event";
            } else if (row.booking_type === "Party Booking") {
              IconComponent = PartyPopper;
              typeName = "Party";
            } else if (row.booking_type === "Dining Reservation") {
              IconComponent = HandPlatter;
              typeName = "Dining";
            } else if (row.booking_type === "Pool Booking") {
              IconComponent = WavesLadder;
              typeName = "Pool";
            }

            let venueName =
              row.room_type || row.venue_hall || row.party_venue_area;
            if (!venueName) {
              if (row.booking_type === "Party Booking")
                venueName = row.party_venue_area || "Party Venue";
              else if (row.booking_type === "Dining Reservation")
                venueName = row.dining_occasion || "Table Reservation";
              else if (row.booking_type === "Pool Booking")
                venueName = row.pool_slot
                  ? `Slot: ${row.pool_slot}`
                  : "Pool Entry";
              else venueName = row.occasion || "General Booking";
            }

            // Guests count theek se nikalna
            let venueSub = "-";
            if (row.booking_type === "Room Booking")
              venueSub = row.rooms_count ? `${row.rooms_count} Rooms` : "-";
            else if (row.booking_type === "Wedding & Event Booking")
              venueSub = row.expected_guests
                ? `${row.expected_guests} Guests`
                : "-";
            else if (row.booking_type === "Party Booking")
              venueSub = row.party_expected_guests
                ? `${row.party_expected_guests} Guests`
                : "-";
            else if (row.booking_type === "Dining Reservation")
              venueSub = row.dining_guests_count
                ? `${row.dining_guests_count} Guests`
                : "-";
            else if (row.booking_type === "Pool Booking")
              venueSub = row.pool_guests_count
                ? `${row.pool_guests_count} Guests`
                : "-";

            // Date format helper
            const formatDate = (dateStr: string) => {
              if (!dateStr) return "-";
              return new Date(dateStr).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              });
            };

            const checkInDate =
              row.party_date ||
              row.check_in_date ||
              row.start_date ||
              row.reservation_date ||
              row.booking_date;

            const checkOutDate =
              row.booking_type === "Party Booking"
                ? null
                : row.check_out_date || row.end_date;

            return {
              id: row.booking_id,
              dbId: row.id,

              rawData: {
                ...row,
                all_room_nos,
                all_room_floors,
              },
              bill_number: row.bill_number || "-",
              cgst: row.cgst_amount || 0,
              sgst: row.sgst_amount || 0,
              igst: row.total_tax_amount || 0,
              payment_method: row.payment_method || "N/A",
              transaction_id: row.transaction_id || "N/A",
              total_amount: row.total_amount || 0,
              phone: row.phone_number,
              room_no:
                all_room_nos.length > 0 ? all_room_nos.join(", ") : "N/A",
              room_floor:
                all_room_floors.length > 0 ? all_room_floors.join(", ") : "-",
              guest: {
                name: row.guest_name,
                email: row.email,
                phone: row.phone_number,
              },
              type: {
                name: row.booking_type,
                shortName: typeName,
                icon: IconComponent,
              },
              checkInOut: {
                in: formatDate(checkInDate),
                out: checkOutDate ? formatDate(checkOutDate) : "N/A",
              },
              roomVenue: {
                name: venueName,
                sub: venueSub,
              },
              billing: {
                due: `₹ ${Number(row.grand_total > 0 ? row.grand_total : row.total_amount).toLocaleString("en-IN")}`,
                rate: `₹ ${Number(row.total_amount || 0).toLocaleString("en-IN")}`,
                discount: `₹ ${Number(row.discount || 0).toLocaleString("en-IN")}`,
              },
              payment: {
                method: row.payment_method || "N/A",
                txId: row.transaction_id || "N/A",
              },
              status: row.payment_status || "Pending",
              bookingStatus: row.booking_status || null,
              bookedOn: { date: formatDate(row.created_at), time: "-" },
            };
          }); // End of map

          setDbBookings(formattedData);
          setStats(result.stats);
          setPagination(result.pagination);

          if (
            result.pagination?.currentPage &&
            result.pagination.currentPage !== currentPage
          ) {
            setCurrentPage(result.pagination.currentPage);
          }
        } else {
          showToast(result.error || "Failed to fetch bookings", "error");
          setDbBookings([]);
        }
      } catch (error) {
        console.error("Error fetching bookings:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, [
    currentPage,
    bookingFilter,
    paymentFilter,
    sortBy,
    fromDate,
    toDate,
    debouncedSearch,
    refreshKey,
  ]);

  const openModal = (booking: any) => {
    if (!canEdit) {
      return;
    }

    setSelectedBooking(booking);
    setIsViewModalOpen(false);
    setIsModalOpen(true);
  };

  const openViewModal = (booking: any) => {
    setSelectedBooking(booking);
    setIsModalOpen(false);
    setIsViewModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedBooking(null);
  };

  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setSelectedBooking(null);
  };

  const updateBookingStatus = async (
    bookingDbId: number,
    status: BookingStatus,
  ): Promise<boolean> => {
    if (!canEdit) {
      showToast("You do not have permission to update bookings", "error");
      return false;
    }

    setUpdatingStatusId(bookingDbId);

    try {
      const response = await fetch("/api/bookings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: bookingDbId,
          status,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        showToast(result.error || "Failed to update booking status", "error");
        return false;
      }

      showToast(result.message || "Booking status updated successfully");
      setRefreshKey((previous) => previous + 1);

      return true;
    } catch (error) {
      console.warn("Booking status request failed:", error);

      showToast("Unable to update booking status. Please try again.");

      return false;
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleBookingStatusUpdate = async (
    bookingDbId: number,
    status: BookingStatus,
  ) => {
    if (!canEdit) {
      showToast("You do not have permission to update bookings", "error");
      return;
    }

    const targetBooking = dbBookings.find(
      (booking) => Number(booking.dbId) === Number(bookingDbId),
    );

    const storedStatus = String(
      targetBooking?.rawData?.booking_status ||
        targetBooking?.bookingStatus ||
        "",
    ).trim();

    const effectiveCurrentStatus =
      storedStatus === "Checked In" ||
      storedStatus === "Checked Out" ||
      storedStatus === "Booked"
        ? storedStatus
        : targetBooking?.status?.toLowerCase() === "paid"
          ? "Booked"
          : "";

    if (status === "Checked In" && effectiveCurrentStatus === "Booked") {
      const checkoutDate = toIndiaDateValue(
        targetBooking?.rawData?.check_out_date ||
          targetBooking?.rawData?.end_date ||
          targetBooking?.rawData?.party_date,
      );

      if (checkoutDate && checkoutDate < today) {
        setLateCheckInBookingId(bookingDbId);
        return;
      }
    }

    if (status === "Checked Out") {
      setCheckoutBookingId(bookingDbId);
      return;
    }

    await updateBookingStatus(bookingDbId, status);
  };

  const handleConfirmCheckout = async () => {
    if (checkoutBookingId === null) return;

    const success = await updateBookingStatus(checkoutBookingId, "Checked Out");

    if (success) {
      setCheckoutBookingId(null);
    }
  };

  const handleConfirmLateCheckIn = async () => {
    if (lateCheckInBookingId === null) {
      return;
    }

    const success = await updateBookingStatus(
      lateCheckInBookingId,
      "Checked In",
    );

    if (success) {
      setLateCheckInBookingId(null);
    }
  };

  const handleDeleteBooking = async () => {
    if (!canDelete) {
      showToast("You do not have permission to delete bookings", "error");
      return;
    }

    const bookingDbId = Number(bookingToDelete?.dbId);

    if (!Number.isInteger(bookingDbId) || bookingDbId <= 0) {
      showToast("Invalid booking ID", "error");
      return;
    }

    setIsDeletingBooking(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: bookingDbId,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to delete booking.");
      }

      showToast("Booking deleted successfully!");
      setIsDeleteModalOpen(false);
      setBookingToDelete(null);
      setSelectedBooking(null);
      setIsModalOpen(false);
      setIsViewModalOpen(false);
      setRefreshKey((previous) => previous + 1);
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Failed to delete booking",
        "error",
      );
    } finally {
      setIsDeletingBooking(false);
    }
  };

  const handleNextPage = () =>
    setCurrentPage((previous) => Math.min(previous + 1, pagination.totalPages));

  const handlePrevPage = () =>
    setCurrentPage((previous) => Math.max(previous - 1, 1));

  const handleFilterChange = (value: string) => {
    setBookingFilter(value);
    setCurrentPage(1);
  };

  const handleStatusFilterChange = (value: string) => {
    setPaymentFilter(value);
    setCurrentPage(1);
  };

  const handleSortByChange = (value: string) => {
    setSortBy(value);
    setQuickDateFilter("none");
    setCurrentPage(1);
  };

  const handleFromDateChange = (value: string) => {
    const safeValue = value && value > today ? today : value;

    setFromDate(safeValue);

    if (safeValue && toDate && toDate < safeValue) {
      setToDate("");
    }

    setQuickDateFilter("none");
    setCurrentPage(1);
  };

  const handleToDateChange = (value: string) => {
    const safeValue = value && value > today ? today : value;

    if (fromDate && safeValue && safeValue < fromDate) {
      return;
    }

    setToDate(safeValue);
    setQuickDateFilter("none");
    setCurrentPage(1);
  };

  const handleQuickDateFilter = (value: Exclude<QuickDateFilter, "none">) => {
    if (quickDateFilter === value) {
      setQuickDateFilter("none");
      setFromDate("");
      setToDate(today);
      setCurrentPage(1);
      return;
    }

    const nextSortBy =
      value === "bookedToday"
        ? "latestBooking"
        : value === "checkInToday"
          ? "latestCheckIn"
          : "latestCheckOut";

    setSortBy(nextSortBy);
    setFromDate(today);
    setToDate(today);
    setQuickDateFilter(value);
    setCurrentPage(1);
  };

  const handleClearDates = () => {
    setFromDate("");
    setToDate(today);
    setQuickDateFilter("none");
    setCurrentPage(1);
  };

  const handleRefresh = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const statusBooking =
    checkoutBookingId === null
      ? null
      : dbBookings.find(
          (booking) => Number(booking.dbId) === Number(checkoutBookingId),
        ) || null;

  const statusBookingUsesRoom =
    statusBooking?.type?.name === "Room Booking" ||
    Boolean(Number(statusBooking?.rawData?.need_room || 0));

  const lateCheckInBooking =
    lateCheckInBookingId === null
      ? null
      : dbBookings.find(
          (booking) => Number(booking.dbId) === Number(lateCheckInBookingId),
        ) || null;

  const lateCheckOutDate = toIndiaDateValue(
    lateCheckInBooking?.rawData?.check_out_date ||
      lateCheckInBooking?.rawData?.end_date ||
      lateCheckInBooking?.rawData?.party_date,
  );

  return (
    <div className="grid grid-cols-1 gap-6 w-full min-w-0 max-w-full relative">
      <div className="w-full flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#0F2C23]">
            Bookings Ledger
          </h1>

          <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
            <Link
              href="/dashboard"
              className="hover:text-[#b89565] transition-colors"
            >
              Dashboard
            </Link>

            <span>›</span>
            <span className="text-gray-700 font-medium">Bookings</span>
          </div>
        </div>

        {canAdd && (
          <Link
            href="/dashboard/bookings/new"
            className="w-full md:w-auto bg-[#0F2C23] text-white px-5 py-2.5 rounded-lg flex items-center justify-center gap-2 hover:bg-[#1a4034] transition-colors shadow-md text-sm font-medium shrink-0"
          >
            <Plus size={18} />
            New Booking
          </Link>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 w-full">
        {[
          {
            title: "Total Bookings",
            value: stats.totalBookings.toString(),
            trend: "↑",
            trendColor: "text-green-600",
            icon: CalendarDays,
          },
          {
            title: "Paid",
            value: stats.paid.toString(),
            trend: "↑",
            trendColor: "text-green-600",
            icon: CheckSquare,
          },
          {
            title: "Pending",
            value: stats.pending.toString(),
            trend: "↓",
            trendColor: "text-orange-500",
            icon: Clock,
          },
          {
            title: "Cancelled",
            value: stats.cancelled.toString(),
            trend: "↓",
            trendColor: "text-red-500",
            icon: XCircle,
          },
          {
            title: "Total Revenue",
            value: `₹ ${stats.totalRevenue.toLocaleString("en-IN")}`,
            trend: "↑",
            trendColor: "text-green-600",
            icon: IndianRupee,
          },
        ].map((stat, i) => (
          <div
            key={i}
            className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-3 w-full overflow-hidden"
          >
            <div className="w-12 h-12 rounded-full bg-[#0F2C23] flex items-center justify-center text-[#b89565] shrink-0">
              <stat.icon size={20} strokeWidth={2} />
            </div>
            <div className="truncate w-full">
              <p className="text-xs text-gray-500 font-semibold mb-0.5 truncate">
                {stat.title}
              </p>
              <h3
                className={`${stat.title === "Total Revenue" ? "mt-1 text-md" : "text-xl"} truncate font-bold text-[#0F2C23]`}
              >
                {stat.value}
              </h3>
            </div>
          </div>
        ))}
      </div>

      <BookingsTable
        canEdit={canEdit}
        canDelete={canDelete}
        bookings={dbBookings}
        loading={loading}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        bookingType={bookingFilter}
        onBookingTypeChange={handleFilterChange}
        paymentStatus={paymentFilter}
        onPaymentStatusChange={handleStatusFilterChange}
        sortBy={sortBy}
        onSortByChange={handleSortByChange}
        quickDateFilter={quickDateFilter}
        onQuickDateFilter={handleQuickDateFilter}
        fromDate={fromDate}
        toDate={toDate}
        today={today}
        onFromDateChange={handleFromDateChange}
        onToDateChange={handleToDateChange}
        onClearDates={handleClearDates}
        pagination={pagination}
        currentPage={currentPage}
        onPreviousPage={handlePrevPage}
        onNextPage={handleNextPage}
        onExport={handleDownloadExcel}
        onRefresh={handleRefresh}
        onView={openViewModal}
        onEdit={openModal}
        setBookingToDelete={setBookingToDelete}
        setIsDeleteModalOpen={setIsDeleteModalOpen}
        updatingStatusId={updatingStatusId}
        onStatusUpdate={handleBookingStatusUpdate}
      />

      {isViewModalOpen && selectedBooking && (
        <ViewBookingModal booking={selectedBooking} onClose={closeViewModal} />
      )}

      {canDelete && isDeleteModalOpen && bookingToDelete && (
        <DeleteBookingModal
          bookingToDelete={bookingToDelete}
          setIsDeleteModalOpen={setIsDeleteModalOpen}
          handleDeleteBooking={handleDeleteBooking}
          isDeleting={isDeletingBooking}
        />
      )}

      {checkoutBookingId !== null && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              updatingStatusId !== checkoutBookingId
            ) {
              setCheckoutBookingId(null);
            }
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-confirm-title"
          aria-describedby="checkout-confirm-description"
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-5 py-4 sm:px-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
                  Booking status
                </p>

                <h2
                  id="checkout-confirm-title"
                  className="mt-0.5 font-serif text-xl font-bold text-[#0F2C23]"
                >
                  Mark Checked Out
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setCheckoutBookingId(null)}
                disabled={updatingStatusId === checkoutBookingId}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Close checkout confirmation"
              >
                <X size={18} />
              </button>
            </div>

            <div className="px-5 py-6 sm:px-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                  <AlertTriangle size={22} />
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900">
                    Mark this booking Checked Out?
                  </h3>

                  <p
                    id="checkout-confirm-description"
                    className="mt-1 text-sm leading-6 text-gray-500"
                  >
                    {statusBookingUsesRoom
                      ? "The booking status will change to Checked Out and the assigned room will be marked as cleaning pending."
                      : "The booking status will change to Checked Out."}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
              <button
                type="button"
                onClick={() => setCheckoutBookingId(null)}
                disabled={updatingStatusId === checkoutBookingId}
                className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmCheckout}
                disabled={updatingStatusId === checkoutBookingId}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#0F2C23] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {updatingStatusId === checkoutBookingId && (
                  <Loader2 size={16} className="animate-spin" />
                )}

                {updatingStatusId === checkoutBookingId
                  ? "Updating..."
                  : "Mark Checked Out"}
              </button>
            </div>
          </div>
        </div>
      )}

      {lateCheckInBookingId !== null && (
        <div
          className="fixed inset-0 z-[135] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              updatingStatusId !== lateCheckInBookingId
            ) {
              setLateCheckInBookingId(null);
            }
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="late-checkin-confirm-title"
          aria-describedby="late-checkin-confirm-description"
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-5 py-4 sm:px-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
                  Past checkout date
                </p>

                <h2
                  id="late-checkin-confirm-title"
                  className="mt-0.5 font-serif text-xl font-bold text-[#0F2C23]"
                >
                  Confirm Late Check In
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setLateCheckInBookingId(null)}
                disabled={updatingStatusId === lateCheckInBookingId}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Close late check-in confirmation"
              >
                <X size={18} />
              </button>
            </div>

            <div className="px-5 py-6 sm:px-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                  <AlertTriangle size={22} />
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900">
                    The checkout date has already passed.
                  </h3>

                  <p
                    id="late-checkin-confirm-description"
                    className="mt-1 text-sm leading-6 text-gray-500"
                  >
                    {lateCheckOutDate
                      ? `The checkout date was ${new Date(
                          `${lateCheckOutDate}T00:00:00`,
                        ).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}. `
                      : ""}
                    If you continue, this booking will be marked Checked In and
                    immediately finalized as Checked Out. After that, the status
                    cannot be reverted.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
              <button
                type="button"
                onClick={() => setLateCheckInBookingId(null)}
                disabled={updatingStatusId === lateCheckInBookingId}
                className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmLateCheckIn}
                disabled={updatingStatusId === lateCheckInBookingId}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#0F2C23] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {updatingStatusId === lateCheckInBookingId && (
                  <Loader2 size={16} className="animate-spin" />
                )}

                {updatingStatusId === lateCheckInBookingId
                  ? "Updating..."
                  : "Check In & Check Out"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {canEdit && isModalOpen && selectedBooking && (
        <EditBookingModal
          booking={selectedBooking}
          onClose={closeModal}
          onSaved={() => {
            closeModal();
            setRefreshKey((previous) => previous + 1);
          }}
        />
      )}
    </div>
  );
}