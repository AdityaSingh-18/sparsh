"use client";

import Link from "next/link";
import { ImagePlus } from "lucide-react";
import { useState } from "react";

import GalleryList from "../../Component/admin/gallery/GalleryList";
import GalleryUploadModal from "../../Component/admin/gallery/GalleryUploadModal";

export default function GalleryPage() {
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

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

            <span className="font-medium text-gray-700">Gallery</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsUploadModalOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#1a4034] md:w-auto"
        >
          <ImagePlus size={18} />
          Add Gallery Image
        </button>
      </div>

      <GalleryList />

      <GalleryUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
      />
    </div>
  );
}