"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import { useDashboardAccess } from "@/lib/auth/DashboardAccessContext";

import {
  BedDouble,
  CheckCircle,
  IndianRupee,
  Plus,
  Wrench,
} from "lucide-react";
import { showToast } from "@/app/Component/ui/Toast";

import RoomsTable from "../../Component/admin/rooms/RoomsTable";
import AddRoomModal from "../../Component/admin/rooms/AddRoomModal";
import ViewRoomModal from "../../Component/admin/rooms/ViewRoomModal";
import DeleteRoomModal from "../../Component/admin/rooms/DeleteRoomModal";

type RoomStatus = "Active" | "Maintenance" | "Inactive";

const normalizeRoomStatus = (value: unknown): RoomStatus => {
  const normalized = String(value || "")
    .trim()
    .toLowerCase();

  if (normalized === "maintenance") {
    return "Maintenance";
  }

  if (normalized === "inactive") {
    return "Inactive";
  }

  return "Active";
};

export default function RoomsDashboard() {
  const { can } = useDashboardAccess();

  const canAdd = can("rooms", "add");
  const canEdit = can("rooms", "edit");
  const canDelete = can("rooms", "delete");

  const [rooms, setRooms] = useState<any[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    available: 0,
    maintenance: 0,
    maxPrice: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filterType, setFilterType] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 10,
    totalItems: 0,
    totalPages: 0,
  });

  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);

  const [pendingCoverFile, setPendingCoverFile] = useState<File | null>(null);

  const [pendingCoverPreview, setPendingCoverPreview] = useState("");

  const [pendingGalleryFiles, setPendingGalleryFiles] = useState<
    Array<{ file: File; previewUrl: string }>
  >([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [roomToDelete, setRoomToDelete] = useState<any>(null);
  const [isDeletingRoom, setIsDeletingRoom] = useState(false);

  const [formData, setFormData] = useState({
    id: "",
    room_no: "",
    room_name: "",
    room_type: "",
    floor: "",
    price: "",
    status: "Active",
    description: "",
    sqft: "",
    policies: "",
    amenities: [] as string[],
    max_adults: 2,
    max_children: 0,
    cover_image: "",
    gallery: [] as string[],
  });

  const fetchRooms = useCallback(async () => {
    setIsLoading(true);

    try {
      const params = new URLSearchParams({
        page: String(currentPage),
      });

      if (debouncedSearch) {
        params.set("search", debouncedSearch);
      }

      if (filterType !== "All") {
        params.set("roomType", filterType);
      }

      if (filterStatus !== "All") {
        params.set("status", filterStatus);
      }

      const res = await fetch(`/api/rooms?${params.toString()}`, {
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to load rooms");
      }

      setRooms(Array.isArray(data.rooms) ? data.rooms : []);

      setStats({
        total: Number(data.stats?.total || 0),
        available: Number(data.stats?.available || 0),
        maintenance: Number(data.stats?.maintenance || 0),
        maxPrice: Number(data.stats?.maxPrice || 0),
      });

      const nextPagination = {
        currentPage: Number(data.pagination?.currentPage || 1),
        pageSize: Number(data.pagination?.pageSize || 10),
        totalItems: Number(data.pagination?.totalItems || 0),
        totalPages: Number(data.pagination?.totalPages || 0),
      };

      setPagination(nextPagination);

      if (nextPagination.currentPage !== currentPage) {
        setCurrentPage(nextPagination.currentPage);
      }
    } catch (error) {
      showToast("Failed to load rooms!", "error");
      console.error(error);

      setRooms([]);

      setStats({
        total: 0,
        available: 0,
        maintenance: 0,
        maxPrice: 0,
      });

      setPagination({
        currentPage,
        pageSize: 10,
        totalItems: 0,
        totalPages: 0,
      });
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, debouncedSearch, filterStatus, filterType]);

  useEffect(() => {
    void fetchRooms();
  }, [fetchRooms]);

  useEffect(() => {
    return () => {
      if (pendingCoverPreview) {
        URL.revokeObjectURL(pendingCoverPreview);
      }

      pendingGalleryFiles.forEach(({ previewUrl }) => {
        URL.revokeObjectURL(previewUrl);
      });
    };
  }, [pendingCoverPreview, pendingGalleryFiles]);

  const handleRefresh = () => {
    void fetchRooms();
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchTerm.trim().toLowerCase());
      setCurrentPage(1);
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [searchTerm]);

  const totalPages = pagination.totalPages;

  const startEntry =
    pagination.totalItems === 0
      ? 0
      : (pagination.currentPage - 1) * pagination.pageSize + 1;

  const endEntry = Math.min(
    pagination.currentPage * pagination.pageSize,
    pagination.totalItems,
  );

  const handleNextPage = () =>
    setCurrentPage((previous) => Math.min(previous + 1, totalPages));

  const handlePrevPage = () =>
    setCurrentPage((previous) => Math.max(previous - 1, 1));

  const handleTypeFilterChange = (
    event: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    setFilterType(event.target.value);
    setCurrentPage(1);
  };

  const handleStatusFilterChange = (
    event: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    setFilterStatus(event.target.value);
    setCurrentPage(1);
  };

  const handleFileUpload = async (
    file: File,
    imageType: "cover" | "gallery",
  ) => {
    const uploadData = new FormData();
    uploadData.append("file", file);
    uploadData.append("type", imageType);
    uploadData.append("action", modalMode === "add" ? "add" : "edit");

    const res = await fetch("/api/rooms/upload", {
      method: "POST",
      body: uploadData,
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.error || "Failed to upload room image.");
    }

    return String(data.url || "");
  };

  const clearPendingRoomImages = () => {
    if (pendingCoverPreview) {
      URL.revokeObjectURL(pendingCoverPreview);
    }

    pendingGalleryFiles.forEach(({ previewUrl }) => {
      URL.revokeObjectURL(previewUrl);
    });

    setPendingCoverFile(null);
    setPendingCoverPreview("");
    setPendingGalleryFiles([]);
    setIsUploadingCover(false);
    setIsUploadingGallery(false);
  };

  const handleSetModalOpen = (open: boolean) => {
    if (!open) {
      clearPendingRoomImages();
    }

    setIsModalOpen(open);
  };

  const handleCoverUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Please select a valid image file.", "error");
      return;
    }

    if (pendingCoverPreview) {
      URL.revokeObjectURL(pendingCoverPreview);
    }

    const previewUrl = URL.createObjectURL(file);

    setPendingCoverFile(file);
    setPendingCoverPreview(previewUrl);

    setFormData((previous) => ({
      ...previous,
      cover_image: previewUrl,
    }));
  };

  const handleGalleryUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);

    event.target.value = "";

    if (selectedFiles.length === 0) {
      return;
    }

    const validFiles = selectedFiles.filter((file) =>
      file.type.startsWith("image/"),
    );

    if (validFiles.length !== selectedFiles.length) {
      showToast("Only image files can be added to the room gallery.", "error");
    }

    if (validFiles.length === 0) {
      return;
    }

    const pendingItems = validFiles.map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    setPendingGalleryFiles((previous) => [...previous, ...pendingItems]);

    setFormData((previous) => ({
      ...previous,
      gallery: [
        ...previous.gallery,
        ...pendingItems.map((item) => item.previewUrl),
      ],
    }));
  };

  const removeGalleryImage = (indexToRemove: number) => {
    setFormData((previous) => {
      const imageToRemove = previous.gallery[indexToRemove];

      if (imageToRemove && imageToRemove.startsWith("blob:")) {
        setPendingGalleryFiles((pendingPrevious) => {
          const matchingItem = pendingPrevious.find(
            (item) => item.previewUrl === imageToRemove,
          );

          if (matchingItem) {
            URL.revokeObjectURL(matchingItem.previewUrl);
          }

          return pendingPrevious.filter(
            (item) => item.previewUrl !== imageToRemove,
          );
        });
      }

      return {
        ...previous,
        gallery: previous.gallery.filter((_, index) => index !== indexToRemove),
      };
    });
  };

  const handleAmenityToggle = (amenity: string) => {
    setFormData((previous) => {
      const exists = previous.amenities.includes(amenity);

      return {
        ...previous,
        amenities: exists
          ? previous.amenities.filter((item) => item !== amenity)
          : [...previous.amenities, amenity],
      };
    });
  };

  const openAddModal = () => {
    if (!canAdd) {
      showToast("You do not have permission to add rooms", "error");
      return;
    }

    clearPendingRoomImages();
    setModalMode("add");
    setFormData({
      id: "",
      room_no: "",
      room_name: "",
      room_type: "",
      floor: "",
      price: "",
      status: "Active",
      description: "",
      sqft: "",
      policies: "",
      amenities: [],
      max_adults: 2,
      max_children: 0,
      cover_image: "",
      gallery: [],
    });
    setIsModalOpen(true);
  };

  const openViewModal = (room: any) => {
    setSelectedRoom(room);
    setIsViewModalOpen(true);
  };

  const closeViewModal = () => {
    setIsViewModalOpen(false);
    setSelectedRoom(null);
  };

  const openEditModal = (room: any) => {
    if (!canEdit) {
      showToast("You do not have permission to edit rooms", "error");
      return;
    }

    clearPendingRoomImages();
    setModalMode("edit");
    setFormData({
      ...room,
      id: String(room.id ?? ""),
      room_no: String(room.room_no ?? ""),
      room_name: String(room.room_name ?? ""),
      room_type: String(room.room_type ?? ""),
      floor: String(room.floor ?? ""),
      price: String(room.price ?? ""),
      status: normalizeRoomStatus(room.status),
      description: room.description || "",
      sqft: room.sqft || "",
      policies: room.policies || "",
      amenities: Array.isArray(room.amenities) ? room.amenities : [],
      max_adults: Number(room.max_adults ?? 2),
      max_children: Number(room.max_children ?? 0),
      cover_image: room.cover_image || "",
      gallery: Array.isArray(room.gallery) ? room.gallery : [],
    });
    setIsModalOpen(true);
  };

  const handleSaveRoom = async () => {
    const hasPermission = modalMode === "add" ? canAdd : canEdit;

    if (!hasPermission) {
      showToast(
        modalMode === "add"
          ? "You do not have permission to add rooms"
          : "You do not have permission to edit rooms",
        "error",
      );

      return;
    }

    if (!formData.room_name || !formData.room_no || !formData.price) {
      showToast("Room Name, Room Number and Price are required!", "error");
      return;
    }

    setIsSaving(true);

    try {
      /*
       * Images are intentionally uploaded only here.
       *
       * Selecting an image in the modal only creates a local
       * blob preview and does not call S3 / CloudFront.
       */
      let finalCoverImage = pendingCoverFile
        ? ""
        : String(formData.cover_image || "");

      const existingGalleryUrls = formData.gallery.filter(
        (image) => !String(image).startsWith("blob:"),
      );

      let uploadedGalleryUrls: string[] = [];

      if (pendingCoverFile) {
        setIsUploadingCover(true);

        try {
          finalCoverImage = await handleFileUpload(pendingCoverFile, "cover");
        } finally {
          setIsUploadingCover(false);
        }
      }

      if (pendingGalleryFiles.length > 0) {
        setIsUploadingGallery(true);

        try {
          uploadedGalleryUrls = await Promise.all(
            pendingGalleryFiles.map(({ file }) =>
              handleFileUpload(file, "gallery"),
            ),
          );
        } finally {
          setIsUploadingGallery(false);
        }
      }

      const finalGallery = [...existingGalleryUrls, ...uploadedGalleryUrls];

      const url =
        modalMode === "add" ? "/api/rooms" : `/api/rooms/${formData.id}`;

      const method = modalMode === "add" ? "POST" : "PUT";

      const payload = {
        ...formData,
        cover_image: finalCoverImage,
        gallery: finalGallery,
        status: normalizeRoomStatus(formData.status),
      };

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || "Something went wrong!");
      }

      showToast(
        `Room successfully ${modalMode === "add" ? "added" : "updated"}!`,
      );

      clearPendingRoomImages();
      setIsModalOpen(false);
      await fetchRooms();
    } catch (error: any) {
      showToast(error.message || "Network Error!", "error");
      console.error(error);
    } finally {
      setIsUploadingCover(false);
      setIsUploadingGallery(false);
      setIsSaving(false);
    }
  };

  const handleDeleteRoom = async () => {
    if (!canDelete) {
      showToast("You do not have permission to delete rooms", "error");
      return;
    }

    if (!roomToDelete) return;

    setIsDeletingRoom(true);
    try {
      const res = await fetch(`/api/rooms/${roomToDelete.id}`, {
        method: "DELETE",
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || "Failed to delete room");
      }

      showToast("Room deleted successfully!");
      setIsDeleteModalOpen(false);
      setRoomToDelete(null);
      await fetchRooms();
    } catch (error: any) {
      showToast(error.message || "Network Error!", "error");
      console.error(error);
    } finally {
      setIsDeletingRoom(false);
    }
  };

  const getStatusBadge = (status?: string) => {
    const normalizedStatus = String(status || "").toLowerCase();

    if (normalizedStatus === "active") {
      return "bg-[#ecfdf5] text-[#047857] border border-[#d1fae5]";
    }

    if (normalizedStatus === "maintenance") {
      return "bg-[#fff7ed] text-[#ea580c] border border-[#ffedd5]";
    }

    return "bg-gray-100 text-gray-700 border border-gray-200";
  };

  return (
    <div className="grid grid-cols-1 gap-6 w-full min-w-0 max-w-full relative">
      <div className="w-full flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#0F2C23]">
            Rooms Management
          </h1>

          <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
            <Link
              href="/dashboard"
              className="hover:text-[#b89565] transition-colors"
            >
              Dashboard
            </Link>

            <span>›</span>

            <span className="text-gray-700 font-medium">Rooms &amp; Suits</span>
          </div>
        </div>

        {canAdd && (
          <button
            type="button"
            onClick={openAddModal}
            className="w-full md:w-auto bg-[#0F2C23] text-white px-5 py-2.5 rounded-lg flex items-center justify-center gap-2 hover:bg-[#1a4034] transition-colors shadow-md text-sm font-medium shrink-0"
          >
            <Plus size={18} />
            Add New Room
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        {[
          {
            title: "Total Rooms",
            value: stats.total.toString(),
            icon: BedDouble,
          },
          {
            title: "Active Rooms",
            value: stats.available.toString(),
            icon: CheckCircle,
          },
          {
            title: "Maintenance",
            value: stats.maintenance.toString(),
            icon: Wrench,
          },
          {
            title: "Max Price",
            value: `₹ ${stats.maxPrice.toLocaleString("en-IN")}`,
            icon: IndianRupee,
          },
        ].map((stat) => (
          <div
            key={stat.title}
            className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 w-full overflow-hidden"
          >
            <div className="w-12 h-12 rounded-full bg-[#0F2C23] flex items-center justify-center text-[#b89565] shrink-0">
              <stat.icon size={20} strokeWidth={2} />
            </div>

            <div className="truncate w-full">
              <p className="text-xs text-gray-500 font-semibold mb-0.5 truncate">
                {stat.title}
              </p>

              <h3 className="text-xl font-bold text-[#0F2C23] truncate">
                {stat.value}
              </h3>
            </div>
          </div>
        ))}
      </div>

      <RoomsTable
        canEdit={canEdit}
        canDelete={canDelete}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filterType={filterType}
        filterStatus={filterStatus}
        handleTypeFilterChange={handleTypeFilterChange}
        handleStatusFilterChange={handleStatusFilterChange}
        isLoading={isLoading}
        startEntry={startEntry}
        endEntry={endEntry}
        pagination={pagination}
        currentPage={currentPage}
        totalPages={totalPages}
        handlePrevPage={handlePrevPage}
        handleNextPage={handleNextPage}
        paginatedRooms={rooms}
        handleRefresh={handleRefresh}
        openViewModal={openViewModal}
        openEditModal={openEditModal}
        setRoomToDelete={setRoomToDelete}
        setIsDeleteModalOpen={setIsDeleteModalOpen}
      />

      {isViewModalOpen && selectedRoom && (
        <ViewRoomModal
          selectedRoom={selectedRoom}
          closeViewModal={closeViewModal}
          getStatusBadge={getStatusBadge}
        />
      )}

      {isModalOpen &&
        ((modalMode === "add" && canAdd) ||
          (modalMode === "edit" && canEdit)) && (
          <AddRoomModal
            modalMode={modalMode}
            formData={formData}
            setFormData={setFormData}
            isSaving={isSaving}
            setIsModalOpen={handleSetModalOpen}
            isUploadingCover={isUploadingCover}
            isUploadingGallery={isUploadingGallery}
            handleCoverUpload={handleCoverUpload}
            handleGalleryUpload={handleGalleryUpload}
            removeGalleryImage={removeGalleryImage}
            handleAmenityToggle={handleAmenityToggle}
            handleSaveRoom={handleSaveRoom}
          />
        )}

      {canDelete && isDeleteModalOpen && roomToDelete && (
        <DeleteRoomModal
          roomToDelete={roomToDelete}
          setIsDeleteModalOpen={setIsDeleteModalOpen}
          handleDeleteRoom={handleDeleteRoom}
          isDeleting={isDeletingRoom}
        />
      )}
    </div>
  );
}