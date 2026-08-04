"use client";

import { useEffect, useState } from "react";

import {
  ArrowDown,
  ArrowUp,
  Barcode,
  Building2,
  CalendarDays,
  Edit2,
  Hash,
  History,
  IndianRupee,
  Loader2,
  Package,
  Scale,
  Tag,
  User,
  X,
} from "lucide-react";

type ViewInventoryModalProps = {
  isOpen: boolean;
  itemId: number | null;
  canEdit: boolean;
  onClose: () => void;
  onEdit: (itemId: number) => void;
};

const formatDate = (value: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function ViewInventoryModal({
  isOpen,
  itemId,
  canEdit,
  onClose,
  onEdit,
}: ViewInventoryModalProps) {
  const [loading, setLoading] = useState(false);
  const [details, setDetails] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!isOpen || !itemId) return;

    const fetchDetails = async () => {
      setLoading(true);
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
            "Item details API returned HTML instead of JSON. Check app/api/inventory/[itemId]/route.ts.",
          );
        }

        if (!response.ok || !result.success) {
          throw new Error(result.error || "Failed to fetch item details.");
        }

        setDetails(result);
      } catch (error) {
        console.error("Item details error:", error);
        setDetails(null);
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Failed to fetch item details.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [isOpen, itemId]);

  if (!isOpen) return null;

  const item = details?.item;
  const summary = details?.summary;
  const latestPurchase = details?.latestPurchase;
  const transactions = Array.isArray(details?.transactions)
    ? details.transactions
    : [];

  const statusClass =
    item?.status === "In Stock"
      ? "bg-green-50 text-green-700 border-green-100"
      : item?.status === "Low Stock"
        ? "bg-amber-50 text-amber-700 border-amber-100"
        : "bg-red-50 text-red-600 border-red-100";

  const itemRows = item
    ? [
        { label: "Item Code", value: item.itemCode, icon: Hash },
        { label: "Category", value: item.category, icon: Tag },
        { label: "Unit", value: item.unit, icon: Scale },
        ...(item.brand && item.brand !== "—"
          ? [{ label: "Brand", value: item.brand, icon: Building2 }]
          : []),
        ...(item.barcode && item.barcode !== "—"
          ? [{ label: "Barcode", value: item.barcode, icon: Barcode }]
          : []),
        ...(item.createdAt
          ? [
              {
                label: "Created",
                value: formatDate(item.createdAt),
                icon: CalendarDays,
              },
            ]
          : []),
      ]
    : [];

  const purchaseRows = latestPurchase
    ? [
        ...(latestPurchase.supplier?.name
          ? [{ label: "Supplier", value: latestPurchase.supplier.name }]
          : []),
        ...(latestPurchase.invoiceNo && latestPurchase.invoiceNo !== "—"
          ? [{ label: "Invoice", value: latestPurchase.invoiceNo }]
          : []),
        {
          label: "Purchase Date",
          value: formatDate(latestPurchase.transactionDate),
        },
        {
          label: "Quantity",
          value: `${Number(latestPurchase.quantity).toLocaleString("en-IN")} ${item?.unit || ""}`,
        },
        {
          label: "Unit Price",
          value: `₹ ${Number(latestPurchase.unitPrice).toLocaleString("en-IN")}`,
        },
        ...(Number(latestPurchase.discountAmount || 0) > 0
          ? [
              {
                label: "Discount",
                value: `₹ ${Number(latestPurchase.discountAmount).toLocaleString("en-IN")}`,
              },
            ]
          : []),
        {
          label: "Total",
          value: `₹ ${Number(latestPurchase.totalAmount).toLocaleString("en-IN")}`,
        },
        ...(latestPurchase.createdBy && latestPurchase.createdBy !== "—"
          ? [{ label: "Added By", value: latestPurchase.createdBy }]
          : []),
      ]
    : [];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-6xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="px-5 sm:px-7 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 bg-white">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Inventory Overview
            </p>
            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#0F2C23] truncate mt-0.5">
              Item Details
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#0F2C23] text-white flex items-center justify-center shrink-0 hover:bg-[#1a4034] transition-colors"
            aria-label="Close item details"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        <div className="overflow-y-auto custom-scrollbar bg-[#f8faf9]">
          {loading ? (
            <div className="min-h-[430px] flex flex-col items-center justify-center gap-4 px-5 py-12">
              <Loader2 className="animate-spin text-[#0F2C23]" size={40} />
              <p className="text-sm font-medium text-gray-500">
                Fetching inventory details...
              </p>
            </div>
          ) : errorMessage ? (
            <div className="min-h-[360px] flex flex-col items-center justify-center px-5 py-12 text-center">
              <div className="w-14 h-14 rounded-full bg-red-50 text-red-500 flex items-center justify-center mb-4">
                <Package size={24} />
              </div>
              <h3 className="text-lg font-bold text-[#0F2C23]">
                Item details could not be loaded
              </h3>
              <p className="text-sm text-gray-500 mt-2 max-w-lg">
                {errorMessage}
              </p>
            </div>
          ) : item ? (
            <div className="p-4 sm:p-6 lg:p-7 space-y-5">
              <section className="relative overflow-hidden rounded-2xl bg-[#0F2C23] p-5 shadow-sm sm:p-7">
                {/* Decorative background */}
                <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[35px] border-white/5" />
                <div className="pointer-events-none absolute -bottom-24 right-20 h-48 w-48 rounded-full bg-[#b89565]/10" />

                <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-4 sm:gap-5">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-[#d6bd93] shadow-lg backdrop-blur-sm sm:h-16 sm:w-16">
                      <Package size={27} strokeWidth={1.8} />
                    </div>

                    <div className="min-w-0">
                      <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#d6bd93]">
                        Inventory Item
                      </p>

                      <h3 className="truncate font-serif text-2xl font-bold text-white sm:text-3xl">
                        {item.name}
                      </h3>

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-white/60">
                        <span>{item.itemCode}</span>

                        <span className="text-white/25">•</span>

                        <span>{item.category}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2 self-start sm:self-auto">
                    <span
                      className={`inline-flex rounded-full border px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wide ${statusClass}`}
                    >
                      {item.status}
                    </span>

                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => onEdit(item.id)}
                        className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                      >
                        <Edit2 size={16} />
                        Edit
                      </button>
                    )}
                  </div>
                </div>
              </section>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {[
                  {
                    label: "Current Stock",
                    value: `${Number(item.currentStock).toLocaleString("en-IN")} ${item.unit}`,
                  },
                  {
                    label: "Minimum Stock",
                    value: `${Number(item.minStockLevel).toLocaleString("en-IN")} ${item.unit}`,
                  },
                  {
                    label: "Latest Unit Price",
                    value: `₹ ${Number(item.latestUnitPrice).toLocaleString("en-IN")}`,
                  },
                  {
                    label: "Current Value",
                    value: `₹ ${Number(item.totalValue).toLocaleString("en-IN")}`,
                  },
                ].map((card) => (
                  <div
                    key={card.label}
                    className="rounded-2xl border border-gray-100 bg-white p-4 sm:p-5 shadow-sm min-w-0"
                  >
                    <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      {card.label}
                    </p>
                    <p className="text-base sm:text-xl font-bold text-[#0F2C23] mt-1.5 break-words">
                      {card.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm min-w-0">
                  <h3 className="text-base font-bold text-[#0F2C23] mb-4">
                    Item Information
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                    {itemRows.map(({ label, value, icon: Icon }) => (
                      <div
                        key={label}
                        className="flex items-start justify-between gap-4 py-3.5 border-b border-gray-100 min-w-0"
                      >
                        <span className="text-sm text-gray-500 flex items-center gap-2 shrink-0">
                          <Icon size={15} className="text-gray-400" />
                          {label}
                        </span>
                        <span className="text-sm font-semibold text-gray-800 text-right min-w-0 break-words">
                          {value || "—"}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm min-w-0">
                  <h3 className="text-base font-bold text-[#0F2C23] mb-4">
                    Stock Summary
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                    {[
                      {
                        label: "Total Received",
                        value: `${Number(summary?.totalReceived || 0).toLocaleString("en-IN")} ${item.unit}`,
                      },
                      {
                        label: "Total Issued",
                        value: `${Number(summary?.totalIssued || 0).toLocaleString("en-IN")} ${item.unit}`,
                      },
                      {
                        label: "Current Balance",
                        value: `${Number(item.currentStock).toLocaleString("en-IN")} ${item.unit}`,
                      },
                      {
                        label: "Transactions",
                        value: Number(summary?.transactionCount || 0).toLocaleString("en-IN"),
                      },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="flex items-start justify-between gap-4 py-3.5 border-b border-gray-100 min-w-0"
                      >
                        <span className="text-sm text-gray-500">
                          {row.label}
                        </span>
                        <span className="text-sm font-semibold text-gray-800 text-right">
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {latestPurchase && (
                <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-[#f8f3eb] text-[#b89565] flex items-center justify-center">
                      <IndianRupee size={19} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#0F2C23]">
                        Latest Stock Purchase
                      </h3>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Only available purchase information is shown.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6">
                    {purchaseRows.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-start justify-between gap-4 py-3 border-b border-gray-100 min-w-0"
                      >
                        <span className="text-sm text-gray-500">
                          {row.label}
                        </span>
                        <span className="text-sm font-semibold text-gray-800 text-right min-w-0 break-words">
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  {latestPurchase.notes && (
                    <div className="pt-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                        Notes
                      </p>
                      <p className="text-sm leading-6 text-gray-600">
                        {latestPurchase.notes}
                      </p>
                    </div>
                  )}
                </section>
              )}

              <section className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden min-w-0">
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-[#0F2C23]">
                      Transaction History
                    </h3>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {transactions.length} transaction
                      {transactions.length === 1 ? "" : "s"}
                    </p>
                  </div>
                  <History size={19} className="text-[#b89565]" />
                </div>

                <div className="overflow-auto max-h-[390px] custom-scrollbar">
                  <table className="w-full min-w-[900px] text-sm text-left border-collapse">
                    <thead className="sticky top-0 z-10 bg-white">
                      <tr className="border-b border-gray-100">
                        {["DATE", "TYPE", "QUANTITY", "SUPPLIER", "INVOICE", "AMOUNT", "BY"].map((header) => (
                          <th key={header} className="px-4 py-3.5 text-[11px] font-bold text-[#64748b] tracking-wider whitespace-nowrap bg-white">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {transactions.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-4 py-12 text-center text-sm text-gray-400">
                            No transactions found.
                          </td>
                        </tr>
                      ) : (
                        transactions.map((transaction: any) => (
                          <tr key={transaction.id} className="hover:bg-[#f8faf9] transition-colors">
                            <td className="px-4 py-3.5 font-medium text-gray-600 whitespace-nowrap">
                              {formatDate(transaction.transactionDate)}
                            </td>
                            <td className="px-4 py-3.5">
                              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${transaction.entryType === "IN" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
                                {transaction.entryType === "IN" ? <ArrowDown size={12} /> : <ArrowUp size={12} />}
                                Stock {transaction.entryType}
                              </span>
                            </td>
                            <td className={`px-4 py-3.5 font-bold whitespace-nowrap ${transaction.entryType === "IN" ? "text-green-700" : "text-red-600"}`}>
                              {transaction.entryType === "IN" ? "+" : "-"}
                              {Number(transaction.quantity).toLocaleString("en-IN")} {item.unit}
                            </td>
                            <td className="px-4 py-3.5 text-gray-600 whitespace-nowrap">
                              {transaction.supplierName || "—"}
                            </td>
                            <td className="px-4 py-3.5 text-gray-600 whitespace-nowrap">
                              {transaction.invoiceNo || "—"}
                            </td>
                            <td className="px-4 py-3.5 font-semibold text-gray-800 whitespace-nowrap">
                              {transaction.entryType === "IN"
                                ? `₹ ${Number(
                                    transaction.totalAmount || 0,
                                  ).toLocaleString("en-IN")}`
                                : "—"}
                            </td>
                            <td className="px-4 py-3.5 text-gray-600 whitespace-nowrap">
                              {transaction.createdBy && transaction.createdBy !== "—" ? (
                                <span className="inline-flex items-center gap-2">
                                  <User size={14} className="text-gray-400" />
                                  {transaction.createdBy}
                                </span>
                              ) : (
                                "—"
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}