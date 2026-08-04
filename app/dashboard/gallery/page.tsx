"use client";

import Link from "next/link";
import { ImagePlus } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import toast from "react-hot-toast";

import {
  useDashboardAccess,
} from "@/lib/auth/DashboardAccessContext";

import GalleryList, {
  type GalleryCategoryCounts,
  type GalleryDeleteImage,
  type GalleryFilter,
  type GalleryImage,
  isGalleryCategory,
} from "../../Component/admin/gallery/GalleryList";
import UploadGalleryModal from "../../Component/admin/gallery/UploadGalleryModal";

const emptyCategoryCounts: GalleryCategoryCounts = {
  pool: 0,
  rooms: 0,
  events: 0,
  gaming: 0,
};

export default function GalleryPage() {
  const { can } = useDashboardAccess();

  const canAdd = can(
    "gallery",
    "add",
  );

  const canDelete = can(
    "gallery",
    "delete",
  );

  const [images, setImages] =
    useState<GalleryImage[]>([]);

  const [
    activeCategory,
    setActiveCategory,
  ] = useState<GalleryFilter>("all");

  const [isLoading, setIsLoading] =
    useState(true);

  const [
    isRefreshing,
    setIsRefreshing,
  ] = useState(false);

  const [deletingId, setDeletingId] =
    useState<number | null>(null);

  const [
    isUploadModalOpen,
    setIsUploadModalOpen,
  ] = useState(false);

  const fetchImages = useCallback(
    async (
      showInitialLoader = false,
    ) => {
      if (showInitialLoader) {
        setIsLoading(true);
      } else {
        setIsRefreshing(true);
      }

      try {
        const response = await fetch(
          "/api/gallery",
          {
            cache: "no-store",
          },
        );

        const responseText =
          await response.text();

        let result: unknown = [];

        try {
          result = responseText
            ? JSON.parse(responseText)
            : [];
        } catch {
          result = [];
        }

        if (!response.ok) {
          const errorMessage =
            typeof result === "object" &&
            result !== null &&
            "error" in result &&
            typeof result.error ===
              "string"
              ? result.error
              : "Failed to load gallery images.";

          toast.error(errorMessage);
          return;
        }

        setImages(
          Array.isArray(result)
            ? (result as GalleryImage[])
            : [],
        );
      } catch (error) {
        console.warn(
          "Gallery request failed:",
          error,
        );

        toast.error(
          "Unable to load gallery images. Please try again.",
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [],
  );

  useEffect(() => {
    void fetchImages(true);
  }, [fetchImages]);

  const categoryCounts =
    useMemo<GalleryCategoryCounts>(
      () =>
        images.reduce(
          (counts, image) => {
            if (
              isGalleryCategory(
                image.category,
              )
            ) {
              counts[image.category] += 1;
            }

            return counts;
          },
          {
            ...emptyCategoryCounts,
          },
        ),
      [images],
    );

  const visibleImages =
    useMemo(() => {
      if (
        activeCategory === "all"
      ) {
        return images;
      }

      return images.filter(
        (image) =>
          image.category ===
          activeCategory,
      );
    }, [activeCategory, images]);

  const handleOpenUploadModal = () => {
    if (!canAdd) return;

    setIsUploadModalOpen(true);
  };

  const handleCloseUploadModal = () => {
    setIsUploadModalOpen(false);
  };

  const handleDeleteImage = async (
    target: GalleryDeleteImage,
  ): Promise<boolean> => {
    if (
      !canDelete ||
      deletingId !== null
    ) {
      return false;
    }

    setDeletingId(target.id);

    try {
      const response = await fetch(
        "/api/gallery/delete",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            id: target.id,
            imageUrl: target.src,
          }),
        },
      );

      const responseText =
        await response.text();

      let result: {
        success?: boolean;
        message?: string;
        error?: string;
      } = {};

      try {
        result = responseText
          ? JSON.parse(responseText)
          : {};
      } catch {
        result = {};
      }

      if (
        !response.ok ||
        !result.success
      ) {
        toast.error(
          result.error ||
            "Failed to delete the image.",
        );

        return false;
      }

      setImages((previous) =>
        previous.filter(
          (image) =>
            image.id !== target.id,
        ),
      );

      toast.success(
        result.message ||
          "Gallery image deleted successfully.",
      );

      return true;
    } catch (error) {
      console.warn(
        "Gallery delete request failed:",
        error,
      );

      toast.error(
        "Unable to delete the gallery image. Please try again.",
      );

      return false;
    } finally {
      setDeletingId(null);
    }
  };

  const handleUploaded = () => {
    if (!canAdd) return;

    setIsUploadModalOpen(false);
    setActiveCategory("all");
    void fetchImages(false);
  };

  return (
    <div className="relative grid w-full min-w-0 max-w-full grid-cols-1 gap-6">
      <div className="flex w-full flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#0F2C23]">
            Gallery Management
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
              Gallery
            </span>
          </div>
        </div>

        {canAdd && (
          <button
            type="button"
            onClick={
              handleOpenUploadModal
            }
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#1a4034] md:w-auto"
          >
            <ImagePlus size={18} />
            Add Gallery Image
          </button>
        )}
      </div>

      <GalleryList
        images={visibleImages}
        totalImages={images.length}
        activeCategory={
          activeCategory
        }
        categoryCounts={
          categoryCounts
        }
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        deletingId={deletingId}
        canDelete={canDelete}
        onCategoryChange={
          setActiveCategory
        }
        onRefresh={() =>
          void fetchImages(false)
        }
        onDelete={
          handleDeleteImage
        }
      />

      {canAdd && (
        <UploadGalleryModal
          isOpen={
            isUploadModalOpen
          }
          canAdd={canAdd}
          onClose={
            handleCloseUploadModal
          }
          onUploaded={
            handleUploaded
          }
        />
      )}
    </div>
  );
}