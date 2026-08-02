"use client";

import {
  AlertTriangle,
  Bath,
  BedDouble,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  ImagePlus,
  Loader2,
  Maximize,
  Sparkles,
  Tv,
  X,
  XCircle,
} from "lucide-react";
import {
  useMemo,
  useState,
} from "react";
import toast from "react-hot-toast";

import type {
  HousekeepingRoom,
  InspectionSelections,
  InspectionStatus,
} from "./RoomInspectionTable";

type InspectionModalProps = {
  room: HousekeepingRoom;
  onClose: (
    shouldRefresh?: boolean,
  ) => void;
};

const checklistData = [
  {
    id: 1,
    title: "Bedroom",
    icon: BedDouble,
    items: [
      "Bed Sheet & Linen",
      "Blanket / Quilt",
      "Wardrobe / Closet",
      "Fan / AC",
    ],
  },
  {
    id: 2,
    title: "Bathroom",
    icon: Bath,
    items: [
      "Toilet (Cleanliness)",
      "Shower / Geyser",
      "Tiles & Floor",
      "Exhaust / Ventilation",
    ],
  },
  {
    id: 3,
    title: "Room Amenities",
    icon: Tv,
    items: [
      "Telephone",
      "Chair / Sofa",
      "Table / Desk",
    ],
  },
  {
    id: 4,
    title: "Other Areas",
    icon: Maximize,
    items: [
      "Doors & Locks",
      "Windows / Curtains",
      "Walls & Paint",
    ],
  },
];

const allChecklistItems =
  checklistData.flatMap(
    (category) => category.items,
  );

export default function InspectionModal({
  room,
  onClose,
}: InspectionModalProps) {
  const isViewOnly =
    room.cleaningStatus ===
      "Cleaned" &&
    Boolean(room.report);

  const [
    selections,
    setSelections,
  ] = useState<
    InspectionSelections
  >(
    room.report?.issuesData || {},
  );
  const [remarks, setRemarks] =
    useState(
      room.report?.remarks || "",
    );
  const [images, setImages] =
    useState<File[]>([]);
  const [
    isSubmitting,
    setIsSubmitting,
  ] = useState(false);

  const counts = useMemo(() => {
    const values =
      Object.values(selections);

    return {
      good: values.filter(
        (value) => value === "Good",
      ).length,
      issue: values.filter(
        (value) => value === "Issue",
      ).length,
      damaged: values.filter(
        (value) =>
          value === "Damaged",
      ).length,
    };
  }, [selections]);

  const totalInspected =
    counts.good +
    counts.issue +
    counts.damaged;

  const calculatedCondition =
    useMemo(() => {
      if (totalInspected === 0) {
        return "Pending";
      }

      if (counts.damaged > 0) {
        return "Needs Attention";
      }

      if (counts.issue > 0) {
        return "Fair";
      }

      if (
        counts.good ===
        allChecklistItems.length
      ) {
        return "Excellent";
      }

      return "In Progress";
    }, [counts, totalInspected]);

  const overallCondition =
    isViewOnly
      ? room.report
          ?.overallCondition ||
        calculatedCondition
      : calculatedCondition;

  const handleClose = () => {
    if (isSubmitting) return;

    onClose(false);
  };

  const handleSelect = (
    item: string,
    status: InspectionStatus,
  ) => {
    if (isViewOnly) return;

    setSelections((previous) => ({
      ...previous,
      [item]:
        previous[item] === status
          ? null
          : status,
    }));
  };

  const handleFiles = (
    files: FileList | null,
  ) => {
    if (!files || isViewOnly) {
      return;
    }

    const nextFiles =
      Array.from(files);

    if (
      nextFiles.some(
        (file) =>
          file.size >
          5 * 1024 * 1024,
      )
    ) {
      toast.error(
        "Each image must be 5MB or smaller.",
      );
      return;
    }

    setImages((previous) => [
      ...previous,
      ...nextFiles,
    ]);
  };

  const handleSubmit =
    async () => {
      if (isViewOnly) return;

      if (totalInspected === 0) {
        toast.error(
          "Please inspect at least one item.",
        );
        return;
      }

      setIsSubmitting(true);

      try {
        const formData =
          new FormData();

        formData.append(
          "dbId",
          String(room.roomId),
        );
        formData.append(
          "roomNo",
          room.roomNo,
        );
        formData.append(
          "bookingId",
          String(room.bookingId),
        );
        formData.append(
          "condition",
          overallCondition,
        );
        formData.append(
          "selections",
          JSON.stringify(
            selections,
          ),
        );
        formData.append(
          "remarks",
          remarks,
        );

        images.forEach((image) => {
          formData.append(
            "images",
            image,
          );
        });

        const response = await fetch(
          "/api/housekeeping/inspection",
          {
            method: "POST",
            body: formData,
          },
        );

        const result =
          (await response.json()) as {
            success: boolean;
            error?: string;
          };

        if (
          !response.ok ||
          !result.success
        ) {
          throw new Error(
            result.error ||
              "Failed to submit inspection.",
          );
        }

        toast.success(
          "Inspection submitted successfully.",
        );

        onClose(true);
      } catch (error: any) {
        console.error(
          "Inspection submit error:",
          error,
        );

        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to submit inspection.",
        );
      } finally {
        setIsSubmitting(false);
      }
    };

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          handleClose();
        }
      }}
    >
      <div className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-100 bg-white px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Housekeeping Operations
            </p>

            <h2 className="mt-0.5 truncate font-serif text-lg font-bold text-[#0F2C23] sm:text-xl">
              {isViewOnly
                ? "View Inspection Report"
                : "Inspect & Clean Room"}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white hover:bg-[#1a4034] disabled:opacity-50"
            aria-label="Close inspection modal"
          >
            <X
              size={18}
              strokeWidth={2.5}
            />
          </button>
        </div>

        <div className="custom-scrollbar overflow-y-auto bg-[#f8faf9]">
          <div className="space-y-5 p-4 sm:p-6 lg:p-7">
            <section className="relative overflow-hidden rounded-2xl bg-[#0F2C23] p-5 shadow-sm sm:p-7">
              <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[35px] border-white/5" />
              <div className="pointer-events-none absolute -bottom-24 right-20 h-48 w-48 rounded-full bg-[#b89565]/10" />

              <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-white/15 bg-white/10 shadow-lg sm:h-20 sm:w-20">
                  <BedDouble
                    size={30}
                    className="text-[#d6bd93]"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#d6bd93]">
                    Room {room.roomNo}
                  </p>

                  <h3 className="truncate font-serif text-2xl font-bold text-white sm:text-3xl">
                    {room.roomType}
                  </h3>

                  <p className="mt-1.5 text-sm text-white/60">
                    Check-in{" "}
                    {room.checkIn} ·
                    Check-out{" "}
                    {room.checkOut}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col sm:items-end">
                  <span className="rounded-full border border-orange-300/20 bg-orange-400/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-200">
                    {room.roomStatus}
                  </span>

                  <span
                    className={`rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider ${
                      isViewOnly
                        ? "border-green-300/20 bg-green-400/10 text-green-200"
                        : "border-white/15 bg-white/10 text-white/70"
                    }`}
                  >
                    {isViewOnly
                      ? "Cleaned"
                      : "Cleaning Pending"}
                  </span>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f8f3eb] text-[#b89565]">
                  <ClipboardCheck
                    size={19}
                  />
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#0F2C23]">
                    Inspection Checklist
                  </h3>

                  <p className="mt-0.5 text-xs text-gray-400">
                    {isViewOnly
                      ? "Submitted checklist is view-only."
                      : "Mark the condition of each inspected item."}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {checklistData.map(
                  (category) => (
                    <div
                      key={category.id}
                      className="rounded-xl border border-gray-100 bg-[#fbfcfc] p-4"
                    >
                      <div className="mb-4 flex items-center gap-2 border-b border-gray-100 pb-3">
                        <category.icon
                          size={17}
                          className="text-[#b89565]"
                        />

                        <h4 className="text-sm font-bold text-[#0F2C23]">
                          {category.title}
                        </h4>
                      </div>

                      <div className="space-y-3">
                        {category.items.map(
                          (item) => {
                            const status =
                              selections[
                                item
                              ];

                            return (
                              <div
                                key={item}
                                className="flex flex-col gap-3 rounded-lg bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
                              >
                                <span className="text-sm font-medium text-gray-700">
                                  {item}
                                </span>

                                <div className="flex shrink-0 items-center gap-1.5">
                                  {([
                                    {
                                      value: "Good",
                                      icon: CheckCircle2,
                                      selected:
                                        "border-green-600 bg-green-600 text-white",
                                      idle:
                                        "border-green-200 bg-white text-green-600 hover:bg-green-50",
                                    },
                                    {
                                      value: "Issue",
                                      icon: AlertTriangle,
                                      selected:
                                        "border-orange-500 bg-orange-500 text-white",
                                      idle:
                                        "border-orange-200 bg-white text-orange-500 hover:bg-orange-50",
                                    },
                                    {
                                      value: "Damaged",
                                      icon: XCircle,
                                      selected:
                                        "border-red-600 bg-red-600 text-white",
                                      idle:
                                        "border-red-200 bg-white text-red-600 hover:bg-red-50",
                                    },
                                  ] satisfies Array<{
                                    value: InspectionStatus;
                                    icon: typeof CheckCircle2;
                                    selected: string;
                                    idle: string;
                                  }>).map((option) => (
                                    <button
                                      key={option.value}
                                      type="button"
                                      onClick={() =>
                                        handleSelect(
                                          item,
                                          option.value,
                                        )
                                      }
                                      disabled={isViewOnly}
                                      className={`flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-[11px] font-bold transition-all disabled:cursor-default ${
                                        status === option.value
                                          ? option.selected
                                          : option.idle
                                      }`}
                                    >
                                      <option.icon size={13} />
                                      {option.value}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            );
                          },
                        )}
                      </div>
                    </div>
                  ),
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F0ED] text-[#0F2C23]">
                  <FileText size={19} />
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#0F2C23]">
                    Notes & Images
                  </h3>

                  <p className="mt-0.5 text-xs text-gray-400">
                    Add cleaning remarks
                    and supporting photos.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Remarks / Notes
                  </label>

                  <textarea
                    value={remarks}
                    onChange={(event) =>
                      setRemarks(
                        event.target.value,
                      )
                    }
                    readOnly={isViewOnly}
                    rows={6}
                    placeholder="Add any damage, missing item, or cleaning note..."
                    className="w-full resize-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition-colors focus:border-[#b89565] focus:ring-2 focus:ring-[#b89565]/15 read-only:bg-gray-50"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Inspection Images
                  </label>

                  {!isViewOnly && (
                    <label className="flex min-h-[145px] w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 p-5 text-center transition-colors hover:border-[#b89565] hover:bg-[#f8f3eb]/40">
                      <ImagePlus
                        size={25}
                        className="mb-2 text-[#b89565]"
                      />

                      <p className="text-sm font-bold text-gray-700">
                        Upload room images
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        JPG or PNG, maximum
                        5MB each
                      </p>

                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        className="hidden"
                        onChange={(event) =>
                          handleFiles(
                            event.target
                              .files,
                          )
                        }
                      />
                    </label>
                  )}

                  {(room.report
                    ?.imagePaths.length ||
                    images.length > 0) && (
                    <div className="mt-4 grid grid-cols-3 gap-3">
                      {room.report?.imagePaths.map(
                        (image) => (
                          <a
                            key={image}
                            href={image}
                            target="_blank"
                            rel="noreferrer"
                            className="aspect-square overflow-hidden rounded-lg border border-gray-200 bg-gray-100"
                          >
                            <img
                              src={image}
                              alt="Inspection attachment"
                              className="h-full w-full object-cover"
                            />
                          </a>
                        ),
                      )}

                      {images.map(
                        (
                          image,
                          index,
                        ) => (
                          <div
                            key={`${image.name}-${index}`}
                            className="relative aspect-square overflow-hidden rounded-lg border border-gray-200 bg-gray-100"
                          >
                            <img
                              src={URL.createObjectURL(
                                image,
                              )}
                              alt="Selected inspection image"
                              className="h-full w-full object-cover"
                            />

                            <button
                              type="button"
                              onClick={() =>
                                setImages(
                                  (
                                    previous,
                                  ) =>
                                    previous.filter(
                                      (
                                        _,
                                        imageIndex,
                                      ) =>
                                        imageIndex !==
                                        index,
                                    ),
                                )
                              }
                              className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white text-red-500 shadow"
                              aria-label="Remove selected image"
                            >
                              <X
                                size={13}
                              />
                            </button>
                          </div>
                        ),
                      )}
                    </div>
                  )}

                  {isViewOnly &&
                    !room.report
                      ?.imagePaths.length && (
                      <div className="flex min-h-[145px] items-center justify-center rounded-xl border border-gray-100 bg-gray-50 text-sm font-medium text-gray-400">
                        No images attached.
                      </div>
                    )}
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f8f3eb] text-[#b89565]">
                  <Sparkles size={19} />
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#0F2C23]">
                    Inspection Summary
                  </h3>

                  <p className="mt-0.5 text-xs text-gray-400">
                    Review the current
                    inspection result.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  {
                    label: "Good",
                    value: counts.good,
                    className:
                      "border-green-100 bg-green-50 text-green-700",
                  },
                  {
                    label: "Issues",
                    value: counts.issue,
                    className:
                      "border-orange-100 bg-orange-50 text-orange-700",
                  },
                  {
                    label: "Damaged",
                    value:
                      counts.damaged,
                    className:
                      "border-red-100 bg-red-50 text-red-700",
                  },
                  {
                    label:
                      "Overall Condition",
                    value:
                      overallCondition,
                    className:
                      "border-gray-200 bg-gray-50 text-[#0F2C23]",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`rounded-xl border p-4 text-center ${item.className}`}
                  >
                    <p className="text-[10px] font-bold uppercase tracking-wider opacity-70">
                      {item.label}
                    </p>

                    <p className="mt-2 text-lg font-black">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        <div className="sticky bottom-0 flex shrink-0 flex-col-reverse gap-3 border-t border-gray-100 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-7">
          <button
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
            className="w-full rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50 sm:w-auto"
          >
            {isViewOnly
              ? "Close Report"
              : "Cancel"}
          </button>

          {!isViewOnly && (
            <button
              type="button"
              onClick={() =>
                void handleSubmit()
              }
              disabled={isSubmitting}
              className="flex w-full min-w-[175px] items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-[#1a4034] disabled:opacity-60 sm:w-auto"
            >
              {isSubmitting ? (
                <>
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                  Submitting...
                </>
              ) : (
                <>
                  <ClipboardCheck
                    size={17}
                  />
                  Submit Inspection
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}