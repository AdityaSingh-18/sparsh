"use client";

import {
  BadgeIndianRupee,
  BookOpen,
  CheckCircle2,
  Edit2,
  IndianRupee,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useDashboardAccess,
} from "@/lib/auth/DashboardAccessContext";
import { showToast } from "../../Component/ui/Toast";

import PartyCategoryModal, {
  type PartyCategoryForm,
} from "../../Component/admin/party-menu/PartyCategoryModal";
import DeletePartyCategoryModal from "../../Component/admin/party-menu/DeletePartyCategoryModal";

type PartyMenuCategory = {
  id: number;
  categoryName: string;
  maxSelection: number;
  items: string[];
  sortOrder: number;
  isActive: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
};

type PartyMenuResponse = {
  success: boolean;
  pricePerHead?: number;
  categories?: PartyMenuCategory[];
  error?: string;
};

const createEmptyCategoryForm = (
  sortOrder = 0,
): PartyCategoryForm => ({
  id: null,
  categoryName: "",
  maxSelection: "1",
  sortOrder: String(sortOrder),
  items: [""],
  isActive: true,
});

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

export default function PartyMenuPage() {
  const { can } = useDashboardAccess();

  const canAdd = can("bookings", "add");
  const canEdit = can("bookings", "edit");
  const canDelete = can("bookings", "delete");

  const [pricePerHead, setPricePerHead] = useState("850");
  const [categories, setCategories] = useState<PartyMenuCategory[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSavingPrice, setIsSavingPrice] = useState(false);
  const [isSavingCategory, setIsSavingCategory] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categoryForm, setCategoryForm] = useState<PartyCategoryForm>(
    createEmptyCategoryForm(),
  );

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] =
    useState<PartyMenuCategory | null>(null);

  const fetchPartyMenu = useCallback(async () => {
    setIsLoading(true);

    try {
      const response = await fetch("/api/party-menu", {
        cache: "no-store",
      });

      const result = (await response.json()) as PartyMenuResponse;

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to load party menu.");
      }

      setPricePerHead(String(Number(result.pricePerHead || 0)));
      setCategories(
        Array.isArray(result.categories) ? result.categories : [],
      );
    } catch (error) {
      console.error("Party menu fetch error:", error);
      showToast(
        error instanceof Error ? error.message : "Failed to load party menu.",
        "error",
      );
      setCategories([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPartyMenu();
  }, [fetchPartyMenu]);

  const totalMenuItems = useMemo(
    () =>
      categories.reduce(
        (total, category) => total + category.items.length,
        0,
      ),
    [categories],
  );

  const activeCategories = useMemo(
    () => categories.filter((category) => category.isActive).length,
    [categories],
  );

  const openAddCategory = () => {
    if (!canAdd) return;

    const nextSortOrder = categories.length + 1;

    setModalMode("add");
    setCategoryForm(createEmptyCategoryForm(nextSortOrder));
    setIsCategoryModalOpen(true);
  };

  const openEditCategory = (category: PartyMenuCategory) => {
    if (!canEdit) return;

    setModalMode("edit");
    setCategoryForm({
      id: category.id,
      categoryName: category.categoryName,
      maxSelection: String(category.maxSelection),
      sortOrder: String(category.sortOrder),
      items: category.items.length > 0 ? [...category.items] : [""],
      isActive: category.isActive,
    });
    setIsCategoryModalOpen(true);
  };

  const openDeleteCategory = (category: PartyMenuCategory) => {
    if (!canDelete) return;
    setCategoryToDelete(category);
    setIsDeleteModalOpen(true);
  };

  const handleSavePrice = async () => {
    if (!canEdit || isSavingPrice) return;

    const price = Number(pricePerHead);

    if (!Number.isFinite(price) || price <= 0) {
      showToast("Enter a valid price per head.", "error");
      return;
    }

    setIsSavingPrice(true);

    try {
      const response = await fetch("/api/party-menu", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: "price",
          pricePerHead: price,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to update party price.");
      }

      showToast(
        result.message || "Party price updated successfully.",
        "success",
      );

      await fetchPartyMenu();
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Failed to update party price.",
        "error",
      );
    } finally {
      setIsSavingPrice(false);
    }
  };

  const handleSaveCategory = async () => {
    if (isSavingCategory) return;
    if (modalMode === "add" && !canAdd) return;
    if (modalMode === "edit" && !canEdit) return;

    const categoryName = categoryForm.categoryName.trim();
    const items = categoryForm.items.map((item: any) => item.trim()).filter(Boolean);
    const uniqueItems = Array.from(new Set(items));
    const maxSelection = Number(categoryForm.maxSelection);
    const sortOrder = Number(categoryForm.sortOrder);

    const maxAllowedOrder =
      modalMode === "add"
        ? categories.length + 1
        : Math.max(categories.length, 1);

    if (!categoryName) {
      showToast("Category name is required.", "error");
      return;
    }

    if (uniqueItems.length === 0) {
      showToast("Add at least one menu item.", "error");
      return;
    }

    if (!Number.isInteger(maxSelection) || maxSelection <= 0) {
      showToast(
        "Maximum selection must be a positive whole number.",
        "error",
      );
      return;
    }

    if (maxSelection > uniqueItems.length) {
      showToast(
        "Maximum selection cannot be greater than the number of items.",
        "error",
      );
      return;
    }

    if (
      !Number.isInteger(sortOrder) ||
      sortOrder < 1 ||
      sortOrder > maxAllowedOrder
    ) {
      showToast(
        `Display order must be between 1 and ${maxAllowedOrder}.`,
        "error",
      );
      return;
    }

    setIsSavingCategory(true);

    try {
      const response = await fetch("/api/party-menu", {
        method: modalMode === "add" ? "POST" : "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...(modalMode === "edit" ? { id: categoryForm.id } : {}),
          categoryName,
          maxSelection,
          sortOrder,
          items: uniqueItems,
          isActive: categoryForm.isActive,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "Failed to save party menu category.",
        );
      }

      showToast(result.message || "Party menu category saved.", "success");
      setIsCategoryModalOpen(false);
      await fetchPartyMenu();
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "Failed to save party menu category.",
        "error",
      );
    } finally {
      setIsSavingCategory(false);
    }
  };

  const handleDeleteCategory = async () => {
    if (!canDelete || !categoryToDelete || isDeleting) return;

    setIsDeleting(true);

    try {
      const response = await fetch(
        `/api/party-menu?id=${categoryToDelete.id}`,
        {
          method: "DELETE",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || "Failed to delete party menu category.",
        );
      }

      showToast(
        result.message || "Party menu category deleted.",
        "success",
      );

      setIsDeleteModalOpen(false);
      setCategoryToDelete(null);
      await fetchPartyMenu();
    } catch (error) {
      showToast(
        error instanceof Error
          ? error.message
          : "Failed to delete party menu category.",
        "error",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="relative grid w-full min-w-0 max-w-full grid-cols-1 gap-6">
      <div className="flex w-full flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#0F2C23]">
            Party Menu Settings
          </h1>

          <div className="mt-1 flex items-center gap-2">
            <Sparkles size={14} className="text-[#b89565]" />
            <p className="text-sm text-gray-500">
              Configure the per-head party price and the menu customers can choose from.
            </p>
          </div>
        </div>

        {canAdd && (
          <button
            type="button"
            onClick={openAddCategory}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#0F2C23] px-5 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#1a4034]"
          >
            <Plus size={17} />
            Add Category
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 bg-gradient-to-r from-[#f5f8f6] to-white px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F2C23] text-white">
                <BadgeIndianRupee size={20} />
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#b89565]">
                  Price Setting
                </p>
                <h2 className="mt-0.5 font-bold text-[#0F2C23]">
                  Party Price Per Head
                </h2>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <p className="mb-4 text-sm leading-6 text-gray-500">
              This is the default amount used when a new Party Booking is created.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative min-w-0 flex-1">
                <IndianRupee
                  size={17}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#b89565]"
                />

                <input
                  type="number"
                  min={1}
                  step="0.01"
                  value={pricePerHead}
                  onChange={(event) => setPricePerHead(event.target.value)}
                  disabled={!canEdit}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-base font-bold text-[#0F2C23] outline-none transition focus:border-[#b89565] focus:bg-white focus:ring-2 focus:ring-[#b89565]/10 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              {canEdit && (
                <button
                  type="button"
                  onClick={() => void handleSavePrice()}
                  disabled={isSavingPrice}
                  className="flex min-w-[130px] items-center justify-center gap-2 rounded-xl bg-[#0F2C23] px-5 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSavingPrice ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}
                  {isSavingPrice ? "Saving..." : "Save Price"}
                </button>
              )}
            </div>

            <div className="mt-4 rounded-xl border border-[#eadbc4] bg-[#fdfaf5] px-4 py-3">
              <p className="text-xs font-medium text-[#8c6b3f]">
                Current configured price
              </p>
              <p className="mt-1 text-2xl font-bold text-[#0F2C23]">
                {formatCurrency(Number(pricePerHead || 0))}
                <span className="ml-1 text-xs font-semibold text-gray-400">
                  / person
                </span>
              </p>
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 bg-gradient-to-r from-[#f5f8f6] to-white px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f8f3eb] text-[#8c6b3f]">
                <BookOpen size={20} />
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#b89565]">
                  Menu Setting
                </p>
                <h2 className="mt-0.5 font-bold text-[#0F2C23]">
                  Menu Overview
                </h2>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-gray-100 p-5 sm:p-6">
            <div className="px-2 text-center">
              <p className="text-2xl font-bold text-[#0F2C23]">
                {categories.length}
              </p>
              <p className="mt-1 text-xs text-gray-400">Categories</p>
            </div>

            <div className="px-2 text-center">
              <p className="text-2xl font-bold text-emerald-700">
                {activeCategories}
              </p>
              <p className="mt-1 text-xs text-gray-400">Active</p>
            </div>

            <div className="px-2 text-center">
              <p className="text-2xl font-bold text-[#8c6b3f]">
                {totalMenuItems}
              </p>
              <p className="mt-1 text-xs text-gray-400">Menu Items</p>
            </div>
          </div>

          <div className="border-t border-gray-100 px-5 py-4 sm:px-6">
            <p className="text-xs leading-5 text-gray-500">
              Each category has its own maximum selection.
            </p>
          </div>
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-gray-100 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <UtensilsCrossed size={19} className="text-[#b89565]" />
              <h2 className="font-bold text-[#0F2C23]">Party Menu</h2>
            </div>
            <p className="mt-1 text-xs text-gray-400">
              These categories and item names will be shown while creating a Party Booking.
            </p>
          </div>

          {canAdd && (
            <button
              type="button"
              onClick={openAddCategory}
              className="flex items-center justify-center gap-2 rounded-lg border border-[#eadbc4] bg-[#fdfaf5] px-4 py-2.5 text-xs font-bold text-[#8c6b3f] transition-colors hover:bg-[#f8f3eb]"
            >
              <Plus size={15} />
              New Category
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="py-20 text-center text-gray-400">
            <Loader2
              size={28}
              className="mx-auto mb-3 animate-spin text-[#0F2C23]"
            />
            <p className="font-bold">Loading party menu...</p>
          </div>
        ) : categories.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <BookOpen size={34} className="mx-auto text-gray-300" />
            <p className="mt-3 font-bold text-gray-600">No menu categories</p>
            <p className="mt-1 text-sm text-gray-400">
              Add your first party menu category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-px bg-gray-100 lg:grid-cols-2">
            {categories.map((category, index) => (
              <div key={category.id} className="relative bg-white p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold tracking-[0.16em] text-[#b89565]">
                        {String(category.sortOrder).padStart(2, "0")}
                      </span>

                      <h3 className="break-words font-serif text-xl font-bold text-[#0F2C23]">
                        {category.categoryName}
                      </h3>

                      {category.isActive ? (
                        <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                          <CheckCircle2 size={11} />
                          Active
                        </span>
                      ) : (
                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-gray-500">
                          Disabled
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 text-xs font-semibold text-[#8c6b3f]">
                      Choose up to {category.maxSelection} item
                      {category.maxSelection !== 1 ? "s" : ""}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => openEditCategory(category)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition-all hover:border-yellow-300 hover:bg-yellow-50 hover:text-yellow-600"
                        title="Edit category"
                        aria-label={`Edit ${category.categoryName}`}
                      >
                        <Edit2 size={15} />
                      </button>
                    )}

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => openDeleteCategory(category)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 transition-all hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                        title="Delete category"
                        aria-label={`Delete ${category.categoryName}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="my-4 h-px bg-gradient-to-r from-[#eadbc4] via-gray-100 to-transparent" />

                <div className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
                  {category.items.map((item, itemIndex) => (
                    <div
                      key={`${category.id}-${item}`}
                      className="flex min-w-0 items-center gap-2 rounded-lg px-2 py-2 transition-colors hover:bg-[#f8faf9]"
                    >
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#b89565]" />
                      <span className="min-w-0 break-words text-sm font-medium text-gray-600">
                        {item}
                      </span>
                      <span className="ml-auto shrink-0 text-[10px] font-bold text-gray-300">
                        {String(itemIndex + 1).padStart(2, "0")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {isCategoryModalOpen && (
        <PartyCategoryModal
          mode={modalMode}
          formData={categoryForm}
          setFormData={setCategoryForm}
          categoryCount={categories.length}
          isSaving={isSavingCategory}
          onClose={() => {
            if (!isSavingCategory) {
              setIsCategoryModalOpen(false);
            }
          }}
          onSave={() => void handleSaveCategory()}
        />
      )}

      {isDeleteModalOpen && categoryToDelete && (
        <DeletePartyCategoryModal
          categoryToDelete={categoryToDelete}
          setIsDeleteModalOpen={setIsDeleteModalOpen}
          handleDeleteCategory={() => void handleDeleteCategory()}
          isDeleting={isDeleting}
        />
      )}
    </div>
  );
}