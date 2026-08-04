"use client";

import { X } from "lucide-react";
import InspectionReport from "./InspectionReport";

type InspectionModalProps = {
  room: any;
  canEdit: boolean;
  onClose: () => void;
};

export default function InspectionModal({
  room,
  canEdit,
  onClose,
}: InspectionModalProps) {
  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-100 bg-white px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Room Operations
            </p>

            <h2 className="mt-0.5 truncate font-serif text-lg font-bold text-[#0F2C23] sm:text-xl">
              Inspection Report
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034]"
            aria-label="Close inspection report"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        <div className="custom-scrollbar overflow-y-auto bg-[#f8faf9]">
          <InspectionReport room={room} canEdit={canEdit} onSaved={onClose} />
        </div>

        <style
          dangerouslySetInnerHTML={{
            __html: `
              .custom-scrollbar::-webkit-scrollbar {
                width: 7px;
                height: 7px;
              }

              .custom-scrollbar::-webkit-scrollbar-track {
                background: #f1f5f9;
              }

              .custom-scrollbar::-webkit-scrollbar-thumb {
                background: #cbd5e1;
                border-radius: 999px;
              }

              .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                background: #94a3b8;
              }
            `,
          }}
        />
      </div>
    </div>
  );
}