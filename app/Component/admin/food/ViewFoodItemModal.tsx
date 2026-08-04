"use client";

import {
  CalendarDays,
  IndianRupee,
  Tag,
  X,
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

type ViewFoodItemModalProps = {
  selectedFoodItem: FoodItem;
  closeViewModal: () => void;
};

type VariantKey =
  | "full_plate_price"
  | "half_plate_price"
  | "large_price"
  | "medium_price"
  | "small_price"
  | "piece_price";

const variantOptions: Array<{
  key: VariantKey;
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

const formatDate = (
  value?: string | null,
) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString(
    "en-IN",
    {
      day: "2-digit",
      month: "long",
      year: "numeric",
    },
  );
};

const formatCurrency = (
  value: number | string | null | undefined,
) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const isAvailablePrice = (
  value: unknown,
) => {
  if (
    value === null ||
    value === undefined ||
    String(value).trim() === ""
  ) {
    return false;
  }

  const price = Number(value);

  return (
    Number.isFinite(price) &&
    price > 0
  );
};

export default function ViewFoodItemModal({
  selectedFoodItem,
  closeViewModal,
}: ViewFoodItemModalProps) {
  const availableVariants =
    variantOptions
      .filter(({ key }) =>
        isAvailablePrice(
          selectedFoodItem[key],
        ),
      )
      .map(({ key, label }) => ({
        key,
        label,
        price: Number(
          selectedFoodItem[key],
        ),
      }));

  const startingPrice =
    availableVariants.length > 0
      ? Math.min(
          ...availableVariants.map(
            (variant) => variant.price,
          ),
        )
      : 0;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          closeViewModal();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Food item details"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl min-w-0 flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-100 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Food Item Details
            </p>

            <h2 className="mt-0.5 truncate font-serif text-xl font-bold text-[#0F2C23]">
              {selectedFoodItem.item_name}
            </h2>
          </div>

          <button
            type="button"
            onClick={closeViewModal}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034]"
            aria-label="Close food item details"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="custom-scrollbar min-w-0 flex-1 overflow-y-auto overflow-x-hidden bg-[#f8faf9] p-4 sm:p-6">
          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            {/* Image */}
            <div className="relative h-64 bg-gray-100 sm:h-80">
              <img
                src={
                  selectedFoodItem.image_url ||
                  "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85"
                }
                alt={
                  selectedFoodItem.item_name
                }
                className="h-full w-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/70">
                  {
                    selectedFoodItem.category
                  }
                </p>

                <h3 className="mt-1 break-words font-serif text-2xl font-bold text-white sm:text-3xl">
                  {
                    selectedFoodItem.item_name
                  }
                </h3>
              </div>
            </div>

            <div className="space-y-6 p-5 sm:p-6">
              {/* Basic information */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-gray-100 bg-[#f8faf9] p-4">
                  <div className="flex items-center gap-2 text-gray-400">
                    <IndianRupee size={15} />

                    <p className="text-[10px] font-bold uppercase tracking-wider">
                      Starting From
                    </p>
                  </div>

                  <p className="mt-2 text-lg font-bold text-[#0F2C23]">
                    {formatCurrency(
                      startingPrice,
                    )}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-100 bg-[#f8faf9] p-4">
                  <div className="flex items-center gap-2 text-gray-400">
                    <Tag size={15} />

                    <p className="text-[10px] font-bold uppercase tracking-wider">
                      Category
                    </p>
                  </div>

                  <p className="mt-2 break-words text-sm font-bold text-[#0F2C23]">
                    {
                      selectedFoodItem.category
                    }
                  </p>
                </div>

                <div className="rounded-xl border border-gray-100 bg-[#f8faf9] p-4">
                  <div className="flex items-center gap-2 text-gray-400">
                    <CalendarDays
                      size={15}
                    />

                    <p className="text-[10px] font-bold uppercase tracking-wider">
                      Added On
                    </p>
                  </div>

                  <p className="mt-2 text-sm font-bold text-[#0F2C23]">
                    {formatDate(
                      selectedFoodItem.created_at,
                    )}
                  </p>
                </div>
              </div>

              {/* Available variants */}
              <section>
                <div className="mb-3">
                  <h4 className="text-sm font-bold text-[#0F2C23]">
                    Available Variants
                  </h4>

                  <p className="mt-1 text-xs text-gray-400">
                    Prices available for this
                    food item.
                  </p>
                </div>

                {availableVariants.length >
                0 ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {availableVariants.map(
                      (variant) => (
                        <div
                          key={variant.key}
                          className="flex items-center justify-between gap-4 rounded-xl border border-[#eadbc4] bg-[#fdfaf5] px-4 py-3"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#b89565] shadow-sm">
                              <IndianRupee
                                size={16}
                              />
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-xs font-medium text-gray-400">
                                Variant
                              </p>

                              <p className="truncate text-sm font-bold text-[#0F2C23]">
                                {
                                  variant.label
                                }
                              </p>
                            </div>
                          </div>

                          <p className="shrink-0 text-base font-bold text-[#0F2C23]">
                            {formatCurrency(
                              variant.price,
                            )}
                          </p>
                        </div>
                      ),
                    )}
                  </div>
                ) : (
                  <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-4">
                    <p className="text-sm font-medium text-gray-500">
                      No price option has been added.
                    </p>
                  </div>
                )}
              </section>

              {/* Description */}
              <section>
                <h4 className="mb-2 text-sm font-bold text-[#0F2C23]">
                  Description
                </h4>

                <p className="max-h-56 overflow-y-auto overflow-x-hidden whitespace-pre-wrap break-words pr-2 text-sm leading-7 text-gray-600 [overflow-wrap:anywhere]">
                  {selectedFoodItem.description?.trim() ||
                    "No description added for this food item."}
                </p>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}