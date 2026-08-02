"use client";

import type {
  ChangeEvent,
  Dispatch,
  SetStateAction,
} from "react";
import {
  Check,
  ImagePlus,
  Loader2,
  Save,
  Trash2,
  X,
} from "lucide-react";

type FoodVariantKey =
  | "full_plate"
  | "half_plate"
  | "large"
  | "medium"
  | "small"
  | "piece";

type FoodVariantValue = {
  enabled: boolean;
  price: string;
};

type FoodItemFormData = {
  id: string;
  item_name: string;
  category: string;
  variants: Record<
    FoodVariantKey,
    FoodVariantValue
  >;
  description: string;
  image_url: string;
};

type AddFoodItemProps = {
  modalMode: "add" | "edit";
  formData: FoodItemFormData;
  setFormData: Dispatch<
    SetStateAction<FoodItemFormData>
  >;
  isSaving: boolean;
  isUploadingImage: boolean;
  setIsModalOpen: (value: boolean) => void;
  handleImageUpload: (
    event: ChangeEvent<HTMLInputElement>,
  ) => void;
  handleSaveFoodItem: () => void;
};

const categories = [
  "Breakfast",
  "Main Course",
  "Snacks",
  "Beverages",
  "Dessert",
  "Other",
];

const variantOptions: Array<{
  key: FoodVariantKey;
  label: string;
}> = [
  {
    key: "full_plate",
    label: "Full Plate",
  },
  {
    key: "half_plate",
    label: "Half Plate",
  },
  {
    key: "large",
    label: "Large",
  },
  {
    key: "medium",
    label: "Medium",
  },
  {
    key: "small",
    label: "Small",
  },
  {
    key: "piece",
    label: "Per Piece",
  },
];

export default function AddFoodItem({
  modalMode,
  formData,
  setFormData,
  isSaving,
  isUploadingImage,
  setIsModalOpen,
  handleImageUpload,
  handleSaveFoodItem,
}: AddFoodItemProps) {
  const closeModal = () => {
    if (!isSaving && !isUploadingImage) {
      setIsModalOpen(false);
    }
  };

  const handleVariantToggle = (
    variantKey: FoodVariantKey,
  ) => {
    setFormData((previous) => {
      const currentVariant =
        previous.variants[variantKey];

      const nextEnabled =
        !currentVariant.enabled;

      return {
        ...previous,
        variants: {
          ...previous.variants,
          [variantKey]: {
            enabled: nextEnabled,
            price: nextEnabled
              ? currentVariant.price
              : "",
          },
        },
      };
    });
  };

  const handleVariantPriceChange = (
    variantKey: FoodVariantKey,
    value: string,
  ) => {
    setFormData((previous) => ({
      ...previous,
      variants: {
        ...previous.variants,
        [variantKey]: {
          ...previous.variants[variantKey],
          price: value,
        },
      },
    }));
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          closeModal();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label={
        modalMode === "add"
          ? "Add food item"
          : "Edit food item"
      }
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-100 px-5 py-4 sm:px-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Food Menu
            </p>

            <h2 className="mt-0.5 font-serif text-xl font-bold text-[#0F2C23]">
              {modalMode === "add"
                ? "Add New Food Item"
                : "Edit Food Item"}
            </h2>
          </div>

          <button
            type="button"
            onClick={closeModal}
            disabled={
              isSaving || isUploadingImage
            }
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034] disabled:opacity-50"
            aria-label="Close food item form"
          >
            <X size={18} />
          </button>
        </div>

        <div className="custom-scrollbar min-w-0 flex-1 overflow-y-auto overflow-x-hidden bg-[#f8faf9] p-5 sm:p-6">
          <div className="space-y-5">
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-[#0F2C23]">
                    Food Image
                  </h3>

                  <p className="mt-1 text-xs text-gray-400">
                    Upload one clear image of this menu item.
                  </p>
                </div>

                {formData.image_url && (
                  <button
                    type="button"
                    onClick={() =>
                      setFormData(
                        (previous) => ({
                          ...previous,
                          image_url: "",
                        }),
                      )
                    }
                    disabled={
                      isSaving ||
                      isUploadingImage
                    }
                    className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-100 disabled:opacity-50"
                  >
                    <Trash2 size={14} />
                    Remove
                  </button>
                )}
              </div>

              {formData.image_url ? (
                <div className="overflow-hidden rounded-xl border border-gray-100 bg-gray-100">
                  <img
                    src={formData.image_url}
                    alt="Food item preview"
                    className="h-60 w-full object-cover"
                  />
                </div>
              ) : (
                <label className="flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 px-5 text-center transition-colors hover:border-[#b89565] hover:bg-[#f8f3eb]">
                  {isUploadingImage ? (
                    <Loader2
                      size={28}
                      className="mb-3 animate-spin text-[#0F2C23]"
                    />
                  ) : (
                    <ImagePlus
                      size={30}
                      className="mb-3 text-[#b89565]"
                    />
                  )}

                  <span className="text-sm font-bold text-[#0F2C23]">
                    {isUploadingImage
                      ? "Uploading image..."
                      : "Choose food image"}
                  </span>

                  <span className="mt-1 text-xs text-gray-400">
                    JPG, PNG or WebP, max 5 MB
                  </span>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageUpload}
                    disabled={
                      isSaving ||
                      isUploadingImage
                    }
                    className="hidden"
                  />
                </label>
              )}

              {formData.image_url && (
                <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:border-[#b89565] hover:text-[#0F2C23]">
                  {isUploadingImage ? (
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                  ) : (
                    <ImagePlus size={16} />
                  )}

                  {isUploadingImage
                    ? "Uploading..."
                    : "Replace Image"}

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageUpload}
                    disabled={
                      isSaving ||
                      isUploadingImage
                    }
                    className="hidden"
                  />
                </label>
              )}
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <h3 className="mb-4 font-bold text-[#0F2C23]">
                Food Details
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-500">
                    Item Name
                  </label>

                  <input
                    type="text"
                    value={formData.item_name}
                    onChange={(event) =>
                      setFormData(
                        (previous) => ({
                          ...previous,
                          item_name:
                            event.target.value,
                        }),
                      )
                    }
                    placeholder="Example: Paneer Butter Masala"
                    className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-500">
                    Category
                  </label>

                  <select
                    value={formData.category}
                    onChange={(event) =>
                      setFormData(
                        (previous) => ({
                          ...previous,
                          category:
                            event.target.value,
                        }),
                      )
                    }
                    className="w-full cursor-pointer rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
                  >
                    {categories.map(
                      (category) => (
                        <option
                          key={category}
                          value={category}
                        >
                          {category}
                        </option>
                      ),
                    )}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wide text-gray-500">
                        Available Variants and Prices
                        <span className="ml-1 text-red-500">
                          *
                        </span>
                      </label>

                      <p className="mt-1 text-xs text-gray-400">
                        Select every available option and enter its price.
                      </p>
                    </div>

                    <span className="rounded-full bg-[#f8f3eb] px-3 py-1 text-[11px] font-semibold text-[#8b6c43]">
                      At least one required
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {variantOptions.map(
                      ({ key, label }) => {
                        const variant =
                          formData.variants[
                            key
                          ];

                        return (
                          <div
                            key={key}
                            className={`rounded-xl border p-4 transition-colors ${
                              variant.enabled
                                ? "border-[#b89565] bg-[#fdfaf5]"
                                : "border-gray-200 bg-gray-50"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                handleVariantToggle(
                                  key,
                                )
                              }
                              disabled={
                                isSaving ||
                                isUploadingImage
                              }
                              className="flex w-full items-center gap-3 text-left disabled:cursor-not-allowed"
                              aria-pressed={
                                variant.enabled
                              }
                            >
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                                  variant.enabled
                                    ? "border-[#0F2C23] bg-[#0F2C23] text-white"
                                    : "border-gray-300 bg-white text-transparent"
                                }`}
                              >
                                <Check
                                  size={14}
                                  strokeWidth={3}
                                />
                              </span>

                              <span
                                className={`text-sm font-bold ${
                                  variant.enabled
                                    ? "text-[#0F2C23]"
                                    : "text-gray-500"
                                }`}
                              >
                                {label}
                              </span>
                            </button>

                            <div className="relative mt-3">
                              <span
                                className={`absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold ${
                                  variant.enabled
                                    ? "text-gray-500"
                                    : "text-gray-300"
                                }`}
                              >
                                ₹
                              </span>

                              <input
                                type="number"
                                min="0.01"
                                step="0.01"
                                value={variant.price}
                                onChange={(
                                  event,
                                ) =>
                                  handleVariantPriceChange(
                                    key,
                                    event.target
                                      .value,
                                  )
                                }
                                disabled={
                                  !variant.enabled ||
                                  isSaving ||
                                  isUploadingImage
                                }
                                placeholder={
                                  variant.enabled
                                    ? "Enter price"
                                    : "Unavailable"
                                }
                                className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-8 pr-3 text-sm outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
                                aria-label={`${label} price`}
                              />
                            </div>
                          </div>
                        );
                      },
                    )}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-500">
                    Description
                    <span className="ml-1 font-medium normal-case tracking-normal text-gray-400">
                      (optional)
                    </span>
                  </label>

                  <textarea
                    rows={5}
                    value={formData.description}
                    onChange={(event) =>
                      setFormData(
                        (previous) => ({
                          ...previous,
                          description:
                            event.target.value,
                        }),
                      )
                    }
                    placeholder="Write a short description of the dish..."
                    className="w-full resize-y rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm leading-6 outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
                  />
                </div>
              </div>
            </section>
          </div>
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-gray-100 bg-white px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <button
            type="button"
            onClick={closeModal}
            disabled={
              isSaving || isUploadingImage
            }
            className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSaveFoodItem}
            disabled={
              isSaving || isUploadingImage
            }
            className="flex items-center justify-center gap-2 rounded-xl bg-[#0F2C23] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? (
              <Loader2
                size={16}
                className="animate-spin"
              />
            ) : (
              <Save size={16} />
            )}

            {isSaving
              ? "Saving..."
              : modalMode === "add"
                ? "Add Food Item"
                : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}