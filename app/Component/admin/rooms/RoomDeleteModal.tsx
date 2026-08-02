"use client";

import { AlertTriangle, Loader2 } from "lucide-react";

type RoomDeleteModalProps = {
  roomToDelete: any;
  setIsDeleteModalOpen: (value: boolean) => void;
  handleDeleteRoom: () => void | Promise<void>;
  isDeleting?: boolean;
};

export default function RoomDeleteModal({
  roomToDelete,
  setIsDeleteModalOpen,
  handleDeleteRoom,
  isDeleting = false,
}: RoomDeleteModalProps) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white px-8 py-6 text-center shadow-xl">
        <div className="flex w-full items-center justify-center gap-2 mb-4">
          <AlertTriangle
            size={32}
            className="text-red-600"
          />

          <h3 className="text-xl font-bold text-gray-900">
            Delete Room?
          </h3>
        </div>

        <p className="mb-8 px-6 text-sm text-gray-500">
          Are you sure you want to delete
          {" "}
          <span className="text-base font-semibold text-gray-700">
            "{roomToDelete.room_name}"
          </span>
          ?
        </p>

        <div className="flex justify-center gap-4">
          <button
            type="button"
            onClick={() => setIsDeleteModalOpen(false)}
            disabled={isDeleting}
            className="w-full rounded-lg bg-gray-100 px-4 py-2 font-semibold cursor-pointer text-gray-700 transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleDeleteRoom}
            disabled={isDeleting}
            className="flex w-full items-center justify-center gap-2 cursor-pointer rounded-lg bg-red-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting && (
              <Loader2 size={16} className="animate-spin" />
            )}
            {isDeleting ? "Deleting..." : "Yes, Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}