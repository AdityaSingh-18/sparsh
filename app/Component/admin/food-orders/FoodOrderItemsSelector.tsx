"use client";

import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { showToast } from "../../ui/Toast";
export type MenuVariant = {
  key: "full_plate" | "half_plate" | "large" | "medium" | "small" | "piece";
  label: string;
  price: number;
};

export type MenuFoodItem = {
  id: number;
  itemName: string;
  category: string;
  description: string;
  imageUrl: string;
  variants: MenuVariant[];
};

export type SelectedOrderItem = {
  foodItemId: number;
  itemName: string;
  category: string;
  variantKey: MenuVariant["key"];
  variantLabel: string;
  unitPrice: number;
  quantity: number;
};

type MenuResponse = {
  success: boolean;
  data?: MenuFoodItem[];
  categories?: string[];
  pagination?: {
    currentPage: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
  error?: string;
};

type Props = {
  items: SelectedOrderItem[];
  setItems: (
    value:
      | SelectedOrderItem[]
      | ((previous: SelectedOrderItem[]) => SelectedOrderItem[]),
  ) => void;
  specialInstructions: string;
  setSpecialInstructions: (value: string) => void;
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

export default function FoodOrderItemsSelector({
  items,
  setItems,
  specialInstructions,
  setSpecialInstructions,
}: Props) {
  const [menuItems, setMenuItems] = useState<MenuFoodItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 12,
    totalItems: 0,
    totalPages: 0,
  });

  const [draftSelections, setDraftSelections] = useState<
    Record<number, { variantKey: MenuVariant["key"] | ""; quantity: string }>
  >({});

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setCurrentPage(1);
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [searchTerm]);

  const fetchMenu = useCallback(async () => {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        search: debouncedSearch,
        category,
      });

      const response = await fetch(
        `/api/food-orders/menu?${params.toString()}`,
        { cache: "no-store" },
      );

      const result = (await response.json()) as MenuResponse;

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to load food menu.");
      }

      const nextItems = Array.isArray(result.data) ? result.data : [];
      setMenuItems(nextItems);

      const nextPagination = result.pagination || {
        currentPage: 1,
        pageSize: 12,
        totalItems: 0,
        totalPages: 0,
      };

      setPagination(nextPagination);

      if (nextPagination.currentPage !== currentPage) {
        setCurrentPage(nextPagination.currentPage);
      }

      setDraftSelections((previous) => {
        const next = { ...previous };

        nextItems.forEach((item) => {
          if (!next[item.id]) {
            next[item.id] = {
              variantKey: item.variants[0]?.key || "",
              quantity: "1",
            };
          }
        });

        return next;
      });
    } catch (error) {
      console.error("Food order menu error:", error);
      setMenuItems([]);
      showToast("Failed to load food menu", "error");
    } finally {
      setLoading(false);
    }
  }, [category, currentPage, debouncedSearch]);

  useEffect(() => {
    void fetchMenu();
  }, [fetchMenu]);

  const addItem = (foodItem: MenuFoodItem) => {
    const draft = draftSelections[foodItem.id];
    const variant = foodItem.variants.find(
      (item) => item.key === draft?.variantKey,
    );

    if (!variant) {
      showToast("Select a price variant first", "error");
      return;
    }

    const quantity = Number(draft?.quantity);

    if (
      !Number.isInteger(quantity) ||
      quantity <= 0 ||
      quantity > 100
    ) {
      showToast("Enter a quantity between 1 and 100", "error");
      return;
    }

    setItems((previous) => {
      const existingIndex = previous.findIndex(
        (item) =>
          item.foodItemId === foodItem.id && item.variantKey === variant.key,
      );

      if (existingIndex >= 0) {
        return previous.map((item, index) =>
          index === existingIndex
            ? { ...item, quantity: Math.min(item.quantity + quantity, 100) }
            : item,
        );
      }

      return [
        ...previous,
        {
          foodItemId: foodItem.id,
          itemName: foodItem.itemName,
          category: foodItem.category,
          variantKey: variant.key,
          variantLabel: variant.label,
          unitPrice: Number(variant.price),
          quantity,
        },
      ];
    });

    showToast(`${foodItem.itemName} added to order`);
  };

  const updateSelectedQuantity = (
    foodItemId: number,
    variantKey: MenuVariant["key"],
    quantity: number,
  ) => {
    const nextQuantity = Math.min(Math.max(quantity, 1), 100);

    setItems((previous) =>
      previous.map((item) =>
        item.foodItemId === foodItemId && item.variantKey === variantKey
          ? { ...item, quantity: nextQuantity }
          : item,
      ),
    );
  };

  const removeSelectedItem = (
    foodItemId: number,
    variantKey: MenuVariant["key"],
  ) => {
    setItems((previous) =>
      previous.filter(
        (item) =>
          !(item.foodItemId === foodItemId && item.variantKey === variantKey),
      ),
    );
  };

  return (
    <section className="mb-6 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="border-b border-gray-100 bg-gradient-to-r from-[#f5f8f6] to-white px-6 py-5 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#b89565]">
          Step 2
        </p>
        <h2 className="mt-1 text-xl font-bold text-[#0F2C23]">
          Select food items
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Search the menu, filter by category or price, select a variant and
          enter the required quantity.
        </p>
      </div>

      <div className="border-b border-gray-100 p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(220px,1.4fr)_minmax(160px,0.7fr)]">
          <div className="relative">
            <Search
              size={17}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search food item or description..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
            />
          </div>

          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setCurrentPage(1);
            }}
            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#b89565]"
          >
            <option key="All" value="All">All Categories</option>
            <option key="Breakfast" value="Breakfast">Breakfast</option>
            <option key="Main Course" value="Main Course">Main Course</option>
            <option key= "Snacks" value="Snacks">Snacks</option>
            <option key="Beverages" value="Beverages">Beverages</option>
            <option key="Dessert" value="Dessert">Dessert</option>
            <option key="Other" value="Other">Other</option>
          </select>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {loading ? (
          <div className="flex min-h-72 flex-col items-center justify-center text-gray-400">
            <Loader2 size={30} className="mb-3 animate-spin text-[#0F2C23]" />
            <p className="font-semibold">Loading menu items...</p>
          </div>
        ) : menuItems.length === 0 ? (
          <div className="min-h-56 rounded-2xl border border-dashed border-gray-200 px-6 py-16 text-center text-gray-400">
            No food items match the selected filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {menuItems.map((foodItem) => {
              const draft = draftSelections[foodItem.id] || {
                variantKey: foodItem.variants[0]?.key || "",
                quantity: "1",
              };

              const draftQuantity = Number(draft.quantity);

              const canAdd =
                draft.quantity.trim() !== "" &&
                Number.isInteger(draftQuantity) &&
                draftQuantity > 0 &&
                draftQuantity <= 100 &&
                Boolean(draft.variantKey);

              return (
                <article
                  key={foodItem.id}
                  className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
                >
                  <div className="flex gap-4 p-4">
                    <img
                      src={
                        foodItem.imageUrl ||
                        "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=500&q=80"
                      }
                      alt={foodItem.itemName}
                      className="h-24 w-24 shrink-0 rounded-xl object-cover"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#b89565]">
                        {foodItem.category}
                      </p>
                      <h3 className="mt-1 truncate font-bold text-[#0F2C23]">
                        {foodItem.itemName}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-gray-400">
                        {foodItem.description || "No description available."}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 border-t border-gray-100 bg-[#f8faf9] p-4 sm:grid-cols-[1fr_90px_auto]">
                    <select
                      value={draft.variantKey}
                      onChange={(event) =>
                        setDraftSelections((previous) => ({
                          ...previous,
                          [foodItem.id]: {
                            ...draft,
                            variantKey: event.target
                              .value as MenuVariant["key"],
                          },
                        }))
                      }
                      className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#b89565]"
                    >
                      {foodItem.variants.map((variant) => (
                        <option key={variant.key} value={variant.key}>
                          {variant.label} · {formatCurrency(variant.price)}
                        </option>
                      ))}
                    </select>

                    <input
                      type="number"
                      min={1}
                      max={100}
                      step={1}
                      inputMode="numeric"
                      value={draft.quantity}
                      onChange={(event) => {
                        const value = event.target.value;

                        if (value !== "" && !/^\d+$/.test(value)) {
                          return;
                        }

                        setDraftSelections((previous) => ({
                          ...previous,
                          [foodItem.id]: {
                            ...draft,
                            quantity: value,
                          },
                        }));
                      }}
                      placeholder="Quantity"
                      aria-label={`Quantity for ${foodItem.itemName}`}
                      className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#b89565]"
                    />

                    <button
                      type="button"
                      disabled={!canAdd}
                      onClick={() => addItem(foodItem)}
                      className="flex items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
                    >
                      <Plus size={16} />
                      Add
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="mt-5 flex items-center justify-between gap-4 border-t border-gray-100 pt-5 text-sm text-gray-500">
          <span>{pagination.totalItems} menu items</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setCurrentPage((value) => Math.max(value - 1, 1))}
              disabled={currentPage === 1 || loading}
              className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 disabled:opacity-50"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="rounded-lg bg-[#0F2C23] px-4 py-2 font-semibold text-white">
              {currentPage}
            </span>
            <button
              type="button"
              onClick={() =>
                setCurrentPage((value) =>
                  Math.min(value + 1, pagination.totalPages),
                )
              }
              disabled={
                currentPage >= pagination.totalPages ||
                pagination.totalPages === 0 ||
                loading
              }
              className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 disabled:opacity-50"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-100 bg-[#f8faf9] p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F2C23] text-[#b89565]">
            <ShoppingBag size={18} />
          </div>
          <div>
            <h3 className="font-bold text-[#0F2C23]">Selected order items</h3>
            <p className="text-xs text-gray-400">
              Quantity and line totals can be adjusted below.
            </p>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-200 bg-white px-5 py-10 text-center text-sm text-gray-400">
            Add at least one item from the menu.
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={`${item.foodItemId}-${item.variantKey}`}
                className="flex flex-col gap-3 rounded-xl border border-gray-100 bg-white p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#0F2C23]">
                    {item.itemName}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    {item.variantLabel} · {formatCurrency(item.unitPrice)} each
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateSelectedQuantity(
                        item.foodItemId,
                        item.variantKey,
                        item.quantity - 1,
                      )
                    }
                    disabled={item.quantity <= 1}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition-colors hover:border-[#b89565] hover:text-[#0F2C23] disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label={`Decrease ${item.itemName} quantity`}
                  >
                    <Minus size={15} />
                  </button>

                  <input
                    type="number"
                    min={1}
                    max={100}
                    step={1}
                    value={item.quantity}
                    onChange={(event) => {
                      const nextQuantity = Number(event.target.value);

                      if (!Number.isInteger(nextQuantity)) {
                        return;
                      }

                      updateSelectedQuantity(
                        item.foodItemId,
                        item.variantKey,
                        nextQuantity,
                      );
                    }}
                    aria-label={`Selected quantity for ${item.itemName}`}
                    className="h-9 w-16 rounded-lg border border-gray-200 bg-white px-2 text-center text-sm font-semibold outline-none focus:border-[#b89565]"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      updateSelectedQuantity(
                        item.foodItemId,
                        item.variantKey,
                        item.quantity + 1,
                      )
                    }
                    disabled={item.quantity >= 100}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition-colors hover:border-[#b89565] hover:text-[#0F2C23] disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label={`Increase ${item.itemName} quantity`}
                  >
                    <Plus size={15} />
                  </button>
                </div>

                <p className="min-w-28 text-right text-sm font-bold text-[#0F2C23]">
                  {formatCurrency(item.unitPrice * item.quantity)}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    removeSelectedItem(item.foodItemId, item.variantKey)
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="mt-5">
          <label className="mb-1.5 block text-sm font-semibold text-gray-700">
            Special instructions
          </label>
          <textarea
            value={specialInstructions}
            onChange={(event) => setSpecialInstructions(event.target.value)}
            rows={3}
            placeholder="Allergies, spice level, serving location or kitchen notes"
            className="w-full resize-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
          />
        </div>
      </div>
    </section>
  );
}