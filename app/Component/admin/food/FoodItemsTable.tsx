"use client";

import {
  ChevronLeft,
  ChevronRight,
  Edit2,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";

type FoodItem = {
  id: number;
  item_name: string;
  category: string;
  full_plate_price?: number | string | null;
  half_plate_price?: number | string | null;
  large_price?: number | string | null;
  medium_price?: number | string | null;
  small_price?: number | string | null;
  piece_price?: number | string | null;
  description?: string | null;
  image_url?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

type FoodItemsTableProps = {
  searchTerm: string;
  setSearchTerm: (value: string) => void;

  filterCategory: string;
  setFilterCategory: (
    value: string,
  ) => void;
  isLoading: boolean;
  startEntry: number;
  endEntry: number;
  totalItems: number;
  currentPage: number;
  totalPages: number;
  foodItems: FoodItem[];

  handlePrevPage: () => void;
  handleNextPage: () => void;
  handleRefresh: () => void;

  openViewModal: (
    foodItem: FoodItem,
  ) => void;
  openEditModal: (
    foodItem: FoodItem,
  ) => void;
  setFoodItemToDelete: (
    foodItem: FoodItem | null,
  ) => void;
  setIsDeleteModalOpen: (
    value: boolean,
  ) => void;
};

const tableHeaders = [
  "FOOD IMAGE",
  "FOOD NAME",
  "CATEGORY",
  "PRICE",
  "ACTIONS",
];

type VariantPriceKey =
  | "full_plate_price"
  | "half_plate_price"
  | "large_price"
  | "medium_price"
  | "small_price"
  | "piece_price";

const variantPriceOptions: Array<{
  key: VariantPriceKey;
  label: string;
}> = [
  {
    key: "full_plate_price",
    label: "Full Plate",
  },
  {
    key: "half_plate_price",
    label: "Half Plate",
  },
  {
    key: "large_price",
    label: "Large",
  },
  {
    key: "medium_price",
    label: "Medium",
  },
  {
    key: "small_price",
    label: "Small",
  },
  {
    key: "piece_price",
    label: "Piece",
  },
];

const getAvailablePrices = (
  foodItem: FoodItem,
) =>
  variantPriceOptions.flatMap(
    ({ key, label }) => {
      const rawValue = foodItem[key];

      if (
        rawValue === null ||
        rawValue === undefined ||
        String(rawValue).trim() === ""
      ) {
        return [];
      }

      const price = Number(rawValue);

      return Number.isFinite(price) &&
        price > 0
        ? [{ key, label, price }]
        : [];
    },
  );

const formatPrice = (
  value: number,
) =>
  value.toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

const getPlainText = (
  value: unknown,
) =>
  String(value || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export default function FoodItemsTable({
  searchTerm,
  setSearchTerm,
  filterCategory,
  setFilterCategory,
  isLoading,
  startEntry,
  endEntry,
  totalItems,
  currentPage,
  totalPages,
  foodItems,
  handlePrevPage,
  handleNextPage,
  handleRefresh,
  openViewModal,
  openEditModal,
  setFoodItemToDelete,
  setIsDeleteModalOpen,
}: FoodItemsTableProps) {
  return (
    <div className="relative flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      {/* Filters */}
      <div className="grid w-full grid-cols-1 gap-4 border-b border-gray-100 bg-white p-4 sm:grid-cols-2 sm:p-5 md:flex md:items-end">
        {/* Search */}
        <div className="w-full sm:col-span-2 md:flex-1">
          <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
            Search
          </span>

          <div className="relative w-full">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
              placeholder="Search item, category, description..."
              className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-9 pr-4 text-sm outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
              aria-label="Search food items"
            />
          </div>
        </div>

        {/* Category filter */}
        <div className="w-full sm:w-56 sm:shrink-0">
          <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.14em] text-gray-400">
            Food Category
          </span>

          <select
            value={filterCategory}
            onChange={(event) =>
              setFilterCategory(event.target.value)
            }
            className="w-full cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition-colors hover:border-[#b89565] focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
            aria-label="Filter food category"
          >
            <option value="All">All Categories</option>
            <option value="Breakfast">Breakfast</option>
            <option value="Main Course">Main Course</option>
            <option value="Snacks">Snacks</option>
            <option value="Beverages">Beverages</option>
            <option value="Dessert">Dessert</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Refresh */}
        <div className="flex w-full items-end justify-end sm:justify-self-end md:w-auto md:shrink-0">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isLoading}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 text-sm font-medium text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            title="Refresh food items"
            aria-label="Refresh food items"
          >
            <RefreshCw
              size={18}
              className={isLoading ? "animate-spin" : ""}
            />

            Refresh
          </button>
        </div>
      </div>

      {/* Result count and compact pagination */}
      <div className="flex w-full shrink-0 items-center justify-between gap-4 bg-[#f8faf9] border-b border-gray-100 p-4 text-sm text-gray-500 sm:p-5">
        <div>
          {!isLoading &&
          totalItems > 0 ? (
            <p className="whitespace-nowrap">
              Showing {startEntry} to{" "}
              {endEntry} of {totalItems}{" "}
              food items
            </p>
          ) : null}
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handlePrevPage}
            disabled={
              currentPage === 1 ||
              isLoading
            }
            className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Previous page"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="flex h-8 min-w-8 items-center justify-center rounded-lg bg-[#0F2C23] px-4 text-sm font-semibold text-white shadow-sm">
            {currentPage}
          </div>

          <button
            type="button"
            onClick={handleNextPage}
            disabled={
              currentPage ===
                totalPages ||
              totalPages === 0 ||
              isLoading
            }
            className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Next page"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="relative w-full overflow-auto bg-white [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-track]:bg-gray-50 [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar]:w-2 hover:[&::-webkit-scrollbar-thumb]:bg-gray-400">
        {isLoading ? (
          <div className="py-20 text-center text-gray-400">
            <Loader2
              size={26}
              className="mx-auto mb-3 animate-spin text-[#0F2C23]"
            />

            <p className="font-bold">
              Loading food items...
            </p>
          </div>
        ) : (
          <table className="w-full border-collapse">
            <thead className="sticky top-0 z-20 bg-white shadow-sm">
              <tr className="text-center">
                {tableHeaders.map(
                  (header) => (
                    <th
                      key={header}
                      className={`whitespace-nowrap border-b border-gray-100 bg-white/95 px-3 py-4 text-[12px] font-bold tracking-wider text-[#64748b] backdrop-blur-sm ${
                        header ===
                        "ACTIONS"
                          ? "sticky right-0 z-30 bg-white shadow-[-4px_0_10px_rgba(0,0,0,0.02)]"
                          : ""
                      }`}
                    >
                      {header}
                    </th>
                  ),
                )}
              </tr>
            </thead>

            <tbody className="bg-white">
              {foodItems.map(
                (foodItem) => {
                  const description =
                    getPlainText(
                      foodItem.description,
                    );

                  const availablePrices =
                    getAvailablePrices(
                      foodItem,
                    );

                  return (
                    <tr
                      key={foodItem.id}
                      className="group border-b border-gray-50 transition-colors last:border-none hover:bg-slate-50/50"
                    >
                      <td className="whitespace-nowrap px-3 py-4 text-center align-middle">
                        <img
                          src={
                            foodItem.image_url ||
                            "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=180&q=80"
                          }
                          alt={
                            foodItem.item_name
                          }
                          className="mx-auto h-24 w-40 rounded-lg bg-gray-100 object-cover shadow-sm"
                        />
                      </td>

                      <td className="max-w-[280px] px-3 py-4 text-left align-middle">
                        <div className="min-w-0">
                          <h3
                            className="truncate text-[15px] font-bold text-[#047857]"
                            title={
                              foodItem.item_name
                            }
                          >
                            {
                              foodItem.item_name
                            }
                          </h3>

                          <p
                            className="mt-1 text-xs font-medium leading-5 text-[#94a3b8]"
                            title={
                              description ||
                              "No description available"
                            }
                            style={{
                              display:
                                "-webkit-box",
                              WebkitBoxOrient:
                                "vertical",
                              WebkitLineClamp: 3,
                              overflow:
                                "hidden",
                            }}
                          >
                            {description ||
                              "No description available"}
                          </p>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-3 py-4 text-center align-middle">
                        <span className="rounded-md bg-[#f1f5f9] px-3 py-1.5 text-[12px] font-semibold text-[#475569]">
                          {
                            foodItem.category
                          }
                        </span>
                      </td>

                      <td className="min-w-[190px] px-3 py-4 text-left align-middle">
                        {availablePrices.length > 0 ? (
                          <div className="flex flex-col gap-1.5">
                            {availablePrices.map(
                              (variant) => (
                                <span
                                  key={variant.key}
                                  className="text-[13px] font-semibold text-[#334155]"
                                >
                                  ₹
                                  {formatPrice(
                                    variant.price,
                                  )}{" "}
                                  <span className="font-medium text-gray-400">
                                    / {variant.label}
                                  </span>
                                </span>
                              ),
                            )}
                          </div>
                        ) : (
                          <span className="text-sm font-medium text-gray-400">
                            No price
                          </span>
                        )}
                      </td>

                      <td className="sticky right-0 z-20 bg-white px-3 py-4 shadow-[-4px_0_10px_rgba(0,0,0,0.02)] transition-colors group-hover:bg-slate-50">
                        <div className="flex items-center justify-center gap-2 text-gray-500">
                          <button
                            type="button"
                            onClick={() =>
                              openViewModal(
                                foodItem,
                              )
                            }
                            className="cursor-pointer rounded-lg border border-gray-200 bg-white p-2 transition-all hover:border-blue-300 hover:text-blue-600"
                            aria-label={`View ${foodItem.item_name}`}
                            title="View food item"
                          >
                            <Eye
                              size={16}
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              openEditModal(
                                foodItem,
                              )
                            }
                            className="cursor-pointer rounded-lg border border-gray-200 bg-white p-2 transition-all hover:border-yellow-300 hover:text-yellow-600"
                            aria-label={`Edit ${foodItem.item_name}`}
                            title="Edit food item"
                          >
                            <Edit2
                              size={16}
                            />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setFoodItemToDelete(
                                foodItem,
                              );
                              setIsDeleteModalOpen(
                                true,
                              );
                            }}
                            className="cursor-pointer rounded-lg border border-gray-200 bg-white p-2 transition-all hover:border-red-300 hover:text-red-600"
                            aria-label={`Delete ${foodItem.item_name}`}
                            title="Delete food item"
                          >
                            <Trash2
                              size={16}
                            />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                },
              )}

              {foodItems.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="bg-white py-16 text-center font-medium text-gray-400"
                  >
                    No food items found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Bottom pagination */}
      <div className="z-10 flex w-full shrink-0 items-center justify-center border-t border-gray-100 bg-white p-4 sm:p-5">
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handlePrevPage}
            disabled={
              currentPage === 1 ||
              isLoading
            }
            className="flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-600 transition-all hover:bg-gray-50 hover:text-[#0F2C23] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={17} />
            Prev
          </button>

          <div className="flex h-10 min-w-10 items-center justify-center rounded-lg bg-[#0F2C23] px-4 text-sm font-semibold text-white shadow-sm">
            {currentPage}
          </div>

          <button
            type="button"
            onClick={handleNextPage}
            disabled={
              currentPage ===
                totalPages ||
              totalPages === 0 ||
              isLoading
            }
            className="flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-600 transition-all hover:bg-gray-50 hover:text-[#0F2C23] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}