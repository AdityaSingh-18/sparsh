"use client";

import { Loader2, Trash2, X } from "lucide-react";
import { useState } from "react";

import { showToast } from "../../ui/Toast";

type SelectedUser = {
  id: number;
  name: string;
  email: string;
};

type DeleteUserModalProps = {
  user: SelectedUser | null;
  onClose: () => void;
  onDeleted: () => void;
};

type DeleteResponse = {
  success?: boolean;
  message?: string;
  error?: string;
};

const getInitials = (name: string) => {
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return "U";
  }

  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }

  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
};

export default function DeleteUserModal({
  user,
  onClose,
  onDeleted,
}: DeleteUserModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleClose = () => {
    if (!isDeleting) {
      onClose();
    }
  };

  const handleDelete = async () => {
    if (!user) return;

    setIsDeleting(true);

    try {
      const response = await fetch(`/api/users/${user.id}`, {
        method: "DELETE",
      });

      const result = (await response.json()) as DeleteResponse;

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to delete panel user.");
      }

      showToast(
        result.message || "Panel user deleted successfully.",
        "success",
      );

      onDeleted();
    } catch (error) {
      console.error("Delete panel user error:", error);

      showToast(
        error instanceof Error ? error.message : "Failed to delete panel user.",
        "error",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  if (!user) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-red-500">
              Delete User
            </p>

            <h2 className="mt-1 font-serif text-xl font-bold text-[#0F2C23]">
              Confirm deletion
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isDeleting}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034] disabled:opacity-50"
            aria-label="Close delete user modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Trash2 size={22} />
            </div>

            <div>
              <h3 className="text-base font-bold text-[#0F2C23]">
                Delete this user?
              </h3>

              <p className="mt-1 text-sm leading-6 text-gray-500">
                This account will be permanently removed from the panel.
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-3 rounded-xl border border-gray-100 bg-[#f8faf9] p-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-sm font-extrabold tracking-wide text-[#0F2C23] shadow-sm">
              {getInitials(user.name)}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#334155]">
                {user.name}
              </p>

              <p className="mt-0.5 truncate text-xs text-gray-400">
                {user.email}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-gray-100 bg-[#f8faf9] px-5 py-4">
          <button
            type="button"
            onClick={handleClose}
            disabled={isDeleting}
            className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-red-700 disabled:opacity-60"
          >
            {isDeleting ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Trash2 size={17} />
            )}

            {isDeleting ? "Deleting..." : "Delete User"}
          </button>
        </div>
      </div>
    </div>
  );
}