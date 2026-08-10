"use client";

import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";

import { Loader2, Minus, Plus, Trash2, UploadCloud, X } from "lucide-react";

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

const AVAILABLE_AMENITIES = [
  "Air Conditioning",
  "High-Speed Wi-Fi",
  "Electric Kettle",
  "Pool Access",
  "Private Balcony",
  "Room Service",
  "Smart Home",
  "Flat Screen TV",
  "Safe Locker",
];

const SafeQuillEditor = dynamic(
  async () => {
    const { default: RQ } = await import("react-quill-new");

    return function QuillWrapper({ value, onChange, modules }: any) {
      return (
        <RQ
          theme="snow"
          value={value}
          onChange={onChange}
          modules={modules}
          className="h-40 mb-10"
        />
      );
    };
  },
  {
    ssr: false,
    loading: () => (
      <div className="h-40 bg-gray-50 flex items-center justify-center text-gray-400">
        Loading Editor...
      </div>
    ),
  },
);

const quillModules = {
  toolbar: [
    [{ header: [1, 2, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["clean"],
  ],
};

export default function AddRoomModal({
  modalMode,
  formData,
  setFormData,
  isSaving,
  setIsModalOpen,
  isUploadingCover,
  isUploadingGallery,
  handleCoverUpload,
  handleGalleryUpload,
  removeGalleryImage,
  handleAmenityToggle,
  handleSaveRoom,
}: any) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSaving) {
          setIsModalOpen(false);
        }
      }}
    >
      <div className="bg-white rounded-3xl w-full max-w-5xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-5 sm:px-7 py-4 sm:py-5 border-b border-gray-100 flex items-start justify-between gap-4 shrink-0 bg-white">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565] mb-1">
              Room Management
            </p>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F2C23]">
              {modalMode === "add" ? "Add New Room" : "Edit Room"}
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Add the room information, capacity, images, amenities and
              policies.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(false)}
            disabled={isSaving}
            className="w-9 h-9 rounded-full bg-[#0F2C23] text-white flex items-center justify-center shrink-0 hover:bg-[#1a4034] transition-colors disabled:opacity-50"
            aria-label="Close room form"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto custom-scrollbar bg-[#fafafa]">
          <div className="space-y-5">
            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5">
              <div className="mb-4">
                <h3 className="text-sm font-bold text-[#0F2C23]">
                  Room Images
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Select one main image and optional gallery images. Images
                  upload only when you save the room.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-5">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-2">
                    Main Cover Image
                  </label>

                  <label className="w-full h-44 sm:h-52 border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50 flex flex-col items-center justify-center cursor-pointer hover:border-[#b89565] hover:bg-[#fcfaf7] transition-colors relative overflow-hidden group">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleCoverUpload}
                      disabled={isUploadingCover}
                    />

                    {isUploadingCover ? (
                      <div className="flex flex-col items-center gap-2 text-gray-400">
                        <Loader2 size={26} className="animate-spin" />
                        <span className="text-xs font-semibold">
                          Uploading image...
                        </span>
                      </div>
                    ) : formData.cover_image ? (
                      <>
                        <img
                          src={formData.cover_image}
                          alt="Room cover"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                          <span className="px-4 py-2 rounded-full bg-white text-xs font-bold text-[#0F2C23]">
                            Change Cover
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center text-center px-4">
                        <div className="w-11 h-11 rounded-full bg-white border border-gray-200 flex items-center justify-center mb-3 shadow-sm">
                          <UploadCloud size={21} className="text-[#0F2C23]" />
                        </div>
                        <p className="text-sm font-bold text-gray-700">
                          Upload cover image
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          PNG, JPG or WEBP
                        </p>
                      </div>
                    )}
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-2">
                    Gallery Images
                  </label>

                  <div className="min-h-44 sm:min-h-52 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 p-3">
                    <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-3">
                      <label className="aspect-square rounded-xl border border-dashed border-gray-300 bg-white flex flex-col items-center justify-center cursor-pointer hover:border-[#b89565] hover:bg-[#fcfaf7] transition-colors">
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleGalleryUpload}
                          disabled={isUploadingGallery}
                          multiple
                        />

                        {isUploadingGallery ? (
                          <Loader2
                            size={18}
                            className="animate-spin text-gray-400"
                          />
                        ) : (
                          <>
                            <Plus size={19} className="text-[#0F2C23]" />
                            <span className="text-[10px] font-bold text-gray-500 mt-1">
                              Add Images
                            </span>
                          </>
                        )}
                      </label>

                      {formData.gallery.map((image: string, index: number) => (
                        <div
                          key={`${image}-${index}`}
                          className="aspect-square rounded-xl relative overflow-hidden group border border-gray-100 bg-white"
                        >
                          <img
                            src={image}
                            alt={`Gallery image ${index + 1}`}
                            className="w-full h-full object-cover"
                          />

                          <button
                            type="button"
                            onClick={() => removeGalleryImage(index)}
                            className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity"
                            aria-label={`Remove gallery image ${index + 1}`}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      ))}
                    </div>

                    {formData.gallery.length === 0 && (
                      <p className="text-[11px] text-gray-400 mt-3">
                        Add multiple images to display the room gallery.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5">
              <div className="mb-4">
                <h3 className="text-sm font-bold text-[#0F2C23]">
                  Basic Information
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Enter the room identity, location and nightly rate.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5">
                    Room Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.room_name}
                    onChange={(event) => {
                      const value = event.target.value;
                      if (/^[a-zA-Z\s]*$/.test(value)) {
                        setFormData({ ...formData, room_name: value });
                      }
                    }}
                    placeholder="e.g. Royal Garden Suite"
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#b89565] focus:bg-white transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5">
                    Room Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.room_no}
                    onChange={(event) => {
                      const value = event.target.value;
                      setFormData({ ...formData, room_no: value });
                    }}
                    placeholder="e.g. 204"
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#b89565] focus:bg-white transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5">
                    Room Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.room_type}
                    required
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        room_type: event.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#b89565] focus:bg-white transition-colors"
                  >
                    <option value="">Select Type</option>
                    <option value="Deluxe Room">Deluxe Room</option>
                    <option value="Premium Room">Premium Room</option>
                    <option value="Suite">Suite</option>
                    <option value="Cottage">Cottage</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5">
                    Room Size (Sq.ft)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.sqft}
                    onChange={(event) => {
                      const value = event.target.value;
                      setFormData({ ...formData, sqft: value });
                    }}
                    placeholder="e.g. 450"
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#b89565] focus:bg-white transition-colors"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-gray-600">
                    Floor
                  </label>
                  <select
                    value={
                      formData.floor === null ||
                      formData.floor === undefined ||
                      formData.floor === ""
                        ? ""
                        : String(formData.floor)
                    }
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        floor:
                          event.target.value === ""
                            ? null
                            : Number(event.target.value),
                      })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-[#b89565] focus:bg-white"
                  >
                    <option value="">Select Floor</option>
                    <option value="0">Ground Floor</option>
                    <option value="1">1st Floor</option>
                    <option value="2">2nd Floor</option>
                    <option value="3">3rd Floor</option>
                  </select>
                </div>
                {modalMode === "add" ? (
                  ""
                ) : (
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1.5">
                      Room Status
                    </label>
                    <select
                      value={normalizeRoomStatus(formData.status)}
                      onChange={(event) =>
                        setFormData({
                          ...formData,
                          status: event.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#b89565] focus:bg-white transition-colors"
                    >
                      <option value="Active">Active</option>
                      <option value="Maintenance">Maintenance</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                    <p className="mt-1.5 text-xs leading-4 text-gray-500">
                      Only Active rooms are available for booking.
                    </p>
                  </div>
                )}

                {/* 7. Price / Night - सिर्फ नंबर्स (0-9) */}
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5">
                    Price / Night (₹) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.price}
                    onChange={(event) => {
                      const value = event.target.value;
                      setFormData({ ...formData, price: value });
                    }}
                    placeholder="e.g. 6500"
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-[#b89565] focus:bg-white transition-colors"
                  />
                </div>
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5">
              <div className="mb-4">
                <h3 className="text-sm font-bold text-[#0F2C23]">
                  Guest Capacity
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Set the maximum number of adults and kids allowed in this
                  room.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-gray-800">
                      Max Adults
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Maximum adult guests
                    </p>
                  </div>

                  <div className="flex items-center gap-3 rounded-full bg-white border border-gray-200 p-1.5 shadow-sm">
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((previous: typeof formData) => ({
                          ...previous,
                          max_adults: Math.max(
                            Number(previous.max_adults || 0) - 1,
                            0,
                          ),
                        }))
                      }
                      disabled={Number(formData.max_adults || 0) === 0}
                      className="w-9 h-9 rounded-full bg-gray-100 text-gray-700 flex items-center justify-center hover:bg-gray-200 transition-colors disabled:opacity-35 disabled:cursor-not-allowed"
                      aria-label="Decrease maximum adults"
                    >
                      <Minus size={16} strokeWidth={2.5} />
                    </button>

                    <span className="w-8 text-center text-base font-bold text-[#0F2C23]">
                      {Math.max(Number(formData.max_adults || 0), 0)}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setFormData((previous: typeof formData) => ({
                          ...previous,
                          max_adults:
                            Math.max(Number(previous.max_adults || 0), 0) + 1,
                        }))
                      }
                      className="w-9 h-9 rounded-full bg-[#0F2C23] text-white flex items-center justify-center hover:bg-[#1a4034] transition-colors"
                      aria-label="Increase maximum adults"
                    >
                      <Plus size={16} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-gray-800">Max Kids</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Maximum child guests
                    </p>
                  </div>

                  <div className="flex items-center gap-3 rounded-full bg-white border border-gray-200 p-1.5 shadow-sm">
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((previous: typeof formData) => ({
                          ...previous,
                          max_children: Math.max(
                            Number(previous.max_children || 0) - 1,
                            0,
                          ),
                        }))
                      }
                      disabled={Number(formData.max_children || 0) === 0}
                      className="w-9 h-9 rounded-full bg-gray-100 text-gray-700 flex items-center justify-center hover:bg-gray-200 transition-colors disabled:opacity-35 disabled:cursor-not-allowed"
                      aria-label="Decrease maximum kids"
                    >
                      <Minus size={16} strokeWidth={2.5} />
                    </button>

                    <span className="w-8 text-center text-base font-bold text-[#0F2C23]">
                      {Math.max(Number(formData.max_children || 0), 0)}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setFormData((previous: typeof formData) => ({
                          ...previous,
                          max_children:
                            Math.max(Number(previous.max_children || 0), 0) + 1,
                        }))
                      }
                      className="w-9 h-9 rounded-full bg-[#0F2C23] text-white flex items-center justify-center hover:bg-[#1a4034] transition-colors"
                      aria-label="Increase maximum kids"
                    >
                      <Plus size={16} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5">
              <div className="mb-4">
                <h3 className="text-sm font-bold text-[#0F2C23]">
                  Room Amenities
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Select all amenities available with this room.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {AVAILABLE_AMENITIES.map((amenity: string) => {
                  const checked = formData.amenities.includes(amenity);

                  return (
                    <label
                      key={amenity}
                      className={`flex items-center gap-3 rounded-xl border p-3 cursor-pointer transition-colors ${
                        checked
                          ? "border-[#b89565] bg-[#fcfaf7]"
                          : "border-gray-200 bg-gray-50 hover:border-gray-300"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleAmenityToggle(amenity)}
                        className="w-4 h-4 accent-[#0F2C23] rounded"
                      />
                      <span className="text-sm font-medium text-gray-650">
                        {amenity}
                      </span>
                    </label>
                  );
                })}
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5">
              <div className="mb-4">
                <h3 className="text-sm font-bold text-[#0F2C23]">
                  Room Overview
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Add a detailed description of the room and its highlights.
                </p>
              </div>

              <div className="bg-white min-h-52">
                <SafeQuillEditor
                  value={formData.description}
                  onChange={(value: string) =>
                    setFormData({ ...formData, description: value })
                  }
                  modules={quillModules}
                />
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5">
              <div className="mb-3">
                <h3 className="text-sm font-bold text-[#0F2C23]">
                  House Policies &amp; Rules
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Write every policy on a separate line.
                </p>
              </div>

              <textarea
                rows={5}
                value={formData.policies}
                onChange={(event) =>
                  setFormData({ ...formData, policies: event.target.value })
                }
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm resize-none outline-none focus:border-[#b89565] focus:bg-white transition-colors"
                placeholder={
                  "e.g. Standard check-in is 2:00 PM.\nNo smoking inside rooms."
                }
              />
            </section>
          </div>
        </div>

        <div className="px-5 sm:px-7 py-4 border-t border-gray-100 flex sm:justify-end gap-3 shrink-0 bg-white">
          <button
            type="button"
            onClick={() => setIsModalOpen(false)}
            disabled={isSaving}
            className="w-full sm:w-auto px-5 py-2.5 text-sm font-bold text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSaveRoom}
            disabled={isSaving}
            className="w-full sm:w-auto px-6 py-2.5 text-sm font-bold text-white bg-[#0F2C23] rounded-xl flex items-center justify-center gap-2 hover:bg-[#1a4034] transition-colors shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSaving && <Loader2 size={16} className="animate-spin" />}
            {modalMode === "add" ? "Save Room" : "Update Room"}
          </button>
        </div>
      </div>
    </div>
  );
}