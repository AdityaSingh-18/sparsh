"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  useDashboardAccess,
} from "@/lib/auth/DashboardAccessContext";

import toast, { Toaster } from "react-hot-toast";
import {
  AlertTriangle,
  Archive,
  IndianRupee,
  Package,
  Plus,
  XOctagon,
} from "lucide-react";

import InventoryTable from "../../Component/admin/inventory/InventoryTable";
import AddInventoryModal from "../../Component/admin/inventory/AddInventoryModal";
import ViewInventoryModal from "../../Component/admin/inventory/ViewInventoryModal";
import EditInventoryModal from "../../Component/admin/inventory/EditInventoryModal";
import DeleteInventoryModal from "../../Component/admin/inventory/DeleteInventoryModal";

const getToday = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
};

const emptyStats = {
  totalItems: 0,
  inStock: 0,
  lowStock: 0,
  outOfStock: 0,
  totalValue: 0,
};

const emptyPagination = {
  currentPage: 1,
  pageSize: 10,
  totalItems: 0,
  totalPages: 0,
};

const InventoryDashboard = () => {
  const { can } = useDashboardAccess();

  const canAdd = can(
    "inventory",
    "add",
  );

  const canEdit = can(
    "inventory",
    "edit",
  );

  const canDelete = can(
    "inventory",
    "delete",
  );

  const today = getToday();

  const [entries, setEntries] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState(today);
  const [currentPage, setCurrentPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const [editItemId, setEditItemId] = useState<number | null>(null);
  const [itemToDelete, setItemToDelete] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [stats, setStats] = useState(emptyStats);
  const [pagination, setPagination] = useState(emptyPagination);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setCurrentPage(1);
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [searchTerm]);

  useEffect(() => {
    const fetchInventory = async () => {
      try {
        setLoading(true);
        setErrorMessage("");

        const params = new URLSearchParams({
          page: currentPage.toString(),
          category: categoryFilter,
          status: statusFilter,
        });

        if (debouncedSearch) {
          params.set("search", debouncedSearch);
        }

        if (fromDate) {
          params.set("fromDate", fromDate);
        }

        if (toDate) {
          params.set("toDate", toDate);
        }

        const response = await fetch(
          `/api/inventory?${params.toString()}`,
          { cache: "no-store" },
        );

        const responseText = await response.text();
        let result: any;

        try {
          result = JSON.parse(responseText);
        } catch {
          throw new Error(
            "Inventory API returned HTML instead of JSON. Check app/api/inventory/route.ts.",
          );
        }

        if (!response.ok || !result.success) {
          throw new Error(result.error || "Failed to load inventory.");
        }

        setEntries(Array.isArray(result.data) ? result.data : []);
        setStats(result.stats || emptyStats);
        setPagination(result.pagination || emptyPagination);
        setCategories(
          Array.isArray(result.filters?.categories)
            ? result.filters.categories
            : [],
        );

        if (
          result.pagination?.currentPage &&
          result.pagination.currentPage !== currentPage
        ) {
          setCurrentPage(result.pagination.currentPage);
        }
      } catch (error) {
        console.error("Inventory fetch error:", error);
        setEntries([]);
        setStats(emptyStats);
        setPagination(emptyPagination);
        setErrorMessage(
          error instanceof Error ? error.message : "Failed to load inventory.",
        );
      } finally {
        setLoading(false);
      }
    };

    void fetchInventory();
  }, [
    currentPage,
    categoryFilter,
    statusFilter,
    debouncedSearch,
    fromDate,
    toDate,
    refreshKey,
  ]);

  const handleFromDateChange = (value: string) => {
    const safeValue = value && value > today ? today : value;
    setFromDate(safeValue);

    if (safeValue && toDate && safeValue > toDate) {
      setToDate(safeValue);
    }

    setCurrentPage(1);
  };

  const handleToDateChange = (value: string) => {
    const safeValue = value && value > today ? today : value;

    if (fromDate && safeValue && safeValue < fromDate) {
      return;
    }

    setToDate(safeValue);
    setCurrentPage(1);
  };

  const clearDates = () => {
    setFromDate("");
    setToDate(today);
    setCurrentPage(1);
  };

  const handleDeleteItem = async () => {
    if (!canDelete) {
      toast.error("You do not have permission to delete inventory items.");
      return;
    }

    const itemId = Number(itemToDelete?.itemId);

    if (!Number.isInteger(itemId) || itemId <= 0) {
      toast.error("Invalid inventory item.");
      return;
    }

    setIsDeleting(true);
    const toastId = toast.loading("Deleting inventory item...");

    try {
      const response = await fetch(`/api/inventory/${itemId}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to delete inventory item.");
      }

      toast.success("Inventory item deleted successfully.", {
        id: toastId,
      });

      setItemToDelete(null);
      setSelectedItemId(null);
      setEditItemId(null);
      setCurrentPage(1);
      setRefreshKey((previous) => previous + 1);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to delete inventory item.",
        { id: toastId },
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const statCards = [
    {
      title: "Total Items",
      count: stats.totalItems.toLocaleString("en-IN"),
      icon: Package,
    },
    {
      title: "In Stock",
      count: stats.inStock.toLocaleString("en-IN"),
      icon: Archive,
    },
    {
      title: "Low Stock",
      count: stats.lowStock.toLocaleString("en-IN"),
      icon: AlertTriangle,
    },
    {
      title: "Out of Stock",
      count: stats.outOfStock.toLocaleString("en-IN"),
      icon: XOctagon,
    },
    {
      title: "Total Stock-up Value",
      count: `₹ ${Number(stats.totalValue || 0).toLocaleString("en-IN")}`,
      icon: IndianRupee,
    },
  ];

  return (
    <div className="relative grid w-full min-w-0 max-w-full grid-cols-1 gap-6">
      <Toaster position="top-right" reverseOrder={false} />

      <div className="flex w-full flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#0F2C23]">
            Inventory Ledger
          </h1>

          <div className="mt-1 flex items-center gap-2 text-sm text-gray-500">
            <Link
              href="/dashboard"
              className="transition-colors hover:text-[#b89565]"
            >
              Dashboard
            </Link>

            <span>›</span>

            <span className="font-medium text-gray-700">
              Inventory Ledger
            </span>
          </div>
        </div>

        {canAdd && (
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 py-2.5 text-sm font-medium text-white shadow-md transition-colors hover:bg-[#1a4034] md:w-auto"
          >
            <Plus size={18} />
            Add Stock
          </button>
        )}
      </div>

      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((stat) => (
          <div
            key={stat.title}
            className="flex w-full items-center gap-4 overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-[#b89565]">
              <stat.icon size={20} strokeWidth={2} />
            </div>

            <div className="w-full truncate">
              <p className="mb-0.5 truncate text-xs font-semibold text-gray-500">
                {stat.title}
              </p>

              <h3 className="truncate text-xl font-bold text-[#0F2C23]">
                {stat.count}
              </h3>
            </div>
          </div>
        ))}
      </div>

      <InventoryTable
        canEdit={canEdit}
        canDelete={canDelete}
        entries={entries}
        categories={categories}
        loading={loading}
        errorMessage={errorMessage}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        categoryFilter={categoryFilter}
        onCategoryChange={(value) => {
          setCategoryFilter(value);
          setCurrentPage(1);
        }}
        statusFilter={statusFilter}
        onStatusChange={(value) => {
          setStatusFilter(value);
          setCurrentPage(1);
        }}
        fromDate={fromDate}
        toDate={toDate}
        today={today}
        onFromDateChange={handleFromDateChange}
        onToDateChange={handleToDateChange}
        onClearDates={clearDates}
        pagination={pagination}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        onRefresh={() => setRefreshKey((previous) => previous + 1)}
        onView={(itemId) => setSelectedItemId(itemId)}
        onEdit={(itemId) => setEditItemId(itemId)}
        onDelete={(item) => setItemToDelete(item)}
      />

      {canAdd && (
        <AddInventoryModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSaved={() => {
            setIsModalOpen(false);
            setCurrentPage(1);
            setRefreshKey((previous) => previous + 1);
          }}
        />
      )}

      <ViewInventoryModal
        isOpen={selectedItemId !== null}
        itemId={selectedItemId}
        canEdit={canEdit}
        onClose={() => setSelectedItemId(null)}
        onEdit={(itemId) => {
          if (!canEdit) {
            toast.error("You do not have permission to edit inventory items.");
            return;
          }

          setSelectedItemId(null);
          setEditItemId(itemId);
        }}
      />

      {canEdit && (
        <EditInventoryModal
          isOpen={editItemId !== null}
          itemId={editItemId}
          onClose={() => setEditItemId(null)}
          onSaved={() => {
            setEditItemId(null);
            setRefreshKey((previous) => previous + 1);
          }}
        />
      )}

      {canDelete && (
        <DeleteInventoryModal
          item={itemToDelete}
          isDeleting={isDeleting}
          onClose={() => {
            if (!isDeleting) {
              setItemToDelete(null);
            }
          }}
          onConfirm={handleDeleteItem}
        />
      )}
    </div>
  );
};

export default InventoryDashboard;