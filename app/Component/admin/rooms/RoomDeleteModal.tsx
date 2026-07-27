"use client";

import { AlertTriangle } from "lucide-react";

export default function RoomDeleteModal({
  roomToDelete,
  setIsDeleteModalOpen,
  handleDeleteRoom,
}: any) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl p-6 text-center shadow-xl w-full max-w-sm">
        <AlertTriangle size={32} className="text-red-600 mx-auto mb-4" />
        <h3 className="text-xl font-bold mb-2">Delete Room?</h3>
        <p className="text-sm text-gray-500 mb-6">Are you sure you want to delete "{roomToDelete.room_name}"?</p>
        <div className="flex gap-3 justify-center">
          <button onClick={() => setIsDeleteModalOpen(false)} className="px-4 py-2.5 bg-gray-100 rounded-lg w-full font-semibold">Cancel</button>
          <button onClick={handleDeleteRoom} className="px-4 py-2.5 bg-red-600 text-white rounded-lg w-full font-semibold">Yes, Delete</button>
        </div>
      </div>
    </div>
  );
}