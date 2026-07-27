"use client";

import React, { useEffect, useState } from "react";
import {
  Building2,
  CalendarDays,
  FileText,
  IndianRupee,
  Loader2,
  Package,
  Plus,
  X,
} from "lucide-react";
import { showToast } from "../../ui/Toast";

type AddStockModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
};

type SupplierOption = {
  id: number;
  name: string;
  supplierCode: string;
};

const getToday = () => new Date().toISOString().split("T")[0];

const initialFormData = {
  itemName: "",
  itemCode: "",
  category: "",
  unit: "",
  brand: "",
  barcode: "",
  minStockLevel: "0",
  supplierId: "",
  invoiceNo: "",
  transactionDate: getToday(),
  quantity: "",
  unitPrice: "",
  discount: "0",
  createdBy: "",
  notes: "",
};

export default function AddStockModal({
  isOpen,
  onClose,
  onSaved,
}: AddStockModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingSuppliers, setIsLoadingSuppliers] = useState(false);
  const [suppliers, setSuppliers] = useState<SupplierOption[]>([]);
  const [formData, setFormData] = useState(initialFormData);

  const quantity = Number(formData.quantity || 0);
  const unitPrice = Number(formData.unitPrice || 0);
  const discount = Number(formData.discount || 0);
  const grossAmount = quantity * unitPrice;
  const totalAmount = Math.max(grossAmount - discount, 0);

  useEffect(() => {
    if (!isOpen) return;

    const fetchSuppliers = async () => {
      setIsLoadingSuppliers(true);

      try {
        const response = await fetch("/api/inventory/suppliers", {
          cache: "no-store",
        });

        const responseText = await response.text();
        let result: any;

        try {
          result = JSON.parse(responseText);
        } catch {
          throw new Error(
            "Supplier API returned HTML instead of JSON",
          );
        }

        if (!response.ok || !result.success) {
          throw new Error(result.error || "Failed to fetch suppliers.");
        }

        setSuppliers(Array.isArray(result.data) ? result.data : []);
      } catch (error) {
        console.error("Supplier fetch error:", error);
        setSuppliers([]);
      } finally {
        setIsLoadingSuppliers(false);
      }
    };

    fetchSuppliers();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setFormData(initialFormData);
    }
  }, [isOpen]);

  const handleChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleClose = () => {
    if (isLoading) return;
    setFormData(initialFormData);
    onClose();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setIsLoading(true);

    try {
      const response = await fetch("/api/inventory/add-stock", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const responseText = await response.text();
      let result: any;

      try {
        result = JSON.parse(responseText);
      } catch {
        throw new Error(
          "Add-stock API returned HTML instead of JSON. Ensure the file is app/api/inventory/add-stock/route.ts.",
        );
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to add stock.");
      }

      showToast("Stock added successfully.", "success");
      setFormData(initialFormData);
      onSaved();
    } catch (error) {
      console.error("Add stock error:", error);

      showToast(
        error instanceof Error ? error.message : "Failed to add stock.",
        "error",
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/15";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <div className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-5xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="px-5 sm:px-7 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 bg-white">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Inventory Purchase
            </p>

            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#0F2C23] truncate mt-0.5">
              Add Stock Entry
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading}
            className="w-9 h-9 rounded-full bg-[#0F2C23] text-white flex items-center justify-center shrink-0 hover:bg-[#1a4034] transition-colors disabled:opacity-50"
            aria-label="Close add stock modal"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="overflow-y-auto custom-scrollbar bg-[#f8faf9]"
        >
          <div className="p-4 sm:p-6 lg:p-7 space-y-5">
            <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-[#f8f3eb] text-[#b89565] flex items-center justify-center">
                  <Package size={19} />
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#0F2C23]">
                    Item Information
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Existing item codes increase stock; new codes create items.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Item Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    name="itemName"
                    value={formData.itemName}
                    onChange={handleChange}
                    placeholder="Enter item name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Item Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    name="itemCode"
                    value={formData.itemCode}
                    onChange={handleChange}
                    placeholder="e.g. ITM-0001"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    placeholder="e.g. Groceries"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Unit <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    name="unit"
                    value={formData.unit}
                    onChange={handleChange}
                    placeholder="e.g. KG, Ltr, Pkt"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Brand
                  </label>
                  <input
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    placeholder="Enter brand"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Barcode
                  </label>
                  <input
                    name="barcode"
                    value={formData.barcode}
                    onChange={handleChange}
                    placeholder="Enter barcode"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Minimum Stock Level
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    name="minStockLevel"
                    value={formData.minStockLevel}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-[#E6F0ED] text-[#0F2C23] flex items-center justify-center">
                  <Building2 size={19} />
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#0F2C23]">
                    Purchase Information
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Supplier and invoice details are optional.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Supplier
                  </label>
                  <select
                    name="supplierId"
                    value={formData.supplierId}
                    onChange={handleChange}
                    disabled={isLoadingSuppliers}
                    className={inputClass}
                  >
                    <option value="">
                      {isLoadingSuppliers
                        ? "Loading suppliers..."
                        : "No supplier"}
                    </option>

                    {suppliers.map((supplier) => (
                      <option key={supplier.id} value={supplier.id}>
                        {supplier.name} ({supplier.supplierCode})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Invoice Number
                  </label>
                  <input
                    name="invoiceNo"
                    value={formData.invoiceNo}
                    onChange={handleChange}
                    placeholder="Enter invoice number"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Transaction Date <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <CalendarDays
                      size={16}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                    />
                    <input
                      required
                      type="date"
                      max={getToday()}
                      name="transactionDate"
                      value={formData.transactionDate}
                      onChange={handleChange}
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Added By
                  </label>
                  <input
                    name="createdBy"
                    value={formData.createdBy}
                    onChange={handleChange}
                    placeholder="e.g. Admin"
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-[#f8f3eb] text-[#b89565] flex items-center justify-center">
                  <IndianRupee size={19} />
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#0F2C23]">
                    Stock and Amount
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Total is calculated after discount.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Quantity <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleChange}
                    placeholder="0"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Unit Price <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    name="unitPrice"
                    value={formData.unitPrice}
                    onChange={handleChange}
                    placeholder="0.00"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Discount
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    name="discount"
                    value={formData.discount}
                    onChange={handleChange}
                    placeholder="0.00"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Total Amount
                  </label>
                  <div className="w-full rounded-xl border border-[#d8c39f] bg-[#f8f3eb] px-4 py-3 text-sm font-bold text-[#0F2C23]">
                    ₹ {totalAmount.toLocaleString("en-IN")}
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <FileText size={18} className="text-[#b89565]" />
                <h3 className="text-base font-bold text-[#0F2C23]">
                  Notes
                </h3>
              </div>

              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={3}
                placeholder="Enter purchase notes..."
                className={`${inputClass} resize-none`}
              />
            </section>
          </div>

          <div className="px-5 sm:px-7 py-4 border-t border-gray-100 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 bg-white sticky bottom-0">
            <button
              type="button"
              onClick={handleClose}
              disabled={isLoading}
              className="w-full sm:w-auto px-5 py-2.5 rounded-lg border border-gray-200 bg-white font-semibold text-sm text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full sm:w-auto min-w-[145px] px-5 py-2.5 rounded-lg bg-[#0F2C23] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#1a4034] transition-colors shadow-md disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Plus size={17} />
                  Save Stock
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}