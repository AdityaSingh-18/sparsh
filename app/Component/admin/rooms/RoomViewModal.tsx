"use client";

import { X } from "lucide-react";

type RoomDetails = {
  id?: number | string;
  room_name?: string;
  room_no?: string | number;
  room_type?: string;
  floor?: string;
  status?: string;
  cover_image?: string;
  price?: number | string;
  max_adults?: number | string;
  max_children?: number | string;
  sqft?: number | string;
  description?: string;
  amenities?: string[];
  policies?: string;
  gallery?: string[];
};

type RoomViewModalProps = {
  selectedRoom: RoomDetails;
  closeViewModal: () => void;
  getStatusBadge: (status?: string) => string;
};

const formatFloor = (value: unknown) => {
  if (
    value === null ||
    value === undefined ||
    String(value).trim() === ""
  ) {
    return "—";
  }

  const floor = String(value).trim().toLowerCase();

  if (floor === "0") {
    return "Ground Floor";
  }

  if (floor === "1") {
    return "1st Floor";
  }

  if (floor === "2") {
    return "2nd Floor";
  }

  if (floor === "3") {
    return "3rd Floor";
  }

  return String(value);
};

export default function RoomViewModal({
  selectedRoom,
  closeViewModal,
  getStatusBadge,
}: RoomViewModalProps) {
  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 backdrop-blur-sm p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeViewModal();
      }}
    >
      <div className="bg-white rounded-2xl sm:rounded-3xl w-full max-w-5xl min-w-0 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-5 sm:px-7 py-4 border-b border-gray-100 flex items-center justify-between gap-4 shrink-0 bg-white">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Room Details
            </p>
            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#0F2C23] truncate mt-0.5">
              {selectedRoom.room_name || "Unnamed Room"}
            </h2>
          </div>

          <button
            type="button"
            onClick={closeViewModal}
            className="w-9 h-9 rounded-full bg-[#0F2C23] text-white flex items-center justify-center shrink-0 hover:bg-[#1a4034] transition-colors disabled:opacity-50"
            aria-label="Close room details"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>

        <div className="min-w-0 overflow-y-auto overflow-x-hidden custom-scrollbar bg-[#f8faf9]">
          <div className="min-w-0 overflow-x-hidden p-4 sm:p-6 lg:p-7 space-y-6">
            <div className="relative h-56 sm:h-72 lg:h-80 rounded-2xl overflow-hidden bg-gray-100 shadow-sm">
              <img
                src={
                  selectedRoom.cover_image ||
                  "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1400&q=85"
                }
                alt={selectedRoom.room_name || "Room"}
                className="w-full h-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/70 mb-1.5">
                    {selectedRoom.room_type || "Room"}
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white truncate">
                    {selectedRoom.room_name || "Unnamed Room"}
                  </h3>
                  <p className="text-sm text-white/80 mt-1.5">
                    Room {selectedRoom.room_no || "—"}
                    <span className="mx-2 text-white/40">•</span>
                    {formatFloor(selectedRoom.floor) === "—" ? "Floor Not Specified" : formatFloor(selectedRoom.floor)}
                  </p>
                </div>

                <span
                  className={`self-start sm:self-auto inline-flex px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wide shadow-sm ${getStatusBadge(
                    selectedRoom.status,
                  )}`}
                >
                  {selectedRoom.status || "Active"}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {[
                {
                  label: "Price / Night",
                  value: `₹ ${Number(selectedRoom.price || 0).toLocaleString("en-IN")}`,
                },
                {
                  label: "Adults",
                  value: Math.max(Number(selectedRoom.max_adults || 0), 0),
                },
                {
                  label: "Kids",
                  value: Math.max(Number(selectedRoom.max_children || 0), 0),
                },
                {
                  label: "Room Size",
                  value: selectedRoom.sqft ? `${selectedRoom.sqft} sq.ft` : "—",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-gray-100 bg-white p-4 sm:p-5 shadow-sm"
                >
                  <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-400">
                    {item.label}
                  </p>
                  <p className="text-base sm:text-xl font-bold text-[#0F2C23] mt-1.5 break-words">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid min-w-0 grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.85fr)] gap-5">
              <div className="min-w-0 space-y-5">
                <section className="min-w-0 overflow-hidden rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm">
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <h3 className="text-base font-bold text-[#0F2C23]">
                      Room Overview
                    </h3>
                    <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                      Description
                    </span>
                  </div>

                  {selectedRoom.description ? (
                    <div
                      className="
                        max-h-64 min-w-0 overflow-y-auto overflow-x-hidden
                        break-words pr-2 text-sm leading-7 text-gray-600
                        [overflow-wrap:anywhere]
                        [&_p]:mb-3
                        [&_p:last-child]:mb-0
                        [&_ul]:list-disc
                        [&_ul]:pl-5
                        [&_ol]:list-decimal
                        [&_ol]:pl-5
                      "
                      dangerouslySetInnerHTML={{
                        __html: selectedRoom.description,
                      }}
                    />
                  ) : (
                    <p className="text-sm text-gray-400">No overview added.</p>
                  )}
                </section>

                <section className="min-w-0 overflow-hidden rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm">
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <h3 className="text-base font-bold text-[#0F2C23]">
                      Amenities
                    </h3>
                    <span className="text-xs font-semibold text-gray-400">
                      {Array.isArray(selectedRoom.amenities)
                        ? selectedRoom.amenities.length
                        : 0}{" "}
                      listed
                    </span>
                  </div>

                  {Array.isArray(selectedRoom.amenities) &&
                  selectedRoom.amenities.length > 0 ? (
                    <div className="custom-scrollbar grid max-h-72 min-w-0 grid-cols-1 gap-2.5 overflow-y-auto overflow-x-hidden pr-2 sm:grid-cols-2">
                      {selectedRoom.amenities.map((amenity) => (
                        <div
                          key={amenity}
                          className="flex min-w-0 items-start gap-3 overflow-hidden rounded-xl border border-gray-100 bg-[#f8faf9] px-3.5 py-3"
                        >
                          <span className="w-2 h-2 rounded-full bg-[#b89565] shrink-0" />
                          <span className="min-w-0 flex-1 break-words text-sm font-medium text-[#475569] [overflow-wrap:anywhere]">
                            {amenity}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400">No amenities added.</p>
                  )}
                </section>
              </div>

              <div className="min-w-0 space-y-5">
                <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm">
                  <h3 className="text-base font-bold text-[#0F2C23] mb-4">
                    Room Information
                  </h3>

                  <div className="divide-y divide-gray-100">
                    {[
                      ["Room Number", selectedRoom.room_no || "—"],
                      ["Room Type", selectedRoom.room_type || "—"],
                      ["Floor", formatFloor(selectedRoom.floor)],
                      ["Status", selectedRoom.status || "Active"],
                      [
                        "Capacity",
                        `${Math.max(
                          Number(selectedRoom.max_adults || 0),
                          0,
                        )} Adults${
                          Math.max(Number(selectedRoom.max_children || 0), 0) >
                          0
                            ? `, ${Math.max(
                                Number(selectedRoom.max_children || 0),
                                0,
                              )} Kids`
                            : ""
                        }`,
                      ],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="flex items-start justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                      >
                        <span className="text-sm text-gray-500">{label}</span>
                        <span className="text-sm font-semibold text-gray-800 text-right max-w-[58%] break-words">
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm">
                  <h3 className="text-base font-bold text-[#0F2C23] mb-4">
                    House Policies &amp; Rules
                  </h3>

                  {selectedRoom.policies ? (
                    <div className="space-y-3">
                      {String(selectedRoom.policies)
                        .split(/\r?\n/)
                        .filter((policy) => policy.trim())
                        .map((policy, index) => (
                          <div
                            key={`${policy}-${index}`}
                            className="flex items-start gap-3 text-sm leading-6 text-gray-600"
                          >
                            <span className="w-6 h-6 rounded-full bg-[#f8f3eb] text-[#b89565] flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5">
                              {index + 1}
                            </span>
                            <span>{policy}</span>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400">No policies added.</p>
                  )}
                </section>
              </div>
            </div>

            {Array.isArray(selectedRoom.gallery) &&
              selectedRoom.gallery.length > 0 && (
                <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6 shadow-sm">
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <h3 className="text-base font-bold text-[#0F2C23]">
                      Room Gallery
                    </h3>
                    <span className="text-xs font-semibold text-gray-400">
                      {selectedRoom.gallery.length} images
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                    {selectedRoom.gallery.map((image, index) => (
                      <div
                        key={`${image}-${index}`}
                        className="overflow-hidden rounded-xl bg-gray-100 border border-gray-100 aspect-[4/3]"
                      >
                        <img
                          src={image}
                          alt={`${
                            selectedRoom.room_name || "Room"
                          } gallery ${index + 1}`}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    ))}
                  </div>
                </section>
              )}
          </div>
        </div>
      </div>
    </div>
  );
}