"use client";

import Link from "next/link";
import React, {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  useDashboardAccess,
} from "@/lib/auth/DashboardAccessContext";

import {
  Coffee,
  Cookie,
  Plus,
  Soup,
  Sun,
  UtensilsCrossed,
} from "lucide-react";
import { showToast } from "../../Component/ui/Toast";

import FoodItemsTable from "../../Component/admin/food/FoodItemsTable";
import AddFoodItemModal from "../../Component/admin/food/AddFoodItemModal";
import EditFoodItemModal from "../../Component/admin/food/EditFoodItemModal";
import ViewFoodItemModal from "../../Component/admin/food/ViewFoodItemModal";
import DeleteFoodItemModal from "../../Component/admin/food/DeleteFoodItemModal";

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

type FoodPagination = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

const createEmptyVariants = (): Record<
  FoodVariantKey,
  FoodVariantValue
> => ({
  full_plate: {
    enabled: false,
    price: "",
  },
  half_plate: {
    enabled: false,
    price: "",
  },
  large: {
    enabled: false,
    price: "",
  },
  medium: {
    enabled: false,
    price: "",
  },
  small: {
    enabled: false,
    price: "",
  },
  piece: {
    enabled: false,
    price: "",
  },
});

const createEmptyFormData =
  (): FoodItemFormData => ({
    id: "",
    item_name: "",
    category: "Main Course",
    variants: createEmptyVariants(),
    description: "",
    image_url: "",
  });

const variantLabels: Record<
  FoodVariantKey,
  string
> = {
  full_plate: "Full Plate",
  half_plate: "Half Plate",
  large: "Large",
  medium: "Medium",
  small: "Small",
  piece: "1 Piece / Item",
};

export default function FoodMenuPage() {
  const { can } = useDashboardAccess();
  
  const canAdd = can(
    "food_menu",
    "add",
  );

  const canEdit = can(
    "food_menu",
    "edit",
  );

  const canDelete = can(
    "food_menu",
    "delete",
  );

  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);

  const [stats, setStats] = useState({
    total: 0,
    mainCourse: 0,
    breakfast: 0,
    beverages: 0,
    snacks: 0,
  });

  const [pagination, setPagination] =
    useState<FoodPagination>({
      currentPage: 1,
      pageSize: 10,
      totalItems: 0,
      totalPages: 0,
    });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [pendingImageFile, setPendingImageFile] = useState<File | null>(null);
  const [pendingImagePreview, setPendingImagePreview] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [formData, setFormData] =
    useState<FoodItemFormData>(
      createEmptyFormData,
    );

  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedFoodItem, setSelectedFoodItem] = useState<FoodItem | null>(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [foodItemToDelete, setFoodItemToDelete] = useState<FoodItem | null>(null);

  const fetchFoodItems = useCallback(
    async () => {
      setIsLoading(true);

      try {
        const query = new URLSearchParams({
          page: String(currentPage),
          search: debouncedSearch,
          category: filterCategory,
        });

        const response = await fetch(
          `/api/food?${query.toString()}`,
          {
            cache: "no-store",
          },
        );

        const result = await response.json();

        if (
          !response.ok ||
          !result.success
        ) {
          throw new Error(
            result.error ||
              "Failed to load food items.",
          );
        }

        setFoodItems(
          Array.isArray(result.foodItems)
            ? result.foodItems
            : [],
        );

        setStats({
          total: Number(
            result.stats?.total || 0,
          ),
          mainCourse: Number(
            result.stats?.mainCourse || 0,
          ),
          breakfast: Number(
            result.stats?.breakfast || 0,
          ),
          beverages: Number(
            result.stats?.beverages || 0,
          ),
          snacks: Number(
            result.stats?.snacks || 0,
          ),
        });

        const nextPagination = {
          currentPage: Number(
            result.pagination?.currentPage ||
              1,
          ),
          pageSize: Number(
            result.pagination?.pageSize ||
              10,
          ),
          totalItems: Number(
            result.pagination?.totalItems ||
              0,
          ),
          totalPages: Number(
            result.pagination?.totalPages ||
              0,
          ),
        };

        setPagination(nextPagination);

        if (
          nextPagination.currentPage !==
          currentPage
        ) {
          setCurrentPage(
            nextPagination.currentPage,
          );
        }
      } catch (error) {
        console.error(
          "Food items fetch error:",
          error,
        );

        showToast(
          error instanceof Error
            ? error.message
            : "Failed to load food items",
            "error"
        );

        setFoodItems([]);
        setStats({
          total: 0,
          mainCourse: 0,
          breakfast: 0,
          beverages: 0,
          snacks: 0,
        });
        setPagination({
          currentPage: 1,
          pageSize: 10,
          totalItems: 0,
          totalPages: 0,
        });
      } finally {
        setIsLoading(false);
      }
    },
    [
      currentPage,
      debouncedSearch,
      filterCategory,
    ],
  );

  useEffect(() => {
    void fetchFoodItems();
  }, [fetchFoodItems]);

  useEffect(() => {
    const timeoutId =
      window.setTimeout(() => {
        setDebouncedSearch(
          searchTerm.trim(),
        );
        setCurrentPage(1);
      }, 400);

    return () =>
      window.clearTimeout(timeoutId);
  }, [searchTerm]);

  const startEntry =
    pagination.totalItems === 0
      ? 0
      : (pagination.currentPage - 1) *
          pagination.pageSize +
        1;

  const endEntry = Math.min(
    pagination.currentPage *
      pagination.pageSize,
    pagination.totalItems,
  );

  const clearPendingImage = () => {
    if (pendingImagePreview) {
      URL.revokeObjectURL(pendingImagePreview);
    }

    setPendingImageFile(null);
    setPendingImagePreview("");
  };

  const setAddModalOpen = (value: boolean) => {
    if (!value) {
      clearPendingImage();
    }

    setIsAddModalOpen(value);
  };

  const setEditModalOpen = (value: boolean) => {
    if (!value) {
      clearPendingImage();
    }

    setIsEditModalOpen(value);
  };

  const openAddModal = () => {
    if (!canAdd) return;

    clearPendingImage();
    setFormData(createEmptyFormData());
    setIsEditModalOpen(false);
    setIsAddModalOpen(true);
  };

  const openEditModal = (
    foodItem: FoodItem,
  ) => {
    if (!canEdit)   return;

    clearPendingImage();

    const toVariantValue = (
      value:
        | number
        | string
        | null
        | undefined,
    ): FoodVariantValue => {
      const price = Number(value);
      const enabled = Number.isFinite(price) && price > 0;

      return {
        enabled,
        price: enabled
          ? String(price)
          : "",
      };
    };

    setFormData({
      id: String(foodItem.id),
      item_name: String(
        foodItem.item_name || "",
      ),
      category: String(
        foodItem.category ||
          "Main Course",
      ),
      variants: {
        full_plate: toVariantValue(
          foodItem.full_plate_price,
        ),
        half_plate: toVariantValue(
          foodItem.half_plate_price,
        ),
        large: toVariantValue(
          foodItem.large_price,
        ),
        medium: toVariantValue(
          foodItem.medium_price,
        ),
        small: toVariantValue(
          foodItem.small_price,
        ),
        piece: toVariantValue(
          foodItem.piece_price,
        ),
      },
      description: String(
        foodItem.description || "",
      ),
      image_url: String(
        foodItem.image_url || "",
      ),
    });

    setIsAddModalOpen(false);
    setIsEditModalOpen(true);
  };

  const openDeleteModal = (
    foodItem: FoodItem,
  ) => {
    if (!canDelete || isDeleting) {
      return;
    }

    setFoodItemToDelete(foodItem);
    setIsDeleteModalOpen(true);
  };

  const openViewModal = (
    foodItem: FoodItem,
  ) => {
    setSelectedFoodItem(foodItem);
    setIsViewModalOpen(true);
  };

  const uploadFoodImage = async (
    file: File,
    action: "add" | "edit",
  ) => {
    const uploadData = new FormData();
    uploadData.append("file", file);

    const response = await fetch(
      `/api/food/upload?action=${action}`,
      {
        method: "POST",
        body: uploadData,
      },
    );

    const result =
      await response.json();

    if (
      !response.ok ||
      !result.success ||
      !result.url
    ) {
      throw new Error(
        result.error ||
          "Image upload failed.",
      );
    }

    return String(result.url);
  };

  const handleImageUpload = (
    event: React.ChangeEvent<HTMLInputElement>,
    action: "add" | "edit",
  ) => {
    const hasPermission =
      action === "add"
        ? canAdd
        : canEdit;

    if (!hasPermission) {
      showToast(`You do not have permission to ${action} food items`, "error");
      event.target.value = "";
      return;
    }

    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      showToast("Please select a JPG, PNG or WEBP image", "error");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast("Food image must be smaller than 5 MB", "error");
      return;
    }

    if (file.size <= 0) {
      showToast("The selected food image is empty", "error");
      return;
    }

    if (pendingImagePreview) {
      URL.revokeObjectURL(pendingImagePreview);
    }

    const previewUrl =
      URL.createObjectURL(file);

    setPendingImageFile(file);
    setPendingImagePreview(previewUrl);

    setFormData((previous) => ({
      ...previous,
      image_url: previewUrl,
    }));
  };

  const handleAddImageUpload = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) =>
    handleImageUpload(
      event,
      "add",
    );

  const handleEditImageUpload = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) =>
    handleImageUpload(
      event,
      "edit",
    );

  const getFoodItemPayload = () => {
    const itemName = formData.item_name.trim();
    const category = formData.category.trim();
    const imageUrl = formData.image_url.trim();

    if (!itemName || !category || !imageUrl) {
      showToast("Image, item name and category are required", "error");
      return null;
    }

    const variantEntries =
      Object.entries(
        formData.variants,
      ) as Array<
        [
          FoodVariantKey,
          FoodVariantValue,
        ]
      >;

    const selectedVariants =
      variantEntries.filter(
        ([, variant]) =>
          variant.enabled,
      );

    if (selectedVariants.length === 0) {
      showToast("Select at least one food variant", "error");
      return null;
    }

    const invalidVariant =
      selectedVariants.find(
        ([, variant]) => {
          const price = Number(
            variant.price,
          );

          return (
            !Number.isFinite(price) ||
            price <= 0
          );
        },
      );

    if (invalidVariant) {
      showToast(`Enter a valid price for ${variantLabels[invalidVariant[0]]}.`, "error");
      return null;
    }

    const getVariantPrice = (key: FoodVariantKey) => {
      const variant = formData.variants[key];
      return variant.enabled
        ? Number(variant.price)
        : null;
    };

    return {
      item_name: itemName,
      category,
      full_plate_price: getVariantPrice("full_plate"),
      half_plate_price: getVariantPrice("half_plate"),
      large_price: getVariantPrice("large"),
      medium_price: getVariantPrice("medium"),
      small_price: getVariantPrice("small"),
      piece_price: getVariantPrice("piece"),
      description: formData.description.trim(),
      image_url: imageUrl,
    };
  };

  const handleAddFoodItem = async () => {
      if (!canAdd || isSaving) {
        return;
      }

      const payload = getFoodItemPayload();
      if (!payload)   return;

      if (
        payload.image_url.startsWith("blob:") &&
        !pendingImageFile
      ) {
        showToast("Please select the food image again", "error");
        return;
      }

      setIsSaving(true);
      try {
        let finalPayload = payload;

        if (pendingImageFile) {
          setIsUploadingImage(true);

          try {
            const imageUrl =
              await uploadFoodImage(
                pendingImageFile,
                "add",
              );

            finalPayload = {
              ...payload,
              image_url: imageUrl,
            };

            if (pendingImagePreview) {
              URL.revokeObjectURL(
                pendingImagePreview,
              );
            }

            setPendingImageFile(null);
            setPendingImagePreview("");

            setFormData((previous) => ({
              ...previous,
              image_url: imageUrl,
            }));
          } finally {
            setIsUploadingImage(false);
          }
        }

        const response = await fetch(
          "/api/food",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify(
              finalPayload,
            ),
          },
        );

        const result =
          await response.json();

        if (
          !response.ok ||
          !result.success
        ) {
          throw new Error(
            result.error ||
              "Failed to add food item.",
          );
        }

        showToast("Food item added successfully");
        clearPendingImage();
        setIsAddModalOpen(false);
        setFormData(createEmptyFormData());

        if (currentPage !== 1) {
          setCurrentPage(1);
        } else {
          await fetchFoodItems();
        }
      } catch (error) {
        console.error("Add food item error:", error);

        showToast(
          error instanceof Error
            ? error.message
            : "Failed to add food item",
            "error"
        );
      } finally {
        setIsUploadingImage(false);
        setIsSaving(false);
      }
    };

  const handleEditFoodItem =
    async () => {
      if (!canEdit || isSaving) {
        return;
      }

      const foodItemId = Number(
        formData.id,
      );

      if (
        !Number.isInteger(
          foodItemId,
        ) ||
        foodItemId <= 0
      ) {
        showToast("Invalid food item ID", "error");
        return;
      }

      const payload =
        getFoodItemPayload();

      if (!payload)   return;

      if (
        payload.image_url.startsWith("blob:") &&
        !pendingImageFile
      ) {
        showToast("Please select the food image again", "error");
        return;
      }

      setIsSaving(true);

      try{
        let finalPayload = payload;

        if (pendingImageFile) {
          setIsUploadingImage(true);

          try {
            const imageUrl =
              await uploadFoodImage(
                pendingImageFile,
                "edit",
              );

            finalPayload = {
              ...payload,
              image_url: imageUrl,
            };

            if (pendingImagePreview) {
              URL.revokeObjectURL(
                pendingImagePreview,
              );
            }

            setPendingImageFile(null);
            setPendingImagePreview("");

            setFormData((previous) => ({
              ...previous,
              image_url: imageUrl,
            }));
          } finally {
            setIsUploadingImage(false);
          }
        }

        const response = await fetch(
          `/api/food/${foodItemId}`,
          {
            method: "PUT",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify(
              finalPayload,
            ),
          },
        );

        const result =
          await response.json();

        if (
          !response.ok ||
          !result.success
        ) {
          throw new Error(
            result.error ||
              "Failed to update food item.",
          );
        }

        showToast("Food item updated successfully");
        clearPendingImage();
        setIsEditModalOpen(false);
        setFormData(
          createEmptyFormData(),
        );
        await fetchFoodItems();
      } catch (error) {
        console.error(
          "Edit food item error:",
          error,
        );

        showToast(
          error instanceof Error
            ? error.message
            : "Failed to update food item.",
            "error"
        );
      } finally {
        setIsUploadingImage(false);
        setIsSaving(false);
      }
    };

  const handleDeleteFoodItem =
    async () => {
      if (!canDelete || !foodItemToDelete || isDeleting) {
        return;
      }
      setIsDeleting(true);

      try{
        const response = await fetch(
          `/api/food/${foodItemToDelete.id}`,
          {
            method: "DELETE",
          },
        );

        const result =
          await response.json();

        if (
          !response.ok ||
          !result.success
        ) {
          throw new Error(
            result.error ||
              "Failed to delete food item.",
          );
        }

        showToast("Food item deleted successfully");
        setIsDeleteModalOpen(false);
        setFoodItemToDelete(null);

        await fetchFoodItems();
      } catch (error) {
        console.error(
          "Food item delete error:",
          error,
        );

        showToast(
          error instanceof Error
            ? error.message
            : "Failed to delete food item.",
            "error"
        );
      } finally {
        setIsDeleting(false);
      }
    };

  const statCards = [
    {
      title: "Total Items",
      value: stats.total,
      icon: UtensilsCrossed,
    },
    {
      title: "Main Course",
      value: stats.mainCourse,
      icon: Soup,
    },
    {
      title: "Breakfast",
      value: stats.breakfast,
      icon: Sun,
    },
    {
      title: "Beverages",
      value: stats.beverages,
      icon: Coffee,
    },
    {
      title: "Snacks",
      value: stats.snacks,
      icon: Cookie,
    },
  ];

  return (
    <div className="relative grid w-full min-w-0 max-w-full grid-cols-1 gap-6">
      <div className="flex w-full flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#0F2C23]">
            Food Menu Management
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
              Food Menu
            </span>
          </div>
        </div>

        {canAdd && (
          <button
            type="button"
            onClick={openAddModal}
            className="flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 py-2.5 text-sm font-medium text-white shadow-md transition-colors hover:bg-[#1a4034] md:w-auto"
          >
            <Plus size={18} />
            Add Food Item
          </button>
        )}
      </div>

      <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {statCards.map((stat) => (
          <div
            key={stat.title}
            className="flex w-full items-center gap-3 overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-[#b89565]">
              <stat.icon
                size={20}
                strokeWidth={2}
              />
            </div>

            <div className="w-full truncate">
              <p className="mb-0.5 truncate text-xs font-semibold text-gray-500">
                {stat.title}
              </p>

              <h3 className="truncate text-xl font-bold text-[#0F2C23]">
                {stat.value}
              </h3>
            </div>
          </div>
        ))}
      </div>

      <FoodItemsTable
        canEdit={canEdit}
        canDelete={canDelete}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filterCategory={
          filterCategory
        }
        setFilterCategory={(value) => {
          setFilterCategory(value);
          setCurrentPage(1);
        }}
        isLoading={isLoading}
        startEntry={startEntry}
        endEntry={endEntry}
        totalItems={
          pagination.totalItems
        }
        currentPage={
          pagination.currentPage
        }
        totalPages={
          pagination.totalPages
        }
        foodItems={foodItems}
        handlePrevPage={() =>
          setCurrentPage((previous) =>
            Math.max(previous - 1, 1),
          )
        }
        handleNextPage={() =>
          setCurrentPage((previous) =>
            Math.min(
              previous + 1,
              pagination.totalPages,
            ),
          )
        }
        handleRefresh={() =>
          void fetchFoodItems()
        }
        openViewModal={openViewModal}
        openEditModal={openEditModal}
        openDeleteModal={
          openDeleteModal
        }
      />

      {canAdd && isAddModalOpen && (
        <AddFoodItemModal
          canAdd={canAdd}
          formData={formData}
          setFormData={setFormData}
          isSaving={isSaving}
          isUploadingImage={
            isUploadingImage
          }
          setIsModalOpen={
            setAddModalOpen
          }
          handleImageUpload={
            handleAddImageUpload
          }
          handleSaveFoodItem={
            handleAddFoodItem
          }
        />
      )}

      {canEdit && isEditModalOpen && (
        <EditFoodItemModal
          canEdit={canEdit}
          formData={formData}
          setFormData={setFormData}
          isSaving={isSaving}
          isUploadingImage={
            isUploadingImage
          }
          setIsModalOpen={
            setEditModalOpen
          }
          handleImageUpload={
            handleEditImageUpload
          }
          handleSaveFoodItem={
            handleEditFoodItem
          }
        />
      )}

      {isViewModalOpen &&
        selectedFoodItem && (
          <ViewFoodItemModal
            selectedFoodItem={
              selectedFoodItem
            }
            closeViewModal={() => {
              setIsViewModalOpen(false);
              setSelectedFoodItem(null);
            }}
          />
        )}

      {canDelete && isDeleteModalOpen &&
        foodItemToDelete && (
          <DeleteFoodItemModal
            foodItemToDelete={
              foodItemToDelete
            }
            setIsDeleteModalOpen={
              setIsDeleteModalOpen
            }
            handleDeleteFoodItem={
              handleDeleteFoodItem
            }
            isDeleting={isDeleting}
          />
        )}
    </div>
  );
}