"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  BedDouble,
  CheckCircle,
  IndianRupee,
  Plus,
  Wrench,
} from "lucide-react";

import { toast, Toaster } from "react-hot-toast";

import RoomsTable from "../../Component/admin/rooms/RoomsTable";
import RoomFormModal from "../../Component/admin/rooms/RoomFormModal";
import RoomViewModal from "../../Component/admin/rooms/RoomViewModal";
import RoomDeleteModal from "../../Component/admin/rooms/RoomDeleteModal";

type RoomStatus =
  | "Active"
  | "Maintenance"
  | "Inactive";

const normalizeRoomStatus = (
  value: unknown,
): RoomStatus => {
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
    pageSize: 20,
    totalItems: 0,
    totalPages: 0,
  });

  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [roomToDelete, setRoomToDelete] = useState<any>(null);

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

  const fetchRooms = async () => {
    setIsLoading(true);

    try {
      const res = await fetch("/api/rooms", { cache: "no-store" });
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
    } catch (error) {
      toast.error("Failed to load rooms!");
      console.error(error);
      setRooms([]);
      setStats({
        total: 0,
        available: 0,
        maintenance: 0,
        maxPrice: 0,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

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

  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      const matchesType =
        filterType === "All" ||
        String(room.room_type || "").toLowerCase() === filterType.toLowerCase();

      const matchesStatus =
        filterStatus === "All" ||
        String(room.status || "").toLowerCase() === filterStatus.toLowerCase();

      const searchableText = [
        room.room_name,
        room.room_no,
        room.room_type,
        room.floor,
      ]
        .map((value) => String(value || "").toLowerCase())
        .join(" ");

      const matchesSearch =
        !debouncedSearch || searchableText.includes(debouncedSearch);

      return matchesType && matchesStatus && matchesSearch;
    });
  }, [rooms, filterType, filterStatus, debouncedSearch]);

  useEffect(() => {
    const totalItems = filteredRooms.length;
    const totalPages = Math.ceil(totalItems / pagination.pageSize);
    const resolvedCurrentPage =
      totalPages === 0 ? 1 : Math.min(currentPage, totalPages);

    setPagination((previous) => {
      const nextPagination = {
        currentPage: resolvedCurrentPage,
        pageSize: previous.pageSize,
        totalItems,
        totalPages,
      };

      if (
        previous.currentPage === nextPagination.currentPage &&
        previous.totalItems === nextPagination.totalItems &&
        previous.totalPages === nextPagination.totalPages
      ) {
        return previous;
      }

      return nextPagination;
    });

    if (resolvedCurrentPage !== currentPage) {
      setCurrentPage(resolvedCurrentPage);
    }
  }, [filteredRooms.length, currentPage, pagination.pageSize]);

  const paginatedRooms = useMemo(() => {
    const startIndex = (pagination.currentPage - 1) * pagination.pageSize;

    return filteredRooms.slice(startIndex, startIndex + pagination.pageSize);
  }, [filteredRooms, pagination.currentPage, pagination.pageSize]);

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

  const handleFileUpload = async (file: File) => {
    const uploadData = new FormData();
    uploadData.append("file", file);
    uploadData.append("title", "Room Image");
    uploadData.append("category", "Rooms");

    const res = await fetch("/api/upload", {
      method: "POST",
      body: uploadData,
    });

    const data = await res.json();

    if (!data.success) {
      throw new Error(data.error);
    }

    return data.url;
  };

  const handleCoverUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setIsUploadingCover(true);
    const toastId = toast.loading("Uploading Cover Image...");

    try {
      const s3Url = await handleFileUpload(file);
      setFormData((previous) => ({
        ...previous,
        cover_image: s3Url,
      }));
      toast.success("Cover Image Uploaded!", { id: toastId });
    } catch (error) {
      toast.error("Cover Upload Failed", { id: toastId });
      console.error(error);
    } finally {
      setIsUploadingCover(false);
    }
  };

  const handleGalleryUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setIsUploadingGallery(true);
    const toastId = toast.loading("Uploading Gallery Image...");

    try {
      const s3Url = await handleFileUpload(file);
      setFormData((previous) => ({
        ...previous,
        gallery: [...previous.gallery, s3Url],
      }));
      toast.success("Gallery Image Uploaded!", { id: toastId });
    } catch (error) {
      toast.error("Gallery Upload Failed", { id: toastId });
      console.error(error);
    } finally {
      setIsUploadingGallery(false);
    }
  };

  const removeGalleryImage = (indexToRemove: number) => {
    setFormData((previous) => ({
      ...previous,
      gallery: previous.gallery.filter((_, index) => index !== indexToRemove),
    }));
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
    if (!formData.room_name || !formData.room_no || !formData.price) {
      toast.error("Room Name, Room Number and Price are required!");
      return;
    }

    setIsSaving(true);

    const toastId = toast.loading(
      modalMode === "add" ? "Saving new room..." : "Updating room...",
    );

    try {
      const url =
        modalMode === "add" ? "/api/rooms" : `/api/rooms/${formData.id}`;

      const method = modalMode === "add" ? "POST" : "PUT";

      const payload = {
        ...formData,
        status: normalizeRoomStatus(
          formData.status,
        ),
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

      toast.success(
        `Room successfully ${modalMode === "add" ? "added" : "updated"}!`,
        { id: toastId },
      );

      setIsModalOpen(false);
      await fetchRooms();
    } catch (error: any) {
      toast.error(error.message || "Network Error!", { id: toastId });
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteRoom = async () => {
    if (!roomToDelete) return;

    const toastId = toast.loading("Deleting room...");

    try {
      const res = await fetch(`/api/rooms/${roomToDelete.id}`, {
        method: "DELETE",
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || "Failed to delete room");
      }

      toast.success("Room deleted successfully!", { id: toastId });
      setIsDeleteModalOpen(false);
      setRoomToDelete(null);
      await fetchRooms();
    } catch (error: any) {
      toast.error(error.message || "Network Error!", { id: toastId });
      console.error(error);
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
      <Toaster position="top-right" reverseOrder={false} />

      <div className="w-full flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#0F2C23]">
            Rooms &amp; Suits Management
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

        <button
          type="button"
          onClick={openAddModal}
          className="w-full md:w-auto bg-[#0F2C23] text-white px-5 py-2.5 rounded-lg flex items-center justify-center gap-2 hover:bg-[#1a4034] transition-colors shadow-md text-sm font-medium shrink-0"
        >
          <Plus size={18} />
          Add New Room
        </button>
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
        paginatedRooms={paginatedRooms}
        handleRefresh={handleRefresh}
        openViewModal={openViewModal}
        openEditModal={openEditModal}
        setRoomToDelete={setRoomToDelete}
        setIsDeleteModalOpen={setIsDeleteModalOpen}
      />

      {isViewModalOpen && selectedRoom && (
        <RoomViewModal
          selectedRoom={selectedRoom}
          closeViewModal={closeViewModal}
          getStatusBadge={getStatusBadge}
        />
      )}

      {isModalOpen && (
        <RoomFormModal
          modalMode={modalMode}
          formData={formData}
          setFormData={setFormData}
          isSaving={isSaving}
          setIsModalOpen={setIsModalOpen}
          isUploadingCover={isUploadingCover}
          isUploadingGallery={isUploadingGallery}
          handleCoverUpload={handleCoverUpload}
          handleGalleryUpload={handleGalleryUpload}
          removeGalleryImage={removeGalleryImage}
          handleAmenityToggle={handleAmenityToggle}
          handleSaveRoom={handleSaveRoom}
        />
      )}

      {isDeleteModalOpen && roomToDelete && (
        <RoomDeleteModal
          roomToDelete={roomToDelete}
          setIsDeleteModalOpen={setIsDeleteModalOpen}
          handleDeleteRoom={handleDeleteRoom}
        />
      )}
    </div>
  );
}