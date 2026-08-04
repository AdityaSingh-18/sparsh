"use client";

import {
  AlertTriangle,
  Bath,
  BedDouble,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  ImageIcon,
  Loader2,
  Maximize,
  Pencil,
  Save,
  Tv,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";

type InspectionStatus = "Good" | "Issue" | "Damaged";
type InspectionSelections = Record<string, InspectionStatus>;

type InspectionReportProps = {
  room: any;
  canEdit: boolean;
  onSaved: () => void;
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
    items: ["Telephone", "Chair / Sofa", "Table / Desk"],
  },
  {
    id: 4,
    title: "Other Areas",
    icon: Maximize,
    items: ["Doors & Locks", "Windows / Curtains", "Walls & Paint"],
  },
] as const;

const allChecklistItems = checklistData.flatMap((category) => category.items);

const isInspectionStatus = (value: unknown): value is InspectionStatus =>
  value === "Good" || value === "Issue" || value === "Damaged";

const parseChecklist = (value: unknown): InspectionSelections => {
  let parsed: unknown = value;

  if (typeof value === "string") {
    try {
      parsed = JSON.parse(value);
    } catch {
      return {};
    }
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return {};
  }

  return Object.entries(parsed).reduce<InspectionSelections>(
    (result, [item, status]) => {
      if (isInspectionStatus(status)) {
        result[item] = status;
      }

      return result;
    },
    {},
  );
};

const parseImages = (value: unknown): string[] => {
  let parsed: unknown = value;

  if (typeof value === "string") {
    try {
      parsed = JSON.parse(value);
    } catch {
      return [];
    }
  }

  if (!Array.isArray(parsed)) {
    return [];
  }

  return parsed.filter((item): item is string => typeof item === "string");
};

const calculateCondition = (selections: InspectionSelections) => {
  const values = Object.values(selections);
  const good = values.filter((value) => value === "Good").length;
  const issue = values.filter((value) => value === "Issue").length;
  const damaged = values.filter((value) => value === "Damaged").length;
  const total = good + issue + damaged;

  if (total === 0) return "Pending";
  if (damaged > 0) return "Needs Attention";
  if (issue > 0) return "Fair";
  if (good === allChecklistItems.length) return "Excellent";

  return "In Progress";
};

export default function InspectionReport({
  room,
  canEdit,
  onSaved,
}: InspectionReportProps) {
  const initialSelections = useMemo(
    () => parseChecklist(room?.issuesData),
    [room?.issuesData],
  );

  const initialImages = useMemo(
    () => parseImages(room?.imagePaths),
    [room?.imagePaths],
  );

  const [selections, setSelections] =
    useState<InspectionSelections>(initialSelections);
  const [remarks, setRemarks] = useState(
    room?.remarks && room.remarks !== "Worker ne koi note nahi dala."
      ? room.remarks
      : "",
  );
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const counts = useMemo(() => {
    const values = Object.values(selections);

    return {
      good: values.filter((value) => value === "Good").length,
      issue: values.filter((value) => value === "Issue").length,
      damaged: values.filter((value) => value === "Damaged").length,
      total: values.length,
    };
  }, [selections]);

  const overallCondition = useMemo(
    () => calculateCondition(selections),
    [selections],
  );

  const conditionStyle =
    {
      Excellent: "border-green-200 bg-green-50 text-green-700",
      Fair: "border-orange-200 bg-orange-50 text-orange-700",
      "Needs Attention": "border-red-200 bg-red-50 text-red-700",
      "In Progress": "border-[#b89565]/30 bg-[#f8f3eb] text-[#9a7444]",
      Pending: "border-gray-200 bg-gray-50 text-gray-500",
    }[overallCondition] ||
    "border-gray-200 bg-gray-50 text-gray-500";

  const handleStatusChange = (item: string, status: InspectionStatus) => {
    if (!isEditing || !canEdit) return;

    setSelections((previous) => ({
      ...previous,
      [item]: status,
    }));
  };

  const cancelEditing = () => {
    setSelections(initialSelections);
    setRemarks(
      room?.remarks && room.remarks !== "No note added by the worker"
        ? room.remarks
        : "",
    );
    setIsEditing(false);
  };

  const saveReport = async () => {
    if (!canEdit) {
      toast.error("You do not have permission to edit inspection reports.",);
      return;
    }

    if (!room?.inspectionId) {
      toast.error("Inspection ID is missing.");
      return;
    }

    if (counts.total === 0) {
      toast.error("Please select at least one checklist status.");
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch("/api/inspections", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inspectionId: room.inspectionId,
          issuesData: selections,
          remarks,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to update inspection report.");
      }

      toast.success("Inspection report updated successfully.");
      setIsEditing(false);
      onSaved();
    } catch (error: any) {
      console.error("Inspection update error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update inspection report.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-5 p-4 sm:p-6 lg:p-7">
      <section className="relative overflow-hidden rounded-2xl bg-[#0F2C23] p-5 shadow-sm sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full border-[35px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-24 right-20 h-48 w-48 rounded-full bg-[#b89565]/10" />

        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-white/15 bg-white/10 shadow-lg sm:h-20 sm:w-20">
            <BedDouble size={30} className="text-[#d6bd93]" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#d6bd93]">
              {room?.guestId || "Inspection Record"}
            </p>

            <h3 className="truncate font-serif text-2xl font-bold text-white sm:text-3xl">
              Room {room?.roomNo || "-"} · {room?.type || "Room"}
            </h3>

            <p className="mt-1.5 text-sm text-white/60">
              Check-in {room?.checkin || "-"} · Check-out {room?.checkout || "-"}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col sm:items-end">
            <span className="rounded-full border border-orange-300/20 bg-orange-400/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-200">
              {room?.bookingStatus === "Checked Out" ? "Checked Out" : "Booked"}
            </span>

            <span className="rounded-full border border-green-300/20 bg-green-400/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-green-200">
              Cleaning Completed
            </span>
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <h3 className="font-bold text-[#0F2C23]">Submitted Inspection Report</h3>
          <p className="mt-1 text-xs text-gray-400">
            Inspected on {room?.inspectDate || "-"}
          </p>
        </div>

        <div className="flex gap-2">
          {canEdit && (
            <>
              {isEditing ? (
                <>
                  <button
                    type="button"
                    onClick={cancelEditing}
                    disabled={isSaving}
                    className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-bold text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={() => void saveReport()}
                    disabled={isSaving}
                    className="flex items-center gap-2 rounded-lg bg-[#0F2C23] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSaving ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Save size={15} />
                    )}
                    Save Report
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 rounded-lg bg-[#0F2C23] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#1a4034]"
                >
                  <Pencil size={15} />
                  Edit Report
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f8f3eb] text-[#b89565]">
            <ClipboardCheck size={19} />
          </div>

          <div>
            <h3 className="text-base font-bold text-[#0F2C23]">
              Inspection Checklist
            </h3>
            <p className="mt-0.5 text-xs text-gray-400">
              {isEditing
                ? "Update the condition of each inspected item."
                : "Checklist submitted by the worker."}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {checklistData.map((category) => (
            <div
              key={category.id}
              className="rounded-xl border border-gray-100 bg-[#fbfcfc] p-4"
            >
              <div className="mb-4 flex items-center gap-2 border-b border-gray-100 pb-3">
                <category.icon size={17} className="text-[#b89565]" />

                <h4 className="text-sm font-bold text-[#0F2C23]">
                  {category.title}
                </h4>
              </div>

              <div className="space-y-3">
                {category.items.map((item) => {
                  const status = selections[item];

                  return (
                    <div
                      key={item}
                      className="flex flex-col gap-3 rounded-lg bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <span className="text-sm font-medium text-gray-700">
                        {item}
                      </span>

                      <div className="flex shrink-0 items-center gap-1.5">
                        {[
                          {
                            value: "Good" as const,
                            icon: CheckCircle2,
                            selected:
                              "border-green-600 bg-green-600 text-white",
                            idle:
                              "border-green-200 bg-white text-green-600 hover:bg-green-50",
                          },
                          {
                            value: "Issue" as const,
                            icon: AlertTriangle,
                            selected:
                              "border-orange-500 bg-orange-500 text-white",
                            idle:
                              "border-orange-200 bg-white text-orange-500 hover:bg-orange-50",
                          },
                          {
                            value: "Damaged" as const,
                            icon: XCircle,
                            selected:
                              "border-red-600 bg-red-600 text-white",
                            idle:
                              "border-red-200 bg-white text-red-600 hover:bg-red-50",
                          },
                        ].map((option) => (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() =>
                              handleStatusChange(item, option.value)
                            }
                            disabled={!canEdit || !isEditing}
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
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f8f3eb] text-[#b89565]">
              <FileText size={19} />
            </div>

            <div>
              <h3 className="text-base font-bold text-[#0F2C23]">
                Notes & Images
              </h3>
              <p className="mt-0.5 text-xs text-gray-400">
                Worker remarks and inspection attachments.
              </p>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-bold text-gray-700">
              Remarks / Notes
            </label>

            <textarea
              value={remarks}
              onChange={(event) => setRemarks(event.target.value)}
              readOnly={!canEdit || !isEditing}
              placeholder="No remarks were submitted."
              className="h-28 w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 outline-none transition-colors focus:border-[#b89565] read-only:cursor-default read-only:bg-gray-50"
            />
          </div>

          <div className="mt-5">
            <div className="mb-3 flex items-center gap-2">
              <ImageIcon size={17} className="text-[#b89565]" />
              <h4 className="text-sm font-bold text-gray-700">
                Attached Images ({initialImages.length})
              </h4>
            </div>

            {initialImages.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {initialImages.map((image, index) => (
                  <a
                    key={`${image}-${index}`}
                    href={image}
                    target="_blank"
                    rel="noreferrer"
                    className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-gray-200 bg-gray-100"
                  >
                    <img
                      src={image}
                      alt={`Inspection attachment ${index + 1}`}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
                      <Maximize size={22} className="text-white" />
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-8 text-center text-sm font-medium text-gray-400">
                No images were attached to this report.
              </div>
            )}
          </div>
        </section>

        <section className="h-fit rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="mb-4 text-[15px] font-bold text-[#0F2C23]">
            Inspection Summary
          </h3>

          <div className="mb-6 grid grid-cols-2 gap-3">
            <SummaryCard
              icon={<CheckCircle2 size={22} />}
              label="Good"
              count={counts.good}
              className="border-green-100 bg-green-50/60 text-green-700"
            />

            <SummaryCard
              icon={<AlertTriangle size={22} />}
              label="Issues"
              count={counts.issue}
              className="border-orange-100 bg-orange-50/60 text-orange-600"
            />

            <SummaryCard
              icon={<XCircle size={22} />}
              label="Damaged"
              count={counts.damaged}
              className="border-red-100 bg-red-50/60 text-red-600"
            />

            <SummaryCard
              icon={<ClipboardCheck size={22} />}
              label="Inspected"
              count={counts.total}
              suffix={` / ${allChecklistItems.length}`}
              className="border-gray-200 bg-gray-50 text-gray-700"
            />
          </div>

          <h4 className="mb-2 text-sm font-bold text-gray-800">
            Overall Room Condition
          </h4>

          <div
            className={`flex min-h-20 items-center justify-center rounded-xl border p-4 text-center ${conditionStyle}`}
          >
            <span className="text-lg font-black">{overallCondition}</span>
          </div>

          <p className="mt-3 text-xs leading-5 text-gray-400">
            The overall condition is calculated automatically from the edited
            checklist.
          </p>
        </section>
      </div>
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  count,
  suffix = "",
  className,
}: {
  icon: React.ReactNode;
  label: string;
  count: number;
  suffix?: string;
  className: string;
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl border p-4 text-center ${className}`}
    >
      <div className="mb-2">{icon}</div>
      <span className="mb-1 text-xs font-bold text-gray-500">{label}</span>
      <span className="text-2xl font-black">
        {count}
        <span className="text-sm font-medium opacity-50">{suffix}</span>
      </span>
    </div>
  );
}