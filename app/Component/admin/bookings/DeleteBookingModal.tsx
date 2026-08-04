"use client";

import { AlertTriangle, Loader2 } from "lucide-react";

type DeleteBookingModalProps = {
  bookingToDelete: any;
  setIsDeleteModalOpen: (value: boolean) => void;
  handleDeleteBooking: () => void | Promise<void>;
  isDeleting?: boolean;
};

export default function DeleteBookingModal({
  bookingToDelete,
  setIsDeleteModalOpen,
  handleDeleteBooking,
  isDeleting = false,
}: DeleteBookingModalProps) {
  const bookingReference =
    bookingToDelete?.id ||
    bookingToDelete?.rawData?.booking_id ||
    "this booking";

  const guestName =
    bookingToDelete?.guest?.name ||
    bookingToDelete?.rawData?.guest_name ||
    "the guest";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white px-8 py-6 text-center shadow-xl">
        <div className="flex w-full items-center justify-center gap-2 mb-2">
          <AlertTriangle
            size={32}
            className="text-red-600"
          />

          <h3 className="text-xl font-bold text-gray-900">
            Delete Booking?
          </h3>
        </div>

        <p className="mb-2 px-6 text-sm text-gray-500">
          Are you sure you want to permanently delete booking
          {" "}
          <span className="text-base font-semibold text-gray-700">
            "{bookingReference}"
          </span>
          ?
        </p>

        <p className="mb-6 text-[15px] text-gray-500">
          Guest: <span className="font-bold">
            {guestName}
          </span>
        </p>

        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setIsDeleteModalOpen(false)}
            disabled={isDeleting}
            className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => void handleDeleteBooking()}
            disabled={isDeleting}
            className="flex min-w-[135px] items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting && <Loader2 size={16} className="animate-spin" />}

            {isDeleting ? "Deleting..." : "Yes, Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}