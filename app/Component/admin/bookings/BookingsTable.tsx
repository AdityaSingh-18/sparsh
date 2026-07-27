"use client";

import {
  ChevronLeft,
  ChevronRight,
  Edit2,
  Eye,
  FileSpreadsheet,
  RefreshCw,
  Search,
  User,
} from "lucide-react";

type Pagination = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

type BookingsTableProps = {
  bookings: any[];
  loading: boolean;

  searchTerm: string;
  onSearchChange: (value: string) => void;

  bookingType: string;
  onBookingTypeChange: (value: string) => void;

  paymentStatus: string;
  onPaymentStatusChange: (value: string) => void;

  pagination: Pagination;
  currentPage: number;
  onPreviousPage: () => void;
  onNextPage: () => void;

  onExport: () => void;
  onRefresh: () => void;
  onView: (booking: any) => void;
  onEdit: (booking: any) => void;
  onCheckout: (bookingDbId: number) => void;
};

const tableHeaders = [
  { label: "GUEST DETAILS", },
  { label: "BOOKING ID", },
  { label: "CONTACT", },
  { label: "CATEGORY", },
  { label: "ROOM", },
  { label: "OCCUPANCY", },
  { label: "PAYMENT STATUS", },
  { label: "CHECK IN", },
  { label: "CHECK OUT", },
  { label: "AMOUNT", },
  { label: "CHECKOUT", },
  { label: "ACTIONS", },
];

const getStatusStyle = (status: string) => {
  const normalizedStatus = status.trim().toLowerCase();

  if (
    normalizedStatus === "paid" ||
    normalizedStatus === "confirmed" ||
    normalizedStatus === "active"
  ) {
    return "border border-[#d1fae5] bg-[#ecfdf5] text-[#047857]";
  }

  if (
    normalizedStatus === "cancelled" ||
    normalizedStatus === "refunded" ||
    normalizedStatus === "failed"
  ) {
    return "border border-[#fee2e2] bg-[#fef2f2] text-[#ef4444]";
  }

  return "border border-[#ffedd5] bg-[#fff7ed] text-[#ea580c]";
};

export default function BookingsTable({
  bookings,
  loading,
  searchTerm,
  onSearchChange,
  bookingType,
  onBookingTypeChange,
  paymentStatus,
  onPaymentStatusChange,
  pagination,
  currentPage,
  onPreviousPage,
  onNextPage,
  onExport,
  onRefresh,
  onView,
  onEdit,
  onCheckout,
}: BookingsTableProps) {
  const totalPages = pagination.totalPages;

  const startEntry =
    pagination.totalItems === 0
      ? 0
      : (pagination.currentPage - 1) * pagination.pageSize + 1;

  const endEntry = Math.min(
    pagination.currentPage * pagination.pageSize,
    pagination.totalItems,
  );

  return (
    <div className="relative flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      {/* Filters */}
      <div className="z-10 grid grid-cols xl:grid-cols-3 w-full shrink-0 gap-4 border-b border-gray-100 bg-white p-5">
        <div className="relative min-w-0">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={16}
          />

          <input
            type="text"
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search Guest / ID..."
            className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-4 text-sm outline-none transition-colors focus:border-[#b89565]"
          />
        </div>
        
        <div className="flex items-center justify-between gap-4">
          <select
            value={bookingType}
            onChange={(event) => onBookingTypeChange(event.target.value)}
            className="w-full cursor-pointer rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565]"
            aria-label="Filter booking category"
          >
            <option value="All">All Bookings</option>
            <option value="Room Booking">Room Bookings</option>
            <option value="Dining Reservation">Dining</option>
            <option value="Pool Booking">Pool</option>
            <option value="Wedding & Event Booking">Events</option>
          </select>

          <select
            value={paymentStatus}
            onChange={(event) =>
              onPaymentStatusChange(event.target.value)
            }
            className="w-full cursor-pointer rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565]"
            aria-label="Filter payment status"
          >
            <option value="All">All Payment</option>
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
            <option value="Refunded">Refunded</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
          
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onExport}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-green-600 px-3 py-2.5 text-sm font-medium text-white shadow-md transition-colors hover:bg-green-700"
          >
            <FileSpreadsheet size={18} />
            Export Excel
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 py-2.5 text-sm font-medium text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60"
            title="Refresh bookings"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {/* Result count and compact pagination */}
      <div className="flex w-full shrink-0 items-center justify-between gap-4 border-b border-gray-100 p-4 text-sm text-gray-500 sm:p-5">
        <div>
          {!loading && pagination.totalItems > 0 ? (
            <p className="whitespace-nowrap">
              Showing {startEntry} to {endEntry} of {pagination.totalItems}{" "}
              bookings
            </p>
          ) : null}
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPreviousPage}
            disabled={currentPage === 1 || loading}
            className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Previous bookings page"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="flex h-8 min-w-8 items-center justify-center rounded-lg bg-[#0F2C23] px-4 text-sm font-semibold text-white shadow-sm">
            {currentPage}
          </div>

          <button
            type="button"
            onClick={onNextPage}
            disabled={currentPage === totalPages || totalPages === 0 || loading}
            className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Next bookings page"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="relative w-full overflow-x-auto bg-white">
        {loading ? (
          <div className="py-20 text-center font-bold text-gray-400">
            Loading Bookings from Database...
          </div>
        ) : (
          <table className="w-full border-collapse">
            <thead className="sticky top-0 z-20 bg-white shadow-sm">
              <tr className="text-center">
                {tableHeaders.map((header) => (
                  <th
                    key={header.label}
                    className={`min-w-[140px] whitespace-nowrap border-b border-gray-100 bg-white/95 p-4 text-[12px] font-bold tracking-wider text-[#64748b] backdrop-blur-sm ${
                      header.label === "ACTIONS"
                        ? "sticky right-0 z-30 shadow-[-4px_0_10px_rgba(0,0,0,0.02)]"
                        : ""
                    }`}
                  >
                    {header.label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="bg-white">
              {bookings.map((booking, index) => {
                const isPaid =
                  String(booking.rawData.payment_status || "")
                    .trim()
                    .toLowerCase() === "paid";

                const isCheckedOut =
                  Number(booking.rawData.is_checked_out || 0) === 1;

                return (
                  <tr
                    key={booking.dbId ?? booking.id ?? index}
                    className="group border-b border-gray-50 transition-colors last:border-none hover:bg-slate-50/50 text-center"
                  >
                    <td className="p-4 text-left align-middle">
                      <div className="flex items-center gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-[#f8fafc]">
                          <User size={18} className="text-gray-400" />
                        </div>

                        <button
                          type="button"
                          onClick={() => onView(booking)}
                          className="cursor-pointer text-left text-[15px] font-bold text-[#047857] transition-colors hover:text-[#065f46]"
                          title="View booking details"
                        >
                          {booking.guest.name}
                        </button>
                      </div>
                    </td>

                    <td className="whitespace-nowrap p-4 align-middle">
                      <span className="text-[13px] font-medium text-[#64748b]">
                        {booking.id}
                      </span>
                    </td>

                    <td className="whitespace-nowrap p-4 align-middle">
                      <span className="text-[13px] font-medium text-[#64748b]">
                        {booking.guest.phone}
                      </span>
                    </td>

                    <td className="p-4 text-center align-middle">
                      <span className="rounded-md bg-[#f1f5f9] px-3 py-1.5 text-xs font-semibold text-[#475569]">
                        {booking.type.shortName}
                      </span>
                    </td>

                    <td className="p-4 text-center align-middle">
                      <p className="mx-auto text-sm font-semibold text-[#334155]">
                        {booking.type.shortName === "Room Booking" ? booking.room_no : booking.roomVenue.name}
                      </p>
                    </td>

                    <td className="p-4 text-center align-middle">
                      <p className="mt-0.5 text-sm font-medium text-[#94a3b8]">
                        {booking.roomVenue.sub}
                      </p>
                    </td>

                    <td className="p-4 text-center align-middle">
                      <span
                        className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider ${getStatusStyle(
                          booking.status,
                        )}`}
                      >
                        {booking.status}
                      </span>
                    </td>

                    <td className="p-4 text-center align-middle">
                      <span className="text-sm font-medium text-[#475569]">
                        {booking.checkInOut.in}
                      </span>
                    </td>

                    <td className="p-4 text-center align-middle">
                      <span className="text-sm font-medium text-[#475569]">
                        {booking.checkInOut.out}
                      </span>
                    </td>

                    <td className="p-4 text-center align-middle">
                      <p className="text-[14px] font-bold text-[#334155]">
                        {booking.billing.due}
                      </p>
                    </td>

                    <td className="whitespace-nowrap p-4 text-center uppercase">
                      {booking.type.name === "Room Booking" &&
                      isPaid &&
                      !isCheckedOut ? (
                        <button
                          type="button"
                          onClick={() => onCheckout(booking.dbId)}
                          className="rounded-lg bg-red-100 px-3 py-1.5 text-xs font-bold text-red-600 transition-colors hover:bg-red-200"
                        >
                          Checkout
                        </button>
                      ) : booking.type.name === "Room Booking" &&
                        isPaid &&
                        isCheckedOut ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1.5 text-xs font-bold text-green-700">
                          Checked Out
                        </span>
                      ) : booking.type.name === "Room Booking" ? (
                        <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                          Awaiting payment
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>

                    <td className="sticky right-0 z-20 overflow-hidden bg-white p-4 shadow-[-4px_0_10px_rgba(0,0,0,0.02)] transition-colors group-hover:bg-slate-50">
                      <div className="flex items-center justify-center gap-3 text-gray-500">
                        <button
                          type="button"
                          onClick={() => onView(booking)}
                          className="cursor-pointer rounded-lg border border-gray-200 bg-white p-2 transition-all hover:border-blue-300 hover:text-blue-600"
                          title="View booking details"
                          aria-label={`View ${booking.id}`}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => onEdit(booking)}
                          className="cursor-pointer rounded-lg border border-gray-200 bg-white p-2 transition-all hover:border-yellow-300 hover:text-yellow-600"
                          title="Edit booking"
                          aria-label={`Edit ${booking.id}`}
                        >
                          <Edit2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {bookings.length === 0 && (
                <tr>
                  <td
                    colSpan={12}
                    className="bg-white py-16 text-center font-medium text-gray-400"
                  >
                    No records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Bottom pagination */}
      <div className="z-10 flex w-full shrink-0 items-center justify-center border-t border-gray-100 bg-white p-4 sm:p-5">
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPreviousPage}
            disabled={currentPage === 1 || loading}
            className="flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-600 transition-all hover:bg-gray-50 hover:text-[#0F2C23] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gray-200 disabled:hover:bg-white"
          >
            <ChevronLeft size={17} />
            Prev
          </button>

          <div className="flex h-10 min-w-10 items-center justify-center rounded-lg bg-[#0F2C23] px-4 text-sm font-semibold text-white shadow-sm">
            {currentPage}
          </div>

          <button
            type="button"
            onClick={onNextPage}
            disabled={currentPage === totalPages || totalPages === 0 || loading}
            className="flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-600 transition-all hover:bg-gray-50 hover:text-[#0F2C23] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gray-200 disabled:hover:bg-white"
          >
            Next
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}