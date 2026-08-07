"use client";

import {
  Check,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import type { Dispatch, SetStateAction } from "react";

export type PartyCategoryForm = {
  id: number | null;
  categoryName: string;
  maxSelection: string;
  sortOrder: string;
  items: string[];
  isActive: boolean;
};

type PartyCategoryModalProps = {
  mode: "add" | "edit";
  formData: PartyCategoryForm;
  setFormData: Dispatch<SetStateAction<PartyCategoryForm>>;
  categoryCount: number;
  isSaving: boolean;
  onClose: () => void;
  onSave: () => void;
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10";

export default function PartyCategoryModal({
  mode,
  formData,
  setFormData,
  categoryCount,
  isSaving,
  onClose,
  onSave,
}: PartyCategoryModalProps) {
  const addItem = () => {
    setFormData((previous) => ({
      ...previous,
      items: [...previous.items, ""],
    }));
  };

  const updateItem = (index: number, value: string) => {
    setFormData((previous) => ({
      ...previous,
      items: previous.items.map((item, itemIndex) =>
        itemIndex === index ? value : item,
      ),
    }));
  };

  const removeItem = (index: number) => {
    setFormData((previous) => ({
      ...previous,
      items: previous.items.filter((_, itemIndex) => itemIndex !== index),
    }));
  };

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSaving) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label={mode === "add" ? "Add party menu category" : "Edit party menu category"}
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-100 px-5 py-4 sm:px-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Party Menu
            </p>
            <h2 className="mt-0.5 font-serif text-xl font-bold text-[#0F2C23]">
              {mode === "add" ? "Add Menu Category" : "Edit Menu Category"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034] disabled:opacity-50"
            aria-label="Close category form"
          >
            <X size={18} />
          </button>
        </div>

        <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto bg-[#f8faf9] p-5 sm:p-6">
          <div className="space-y-5">
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="mb-4">
                <h3 className="font-bold text-[#0F2C23]">Category Details</h3>
                <p className="mt-1 text-xs text-gray-400">
                  Set the category name and how many items can be selected from it.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-500">
                    Category Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.categoryName}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        categoryName: event.target.value,
                      }))
                    }
                    placeholder="Example: Starters"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-500">
                    Maximum Selection
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={formData.maxSelection}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        maxSelection: event.target.value,
                      }))
                    }
                    className={inputClass}
                  />
                  <p className="mt-1.5 text-xs text-gray-400">
                    Example: 2 means the customer can choose up to 2 items.
                  </p>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-500">
                    Display Order
                  </label>

                  <select
                    value={formData.sortOrder}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        sortOrder: event.target.value,
                      }))
                    }
                    className={inputClass}
                  >
                    {Array.from(
                      {
                        length:
                          mode === "add"
                            ? categoryCount + 1
                            : Math.max(categoryCount, 1),
                      },
                      (_, index) => index + 1,
                    ).map((position) => (
                      <option
                        key={position}
                        value={String(position)}
                      >
                        Position {position}
                      </option>
                    ))}
                  </select>

                  <p className="mt-1.5 text-xs text-gray-400">
                    Changing the position automatically reorders the other categories.
                  </p>
                </div>
              </div>

              {mode === "edit" && (
                <button
                  type="button"
                  onClick={() =>
                    setFormData((previous) => ({
                      ...previous,
                      isActive: !previous.isActive,
                    }))
                  }
                  className={`mt-5 flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors ${
                    formData.isActive
                      ? "border-emerald-200 bg-emerald-50"
                      : "border-gray-200 bg-gray-50"
                  }`}
                >
                  <div>
                    <p
                      className={`text-sm font-bold ${
                        formData.isActive ? "text-emerald-800" : "text-gray-600"
                      }`}
                    >
                      Category Active
                    </p>
                    <p className="mt-0.5 text-xs text-gray-400">
                      Active categories are available in Party Booking.
                    </p>
                  </div>

                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-md border ${
                      formData.isActive
                        ? "border-emerald-700 bg-emerald-700 text-white"
                        : "border-gray-300 bg-white text-transparent"
                    }`}
                  >
                    <Check size={15} strokeWidth={3} />
                  </span>
                </button>
              )}
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold text-[#0F2C23]">Menu Items</h3>
                  <p className="mt-1 text-xs text-gray-400">
                    Add the items available under this category.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addItem}
                  disabled={isSaving}
                  className="flex items-center gap-2 rounded-lg bg-[#f8f3eb] px-3 py-2 text-xs font-bold text-[#8c6b3f] transition-colors hover:bg-[#f0e5d4] disabled:opacity-50"
                >
                  <Plus size={14} />
                  Add Item
                </button>
              </div>

              <div className="space-y-3">
                {formData.items.map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#f4f8f6] text-xs font-bold text-[#0F2C23]">
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <input
                      type="text"
                      value={item}
                      onChange={(event) => updateItem(index, event.target.value)}
                      placeholder={`Menu item ${index + 1}`}
                      className={inputClass}
                    />

                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      disabled={isSaving || formData.items.length <= 1}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-red-100 bg-red-50 text-red-500 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-30"
                      aria-label={`Remove item ${index + 1}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-gray-100 bg-white px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onSave}
            disabled={isSaving}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#0F2C23] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}
            {isSaving ? "Saving..." : mode === "add" ? "Add Category" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}