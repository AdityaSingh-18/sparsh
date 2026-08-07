"use client";

import { AlertTriangle, Loader2 } from "lucide-react";

type PartyCategory = {
  id: number;
  categoryName: string;
};

type DeletePartyCategoryModalProps = {
  categoryToDelete: PartyCategory;
  setIsDeleteModalOpen: (value: boolean) => void;
  handleDeleteCategory: () => void;
  isDeleting: boolean;
};

export default function DeletePartyCategoryModal({
  categoryToDelete,
  setIsDeleteModalOpen,
  handleDeleteCategory,
  isDeleting,
}: DeletePartyCategoryModalProps) {
  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isDeleting) {
          setIsDeleteModalOpen(false);
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Confirm party category deletion"
    >
      <div className="w-full max-w-md rounded-2xl bg-white px-7 py-7 text-center shadow-2xl">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertTriangle size={27} />
        </div>

        <h3 className="mb-2 text-xl font-bold text-[#0F2C23]">
          Delete Menu Category?
        </h3>

        <p className="mb-6 break-words text-sm leading-6 text-gray-500">
          Are you sure you want to permanently delete{" "}
          <span className="font-semibold text-gray-700">
            &quot;{categoryToDelete.categoryName}&quot;
          </span>
          ? Existing Party Booking menu snapshots will not be changed.
        </p>

        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => setIsDeleteModalOpen(false)}
            disabled={isDeleting}
            className="w-full rounded-lg bg-gray-100 px-4 py-2.5 font-semibold text-gray-700 transition-colors hover:bg-gray-200 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleDeleteCategory}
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