"use client";

import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";

type TransactionToDelete = {
  id: number;
  entryType: "IN" | "OUT";
  quantity: number;
  transactionDate: string;
};

type DeleteInventoryTransactionModalProps = {
  transaction: TransactionToDelete | null;
  unit?: string;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

const formatDate = (value: string) => {
  if (!value) return "—";

  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);

  if (!year || !month || !day) return "—";

  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function DeleteInventoryTransactionModal({
  transaction,
  unit = "",
  isDeleting,
  onClose,
  onConfirm,
}: DeleteInventoryTransactionModalProps) {
  if (!transaction) return null;

  const transactionLabel =
    transaction.entryType === "IN" ? "Stock In" : "Stock Out";

  return (
    <div
      className="fixed inset-0 z-[160] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isDeleting) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-red-500">
              Delete Transaction
            </p>
            <h2 className="mt-1 font-serif text-xl font-bold text-[#0F2C23]">
              Confirm deletion
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close delete transaction modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-5 py-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertTriangle size={25} />
          </div>

          <h3 className="mt-4 text-lg font-bold text-gray-900">
            Delete latest {transactionLabel}?
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
            You are deleting a {transactionLabel.toLowerCase()} transaction of{" "}
            <span className="font-semibold text-gray-700">
              {Number(transaction.quantity || 0).toLocaleString("en-IN")}{" "}
              {unit}
            </span>{" "}
            recorded on{" "}
            <span className="font-semibold text-gray-700">
              {formatDate(transaction.transactionDate)}
            </span>
            .
          </p>

          <div className="mt-4 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-left">
            <p className="text-xs leading-5 text-amber-800">
              The stock effect of this transaction will be reversed
              automatically. This action cannot be undone.
            </p>
          </div>
        </div>

        <div className="flex gap-3 border-t border-gray-100 px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="w-full rounded-lg bg-gray-100 px-4 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Trash2 size={16} />
            )}
            {isDeleting ? "Deleting..." : "Yes, Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}