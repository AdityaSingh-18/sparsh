"use client";

import Image from "next/image";
import {
  Eye,
  ImageOff,
  Loader2,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import toast from "react-hot-toast";

type GalleryImage = {
  id: number;
  category: string;
  title: string;
  subtitle?: string;
  src: string;
  alt?: string;
};

type DeleteTarget = {
  id: number;
  title: string;
  src: string;
};

const categoryLabels: Record<string, string> = {
  rooms: "Boutique Rooms",
  pool: "The Pool",
  events: "Events",
  gaming: "Gaming Zone",
  weddings: "Weddings",
  parties: "Parties",
  corporate: "Corporate Events",
  uncategorized: "Uncategorized",
};

const getCategoryLabel = (category: string) =>
  categoryLabels[category] ||
  category
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

export default function GalleryList() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [previewImage, setPreviewImage] = useState<GalleryImage | null>(null);

  const fetchImages = useCallback(async (showInitialLoader = false) => {
    if (showInitialLoader) {
      setLoading(true);
    } else {
      setRefreshing(true);
    }

    try {
      const response = await fetch("/api/gallery", {
        cache: "no-store",
      });

      const responseText = await response.text();
      let result: any = [];

      try {
        result = responseText ? JSON.parse(responseText) : [];
      } catch {
        result = [];
      }

      if (!response.ok) {
        throw new Error(result?.error || "Failed to load gallery images.");
      }

      setImages(Array.isArray(result) ? result : []);
    } catch (error: unknown) {
      console.error("Gallery fetch error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to load gallery images.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchImages(true);

    const handleImageUploaded = () => {
      setActiveCategory("all");
      void fetchImages(false);
    };

    window.addEventListener("image-uploaded", handleImageUploaded);

    return () => {
      window.removeEventListener("image-uploaded", handleImageUploaded);
    };
  }, [fetchImages]);

  const categories = useMemo(() => {
    const values = Array.from(
      new Set(
        images
          .map((image) => image.category || "uncategorized")
          .filter(Boolean),
      ),
    );

    return values.sort((first, second) =>
      getCategoryLabel(first).localeCompare(getCategoryLabel(second)),
    );
  }, [images]);

  const categoryCounts = useMemo(() => {
    return images.reduce<Record<string, number>>((counts, image) => {
      const category = image.category || "uncategorized";

      counts[category] = (counts[category] || 0) + 1;

      return counts;
    }, {});
  }, [images]);

  const visibleImages = useMemo(() => {
    if (activeCategory === "all") {
      return images;
    }

    return images.filter(
      (image) => (image.category || "uncategorized") === activeCategory,
    );
  }, [activeCategory, images]);

  useEffect(() => {
    if (
      activeCategory !== "all" &&
      !categories.includes(activeCategory)
    ) {
      setActiveCategory("all");
    }
  }, [activeCategory, categories]);

  const handleDelete = async () => {
    if (!deleteTarget || deletingId !== null) return;

    const target = deleteTarget;

    setDeletingId(target.id);

    const deleteToast = toast.loading("Deleting gallery image...");

    try {
      const response = await fetch("/api/gallery/delete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: target.id,
          imageUrl: target.src,
        }),
      });

      const responseText = await response.text();
      let result: any = {};

      try {
        result = responseText ? JSON.parse(responseText) : {};
      } catch {
        result = {};
      }

      if (!response.ok || !result.success) {
        throw new Error(result?.error || "Failed to delete the image.");
      }

      setImages((previous) =>
        previous.filter((image) => image.id !== target.id),
      );
      setDeleteTarget(null);

      toast.success("Gallery image deleted successfully.", {
        id: deleteToast,
      });
    } catch (error: unknown) {
      console.error("Gallery delete error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to delete the gallery image.",
        {
          id: deleteToast,
        },
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <section className="flex min-h-[560px] w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex shrink-0 flex-col gap-4 border-b border-gray-100 px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#b89565]">
              Gallery Library
            </p>

            <h2 className="mt-0.5 truncate font-serif text-xl font-bold text-[#0F2C23]">
              Uploaded Images
              <span className="ml-2 text-sm font-semibold text-gray-400">
                ({images.length})
              </span>
            </h2>
          </div>

          <button
            type="button"
            onClick={() => void fetchImages(false)}
            disabled={loading || refreshing}
            className="flex h-10 w-10 shrink-0 items-center justify-center self-end rounded-lg border border-gray-200 bg-white text-gray-500 transition-colors hover:border-[#b89565] hover:text-[#0F2C23] disabled:cursor-not-allowed disabled:opacity-50 lg:self-auto"
            title="Refresh gallery"
            aria-label="Refresh gallery"
          >
            <RefreshCw
              size={17}
              className={refreshing ? "animate-spin" : ""}
            />
          </button>
        </div>

        <div className="shrink-0 border-b border-gray-100 bg-[#fbfcfc] px-4 py-3 sm:px-5">
          <div className="flex max-w-full items-center gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-200">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`flex shrink-0 items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-bold transition-colors ${
                activeCategory === "all"
                  ? "border-[#0F2C23] bg-[#0F2C23] text-white"
                  : "border-gray-200 bg-white text-gray-600 hover:border-[#b89565] hover:text-[#0F2C23]"
              }`}
            >
              All Images
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] ${
                  activeCategory === "all"
                    ? "bg-white/15 text-white"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {images.length}
              </span>
            </button>

            {categories.map((category) => {
              const isActive = activeCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`flex shrink-0 items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-bold transition-colors ${
                    isActive
                      ? "border-[#0F2C23] bg-[#0F2C23] text-white"
                      : "border-gray-200 bg-white text-gray-600 hover:border-[#b89565] hover:text-[#0F2C23]"
                  }`}
                >
                  {getCategoryLabel(category)}

                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      isActive
                        ? "bg-white/15 text-white"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {categoryCounts[category] || 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-h-0 flex-1">
          {loading ? (
            <div className="flex min-h-[430px] flex-col items-center justify-center px-6 text-center">
              <Loader2
                size={30}
                className="mb-3 animate-spin text-[#0F2C23]"
              />

              <p className="text-sm font-bold text-gray-700">
                Loading gallery images...
              </p>
            </div>
          ) : visibleImages.length === 0 ? (
            <div className="flex min-h-[430px] flex-col items-center justify-center px-6 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f8f3eb] text-[#b89565]">
                <ImageOff size={25} />
              </div>

              <h3 className="font-bold text-[#0F2C23]">
                {images.length === 0
                  ? "No gallery images yet"
                  : "No images in this category"}
              </h3>

              <p className="mt-1 max-w-sm text-sm leading-6 text-gray-400">
                {images.length === 0
                  ? "Use the Add Gallery Image button to upload your first image."
                  : "Choose another category or upload an image to this category."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">
              {visibleImages.map((image) => (
                <article
                  key={image.id}
                  className="group min-w-0 overflow-hidden rounded-xl border border-gray-100 bg-white transition-all hover:-translate-y-0.5 hover:border-[#b89565]/35 hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100">
                    <Image
                      src={image.src}
                      alt={image.alt || image.title || "Gallery image"}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 flex items-start justify-end gap-2 bg-gradient-to-b from-black/45 via-transparent to-black/20 p-3 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => setPreviewImage(image)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/95 text-gray-600 shadow-md transition-colors hover:bg-white hover:text-blue-600"
                        title="Preview image"
                        aria-label={`Preview ${image.title}`}
                      >
                        <Eye size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setDeleteTarget({
                            id: image.id,
                            title: image.title,
                            src: image.src,
                          })
                        }
                        disabled={deletingId !== null}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-600 text-white shadow-md transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        title="Delete image"
                        aria-label={`Delete ${image.title}`}
                      >
                        {deletingId === image.id ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Trash2 size={16} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="p-4">
                    <div className="flex min-w-0 items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-bold text-[#0F2C23]">
                          {image.title || "Untitled image"}
                        </h3>

                        {image.subtitle ? (
                          <p className="mt-1 line-clamp-2 min-h-8 text-xs leading-4 text-gray-400">
                            {image.subtitle}
                          </p>
                        ) : (
                          <p className="mt-1 min-h-8 text-xs text-gray-300">
                            No subtitle
                          </p>
                        )}
                      </div>
                    </div>

                    <span className="mt-3 inline-flex rounded-full border border-[#dbe9e4] bg-[#edf5f2] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#0F2C23]">
                      {getCategoryLabel(
                        image.category || "uncategorized",
                      )}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setPreviewImage(null);
            }
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Gallery image preview"
        >
          <div className="flex h-[90vh] max-h-[900px] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">            
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-gray-100 px-5 py-4 sm:px-6">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#b89565]">
                  Image Preview
                </p>

                <h2 className="mt-0.5 truncate font-serif text-xl font-bold text-[#0F2C23]">
                  {previewImage.title || "Untitled image"}
                </h2>

                {previewImage.subtitle ? (
                  <p className="mt-1 truncate text-sm text-gray-400">
                    {previewImage.subtitle}
                  </p>
                ) : null}
              </div>

              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034]"
                aria-label="Close image preview"
              >
                <X size={17} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-hidden bg-[#f4f6f5]">
              <div className="relative h-full w-full overflow-hidden rounded-xl">
                <Image
                  src={previewImage.src}
                  alt={
                    previewImage.alt ||
                    previewImage.title ||
                    "Gallery image preview"
                  }
                  fill
                  sizes="(max-width: 1024px) 100vw, 960px"
                  className="object-contain"
                  priority
                />
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-gray-100 bg-white px-5 py-4 sm:px-6">
              <span className="inline-flex rounded-full border border-[#dbe9e4] bg-[#edf5f2] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#0F2C23]">
                {getCategoryLabel(
                  previewImage.category || "uncategorized",
                )}
              </span>

              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="rounded-lg bg-[#0F2C23] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1a4034]"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              deletingId === null
            ) {
              setDeleteTarget(null);
            }
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Confirm image deletion"
        >
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-5 py-4 sm:px-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-red-500">
                  Permanent action
                </p>

                <h2 className="mt-0.5 font-serif text-xl font-bold text-[#0F2C23]">
                  Delete Gallery Image?
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deletingId !== null}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034] disabled:opacity-50"
                aria-label="Close delete confirmation"
              >
                <X size={17} />
              </button>
            </div>

            <div className="px-5 py-6 sm:px-6">
              <div className="flex items-start gap-4">
                <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-gray-200 bg-gray-100">
                  <Image
                    src={deleteTarget.src}
                    alt={deleteTarget.title || "Image to delete"}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>

                <div className="min-w-0">
                  <h3 className="truncate font-bold text-gray-900">
                    {deleteTarget.title || "Untitled image"}
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-gray-500">
                    This removes the image from both S3 storage and the gallery
                    database. This action cannot be undone.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deletingId !== null}
                className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100 disabled:opacity-50"
              >
                Keep Image
              </button>

              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={deletingId !== null}
                className="flex min-w-[145px] items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deletingId !== null ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={16} />
                    Delete Image
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}