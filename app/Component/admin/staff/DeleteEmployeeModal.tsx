"use client";

import { AlertTriangle, Loader2 } from "lucide-react";

type EmployeeToDelete = {
  id: number;
  fullName: string;
  employeeCode?: string;
};

type DeleteEmployeeModalProps = {
  employeeToDelete: EmployeeToDelete;
  setIsDeleteModalOpen: (value: boolean) => void;
  handleDeleteEmployee: () => void | Promise<void>;
  isDeleting?: boolean;
};

export default function DeleteEmployeeModal({
  employeeToDelete,
  setIsDeleteModalOpen,
  handleDeleteEmployee,
  isDeleting = false,
}: DeleteEmployeeModalProps) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isDeleting) {
          setIsDeleteModalOpen(false);
        }
      }}
    >
      <div className="w-full max-w-md rounded-2xl bg-white px-8 py-6 text-center shadow-xl">
        <div className="mb-4 flex w-full items-center justify-center gap-2">
          <AlertTriangle size={32} className="text-red-600" />

          <h3 className="text-xl font-bold text-gray-900">Delete Employee?</h3>
        </div>

        <p className="mb-8 px-6 text-sm text-gray-500">
          Are you sure you want to delete{" "}
          <span className="text-base font-semibold text-gray-700">
            &quot;{employeeToDelete.fullName}&quot;
          </span>
          {employeeToDelete.employeeCode ? (
            <>
              {" "}
              <span className="whitespace-nowrap text-sm font-semibold text-gray-500">
                ({employeeToDelete.employeeCode})
              </span>
            </>
          ) : null}
          ?
        </p>

        <div className="flex justify-center gap-4">
          <button
            type="button"
            onClick={() => setIsDeleteModalOpen(false)}
            disabled={isDeleting}
            className="w-full cursor-pointer rounded-lg bg-gray-100 px-4 py-2 font-semibold text-gray-700 transition-colors hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleDeleteEmployee}
            disabled={isDeleting}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting ? <Loader2 size={16} className="animate-spin" /> : null}

            {isDeleting ? "Deleting..." : "Yes, Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
