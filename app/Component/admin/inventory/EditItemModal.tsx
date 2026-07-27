"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Barcode,
  Building2,
  Hash,
  Loader2,
  Package,
  Save,
  Scale,
  Tag,
  X,
} from "lucide-react";
import { showToast } from "../../ui/Toast";

type EditItemModalProps = {
  isOpen: boolean;
  itemId: number | null;
  onClose: () => void;
  onSaved: () => void;
};

const initialForm = {
  itemName: "",
  itemCode: "",
  category: "",
  unit: "",
  brand: "",
  barcode: "",
  currentStock: "0",
  minStockLevel: "0",
  changedBy: "",
};

export default function EditItemModal({
  isOpen,
  itemId,
  onClose,
  onSaved,
}: EditItemModalProps) {
  const [formData, setFormData] = useState(initialForm);
  const [isFetching, setIsFetching] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!isOpen || !itemId) return;

    const fetchItem = async () => {
      setIsFetching(true);
      setErrorMessage("");

      try {
        const response = await fetch(`/api/inventory/${itemId}`, {
          cache: "no-store",
        });
        const responseText = await response.text();
        let result: any;

        try {
          result = JSON.parse(responseText);
        } catch {
          throw new Error(
            "Edit item API returned HTML instead of JSON. Check app/api/inventory/[itemId]/route.ts.",
          );
        }

        if (!response.ok || !result.success || !result.item) {
          throw new Error(result.error || "Failed to fetch item.");
        }

        const item = result.item;
        setFormData({
          itemName: item.name || "",
          itemCode: item.itemCode || "",
          category: item.category || "",
          unit: item.unit || "",
          brand: item.brand === "—" ? "" : item.brand || "",
          barcode: item.barcode === "—" ? "" : item.barcode || "",
          currentStock: String(item.currentStock ?? 0),
          minStockLevel: String(item.minStockLevel ?? 0),
          changedBy: "",
        });
      } catch (error) {
        console.error("Edit item fetch error:", error);
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to fetch item.",
        );
      } finally {
        setIsFetching(false);
      }
    };

    fetchItem();
  }, [isOpen, itemId]);

  const currentStock = Number(formData.currentStock || 0);
  const minStockLevel = Number(formData.minStockLevel || 0);

  const derivedStatus = useMemo(() => {
    if (!Number.isFinite(currentStock) || currentStock <= 0) {
      return "Out of Stock";
    }
    if (Number.isFinite(minStockLevel) && currentStock <= minStockLevel) {
      return "Low Stock";
    }
    return "In Stock";
  }, [currentStock, minStockLevel]);

  const statusClass =
    derivedStatus === "In Stock"
      ? "bg-green-50 text-green-700 border-green-100"
      : derivedStatus === "Low Stock"
        ? "bg-amber-50 text-amber-700 border-amber-100"
        : "bg-red-50 text-red-600 border-red-100";

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/15";

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleClose = () => {
    if (isSaving) return;
    setFormData(initialForm);
    setErrorMessage("");
    onClose();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!itemId) return;

    setIsSaving(true);

    try {
      const response = await fetch(`/api/inventory/${itemId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const responseText = await response.text();
      let result: any;

      try {
        result = JSON.parse(responseText);
      } catch {
        throw new Error(
          "Edit item API returned HTML instead of JSON. Check the dynamic inventory route.",
        );
      }

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to update item.");
      }

      showToast("Inventory item updated successfully.", "success");
      onSaved();
    } catch (error) {
      console.error("Edit item error:", error);
      showToast(
        error instanceof Error ? error.message : "Failed to update item.",
        "error",
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <div className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="px-5 sm:px-7 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 bg-white">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Inventory Management
            </p>
            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#0F2C23] truncate mt-0.5">
              Edit Item
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isSaving}
            className="w-9 h-9 rounded-full bg-[#0F2C23] text-white flex items-center justify-center shrink-0 hover:bg-[#1a4034] transition-colors disabled:opacity-50"
            aria-label="Close edit item modal"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        {isFetching ? (
          <div className="min-h-[400px] flex flex-col items-center justify-center gap-4 bg-[#f8faf9]">
            <Loader2 size={38} className="animate-spin text-[#0F2C23]" />
            <p className="text-sm font-medium text-gray-500">
              Loading item information...
            </p>
          </div>
        ) : errorMessage ? (
          <div className="min-h-[360px] flex flex-col items-center justify-center px-5 py-12 text-center bg-[#f8faf9]">
            <div className="w-14 h-14 rounded-full bg-red-50 text-red-500 flex items-center justify-center mb-4">
              <AlertTriangle size={24} />
            </div>
            <h3 className="text-lg font-bold text-[#0F2C23]">
              Item could not be loaded
            </h3>
            <p className="text-sm text-gray-500 mt-2 max-w-lg">
              {errorMessage}
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="overflow-y-auto custom-scrollbar bg-[#f8faf9]"
          >
            <div className="p-4 sm:p-6 lg:p-7 space-y-5">
              <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#f8f3eb] text-[#b89565] flex items-center justify-center">
                      <Package size={19} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#0F2C23]">
                        Item Information
                      </h3>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Update the item master details.
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex self-start sm:self-auto px-3.5 py-1.5 rounded-full border text-[11px] font-bold uppercase tracking-wide ${statusClass}`}
                  >
                    {derivedStatus}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <Package size={14} className="text-gray-400" />
                      Item Name
                    </label>
                    <input required name="itemName" value={formData.itemName} onChange={handleChange} className={inputClass} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <Hash size={14} className="text-gray-400" />
                      Item Code
                    </label>
                    <input required name="itemCode" value={formData.itemCode} onChange={handleChange} className={inputClass} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <Tag size={14} className="text-gray-400" />
                      Category
                    </label>
                    <input required name="category" value={formData.category} onChange={handleChange} className={inputClass} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <Scale size={14} className="text-gray-400" />
                      Unit
                    </label>
                    <input required name="unit" value={formData.unit} onChange={handleChange} className={inputClass} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <Building2 size={14} className="text-gray-400" />
                      Brand
                    </label>
                    <input name="brand" value={formData.brand} onChange={handleChange} placeholder="Optional" className={inputClass} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                      <Barcode size={14} className="text-gray-400" />
                      Barcode
                    </label>
                    <input name="barcode" value={formData.barcode} onChange={handleChange} placeholder="Optional" className={inputClass} />
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl bg-[#E6F0ED] text-[#0F2C23] flex items-center justify-center">
                    <AlertTriangle size={19} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#0F2C23]">
                      Stock Levels
                    </h3>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Status is calculated automatically from these values.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Current Stock
                    </label>
                    <input required type="number" min="0" step="0.01" name="currentStock" value={formData.currentStock} onChange={handleChange} className={inputClass} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Minimum Stock Level
                    </label>
                    <input required type="number" min="0" step="0.01" name="minStockLevel" value={formData.minStockLevel} onChange={handleChange} className={inputClass} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Updated By
                    </label>
                    <input name="changedBy" value={formData.changedBy} onChange={handleChange} placeholder="Optional" className={inputClass} />
                    <p className="text-xs text-gray-400 mt-2">
                      When current stock changes, an IN or OUT adjustment entry is added automatically to keep transaction history aligned.
                    </p>
                  </div>
                </div>
              </section>
            </div>

            <div className="px-5 sm:px-7 py-4 border-t border-gray-100 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 bg-white sticky bottom-0">
              <button type="button" onClick={handleClose} disabled={isSaving} className="w-full sm:w-auto px-5 py-2.5 rounded-lg border border-gray-200 bg-white font-semibold text-sm text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50">
                Cancel
              </button>
              <button type="submit" disabled={isSaving} className="w-full sm:w-auto min-w-[145px] px-5 py-2.5 rounded-lg bg-[#0F2C23] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#1a4034] transition-colors shadow-md disabled:opacity-60">
                {isSaving ? (
                  <><Loader2 size={17} className="animate-spin" />Saving...</>
                ) : (
                  <><Save size={17} />Save Changes</>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}