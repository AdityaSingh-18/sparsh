"use client";

import { AlertTriangle, Loader2 } from "lucide-react";
import { useEffect } from "react";

type Props = {
  order: {
    id: number;
    orderNumber: string;
    guestName: string;
  } | null;
  isDeleting: boolean;
  onClose: () => void;
  onDelete: () => void | Promise<void>;
};

export default function FoodOrderDeleteModal({
  order,
  isDeleting,
  onClose,
  onDelete,
}: Props) {
  useEffect(() => {
    if (!order) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isDeleting) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isDeleting, onClose, order]);

  if (!order) return null;

  return (
    <div
      className="fixed inset-0 z-[140] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isDeleting) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-food-order-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white px-6 py-6 text-center shadow-2xl sm:px-8">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertTriangle size={30} />
        </div>

        <h3
          id="delete-food-order-title"
          className="text-xl font-bold text-gray-900"
        >
          Delete food order?
        </h3>

        <p className="mt-3 text-sm leading-6 text-gray-500">
          Permanently delete order{" "}
          <span className="font-bold text-gray-700">
            {order.orderNumber}
          </span>{" "}
          for{" "}
          <span className="font-semibold text-gray-700">
            {order.guestName}
          </span>
          ?
        </p>

        <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-xs leading-5 text-red-700">
          Managers cannot delete an order while the kitchen is preparing or
          delivering it. This action cannot be undone.
        </p>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="w-full rounded-lg bg-gray-100 px-4 py-2.5 font-semibold text-gray-700 transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => void onDelete()}
            disabled={isDeleting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting && <Loader2 size={16} className="animate-spin" />}
            {isDeleting ? "Deleting..." : "Yes, Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}