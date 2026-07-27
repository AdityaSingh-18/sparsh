"use client";

import Image from "next/image";
import {
  Image as ImageIcon,
  Loader2,
  UploadCloud,
  X,
} from "lucide-react";
import {
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import toast from "react-hot-toast";

type GalleryUploadModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const categories = [
  { label: "Select Category...", value: "" },
  { label: "Boutique Rooms", value: "rooms" },
  { label: "The Pool", value: "pool" },
  { label: "Celebrations & Events", value: "events" },
  { label: "Gaming Zone", value: "gaming" },
  { label: "Weddings", value: "weddings" },
  { label: "Parties", value: "parties" },
  { label: "Corporate Events", value: "corporate" },
];

export default function GalleryUploadModal({
  isOpen,
  onClose,
}: GalleryUploadModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    category: "",
  });

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isUploading) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, isUploading, onClose]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const clearFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setFile(null);
    setPreviewUrl(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      subtitle: "",
      category: "",
    });

    clearFile();
    setIsDragging(false);
  };

  const closeModal = () => {
    if (isUploading) return;

    resetForm();
    onClose();
  };

  const handleInputChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const applySelectedFile = (selectedFile?: File) => {
    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      toast.error("The image must be 5MB or smaller.");
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    applySelectedFile(event.target.files?.[0]);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    applySelectedFile(event.dataTransfer.files?.[0]);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!file) {
      toast.error("Please select an image to upload.");
      return;
    }

    if (!formData.title.trim()) {
      toast.error("Image title is required.");
      return;
    }

    if (!formData.category) {
      toast.error("Please select an image category.");
      return;
    }

    setIsUploading(true);

    const uploadToast = toast.loading("Uploading gallery image...");

    try {
      const submitData = new FormData();

      submitData.append("file", file);
      submitData.append("title", formData.title.trim());
      submitData.append("subtitle", formData.subtitle.trim());
      submitData.append("category", formData.category);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: submitData,
      });

      const responseText = await response.text();
      let result: any = {};

      try {
        result = responseText ? JSON.parse(responseText) : {};
      } catch {
        result = {};
      }

      if (!response.ok) {
        throw new Error(result?.error || "Failed to upload the image.");
      }

      toast.success("Gallery image uploaded successfully.", {
        id: uploadToast,
      });

      window.dispatchEvent(new Event("image-uploaded"));

      resetForm();
      onClose();
    } catch (error: unknown) {
      console.error("Gallery upload error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to upload the gallery image.",
        {
          id: uploadToast,
        },
      );
    } finally {
      setIsUploading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          closeModal();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Upload gallery image"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-gray-100 px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f8f3eb] text-[#b89565]">
              <ImageIcon size={21} />
            </div>

            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#b89565]">
                Gallery Management
              </p>

              <h2 className="truncate font-serif text-xl font-bold text-[#0F2C23]">
                Upload Gallery Image
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={closeModal}
            disabled={isUploading}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close upload modal"
          >
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="min-h-0 flex-1 overflow-y-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-200"
        >
          <div className="grid grid-cols-1 gap-6 p-5 sm:p-6 lg:grid-cols-2">
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="gallery-title"
                  className="mb-1.5 block text-[13px] font-semibold text-gray-700"
                >
                  Image Title <span className="text-red-500">*</span>
                </label>

                <input
                  id="gallery-title"
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g. Premium Canopy Suite"
                  className="w-full rounded-lg border border-gray-200 bg-white p-3 text-sm outline-none transition-all focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="gallery-subtitle"
                  className="mb-1.5 block text-[13px] font-semibold text-gray-700"
                >
                  Subtitle
                  <span className="ml-1 font-normal text-gray-400">
                    (Optional)
                  </span>
                </label>

                <input
                  id="gallery-subtitle"
                  type="text"
                  name="subtitle"
                  value={formData.subtitle}
                  onChange={handleInputChange}
                  placeholder="e.g. Cozy evening setup"
                  className="w-full rounded-lg border border-gray-200 bg-white p-3 text-sm outline-none transition-all focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="gallery-category"
                  className="mb-1.5 block text-[13px] font-semibold text-gray-700"
                >
                  Category <span className="text-red-500">*</span>
                </label>

                <select
                  id="gallery-category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                  className="w-full cursor-pointer rounded-lg border border-gray-200 bg-white p-3 text-sm text-gray-700 outline-none transition-all focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/10"
                >
                  {categories.map((category) => (
                    <option
                      key={category.value || "placeholder"}
                      value={category.value}
                      disabled={!category.value}
                    >
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex min-w-0 flex-col">
              <label className="mb-1.5 block text-[13px] font-semibold text-gray-700">
                Upload Image <span className="text-red-500">*</span>
              </label>

              {!previewUrl ? (
                <label
                  htmlFor="gallery-file"
                  onDragEnter={(event) => {
                    event.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragOver={(event) => event.preventDefault()}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`flex min-h-[260px] w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition-all ${
                    isDragging
                      ? "border-[#b89565] bg-[#f8f3eb]"
                      : "border-gray-200 bg-gray-50 hover:border-[#b89565] hover:bg-[#f8f3eb]/40"
                  }`}
                >
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#b89565] shadow-sm">
                    <UploadCloud size={23} />
                  </div>

                  <p className="text-sm font-bold text-gray-700">
                    Click to upload or drag and drop
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    JPG, PNG or WEBP · Maximum 5MB
                  </p>

                  <input
                    ref={fileInputRef}
                    id="gallery-file"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </label>
              ) : (
                <div className="group relative min-h-[260px] overflow-hidden rounded-xl border border-gray-200 bg-gray-100">
                  <Image
                    src={previewUrl}
                    alt="Selected gallery preview"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />

                  <div className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={clearFile}
                      disabled={isUploading}
                      className="flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-red-600 shadow-lg transition-colors hover:bg-red-50 disabled:opacity-50"
                    >
                      <X size={16} />
                      Remove Image
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-gray-100 bg-gray-50 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            <button
              type="button"
              onClick={resetForm}
              disabled={isUploading}
              className="rounded-lg border border-gray-200 bg-white px-6 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-100 disabled:opacity-50"
            >
              Reset
            </button>

            <button
              type="submit"
              disabled={isUploading || !file}
              className="flex min-w-[165px] items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isUploading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <UploadCloud size={16} />
              )}

              {isUploading ? "Uploading..." : "Save & Publish"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}