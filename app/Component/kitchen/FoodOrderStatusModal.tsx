"use client";

import {
  CheckCircle2,
  ChefHat,
  Clock3,
  Loader2,
  Truck,
  X,
  XCircle,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useState,
} from "react";
import toast from "react-hot-toast";

type FoodOrderStatus =
  | "requested"
  | "approved"
  | "rejected"
  | "processing"
  | "delivering"
  | "delivered";

type NextFoodStatus =
  | "approved"
  | "rejected"
  | "processing"
  | "delivering";

type FoodStatusOrder = {
  id: number;
  orderNumber: string;
  guestName: string;
  status: FoodOrderStatus;
};

type FoodOrderStatusModalProps = {
  order: FoodStatusOrder | null;
  onClose: () => void;
  onUpdated: () => void;
};

const statusLabels: Record<
  FoodOrderStatus,
  string
> = {
  requested: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  processing: "Processing",
  delivering: "Out for Serving",
  delivered: "Delivered",
};

const nextStatusLabels: Record<
  NextFoodStatus,
  string
> = {
  approved: "Approve Order",
  rejected: "Reject Order",
  processing: "Start Preparing",
  delivering: "Out for Serving",
};

const nextStatusDescriptions: Record<
  NextFoodStatus,
  string
> = {
  approved:
    "Accept the request and add it to the Food preparation queue.",

  rejected:
    "Reject the order and provide a reason for the manager.",

  processing:
    "Confirm that preparation of this order has started.",

  delivering:
    "Confirm that the order has left the kitchen for serving.",
};

const nextStatusClasses: Record<
  NextFoodStatus,
  string
> = {
  approved:
    "border-blue-200 bg-blue-50 text-blue-700",

  rejected:
    "border-red-200 bg-red-50 text-red-700",

  processing:
    "border-violet-200 bg-violet-50 text-violet-700",

  delivering:
    "border-cyan-200 bg-cyan-50 text-cyan-700",
};

const transitionMap: Record<
  FoodOrderStatus,
  NextFoodStatus[]
> = {
  requested: [
    "approved",
    "rejected",
  ],

  approved: ["processing"],

  processing: ["delivering"],

  delivering: [],

  delivered: [],

  rejected: [],
};

const getOptionIcon = (
  status: NextFoodStatus,
) => {
  if (status === "approved") {
    return (
      <CheckCircle2 size={19} />
    );
  }

  if (status === "rejected") {
    return <XCircle size={19} />;
  }

  if (status === "processing") {
    return <ChefHat size={19} />;
  }

  return <Truck size={19} />;
};

export default function FoodOrderStatusModal({
  order,
  onClose,
  onUpdated,
}: FoodOrderStatusModalProps) {
  const [
    selectedStatus,
    setSelectedStatus,
  ] = useState<
    NextFoodStatus | null
  >(null);

  const [
    rejectionReason,
    setRejectionReason,
  ] = useState("");

  const [
    isUpdating,
    setIsUpdating,
  ] = useState(false);

  const availableStatuses =
    useMemo(
      () =>
        order
          ? transitionMap[order.status]
          : [],
      [order],
    );

  useEffect(() => {
    setSelectedStatus(
      availableStatuses[0] || null,
    );

    setRejectionReason("");
  }, [
    order?.id,
    availableStatuses,
  ]);

  useEffect(() => {
    if (!order) {
      return;
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow =
      "hidden";

    return () => {
      document.body.style.overflow =
        previousOverflow;
    };
  }, [order]);

  if (!order) {
    return null;
  }

  const handleClose = () => {
    if (isUpdating) {
      return;
    }

    onClose();
  };

  const handleUpdate = async () => {
    if (!selectedStatus) {
      return;
    }

    if (
      selectedStatus === "rejected" &&
      !rejectionReason.trim()
    ) {
      toast.error(
        "Please enter a rejection reason.",
      );

      return;
    }

    setIsUpdating(true);

    try {
      const response = await fetch(
        `/api/food-orders/${order.id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            status: selectedStatus,

            note:
              selectedStatus ===
              "rejected"
                ? rejectionReason.trim()
                : "",
          }),
        },
      );

      const result =
        (await response.json()) as {
          success: boolean;
          message?: string;
          error?: string;
        };

      if (
        !response.ok ||
        !result.success
      ) {
        throw new Error(
          result.error ||
            "Failed to update order status.",
        );
      }

      toast.success(
        result.message ||
          "Order status updated successfully.",
      );

      onUpdated();
    } catch (error: unknown) {
      console.error(
        "Food order status error:",
        error,
      );

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update order status.",
      );
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[140] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (
          event.target ===
          event.currentTarget
        ) {
          handleClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Update Food order status"
    >
      <div className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-100 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Food Operations
            </p>

            <h2 className="mt-1 truncate font-serif text-xl font-bold text-[#0F2C23]">
              Update Order Status
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isUpdating}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034] disabled:opacity-50"
            aria-label="Close status modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="custom-scrollbar flex-1 overflow-y-auto bg-[#f8faf9] p-4 sm:p-6">
          <section className="relative overflow-hidden rounded-2xl bg-[#0F2C23] p-5 text-white shadow-sm">
            <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full border-[30px] border-white/5" />

            <div className="relative z-10 flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#d6bd93]">
                <Clock3 size={25} />
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#d6bd93]">
                  {order.orderNumber}
                </p>

                <h3 className="mt-1 truncate font-serif text-xl font-bold">
                  {order.guestName}
                </h3>

                <p className="mt-1 text-xs text-white/60">
                  Current status:{" "}
                  <span className="font-semibold text-white">
                    {
                      statusLabels[
                        order.status
                      ]
                    }
                  </span>
                </p>
              </div>
            </div>
          </section>

          {availableStatuses.length >
          0 ? (
            <section className="mt-5">
              <div className="mb-4">
                <h3 className="text-sm font-bold text-[#0F2C23]">
                  Select Next Status
                </h3>

                <p className="mt-1 text-xs text-gray-400">
                  Only valid Food Order workflow actions are shown.
                </p>
              </div>

              <div className="space-y-3">
                {availableStatuses.map(
                  (option) => {
                    const isSelected =
                      selectedStatus ===
                      option;

                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() =>
                          setSelectedStatus(
                            option,
                          )
                        }
                        disabled={
                          isUpdating
                        }
                        className={`flex w-full items-start gap-4 rounded-xl border p-4 text-left transition-all ${
                          isSelected
                            ? `${nextStatusClasses[option]} ring-2 ring-[#b89565]/20`
                            : "border-gray-100 bg-white text-gray-600 hover:border-[#b89565]/40"
                        }`}
                      >
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                            isSelected
                              ? "bg-white/70"
                              : "bg-gray-50 text-gray-400"
                          }`}
                        >
                          {getOptionIcon(
                            option,
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="font-bold">
                            {
                              nextStatusLabels[
                                option
                              ]
                            }
                          </p>

                          <p className="mt-1 text-xs leading-5 opacity-75">
                            {
                              nextStatusDescriptions[
                                option
                              ]
                            }
                          </p>
                        </div>

                        <span
                          className={`mt-2 h-4 w-4 shrink-0 rounded-full border-2 ${
                            isSelected
                              ? "border-[#b89565] bg-[#b89565] shadow-[inset_0_0_0_3px_white]"
                              : "border-gray-300 bg-white"
                          }`}
                        />
                      </button>
                    );
                  },
                )}
              </div>

              {selectedStatus ===
                "rejected" && (
                <div className="mt-5">
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Rejection Reason
                  </label>

                  <textarea
                    value={
                      rejectionReason
                    }
                    onChange={(event) =>
                      setRejectionReason(
                        event.target
                          .value,
                      )
                    }
                    disabled={
                      isUpdating
                    }
                    rows={4}
                    placeholder="Explain why this order cannot be accepted..."
                    className="w-full resize-none rounded-xl border border-red-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition-colors focus:border-red-400 focus:ring-2 focus:ring-red-100 disabled:opacity-60"
                  />
                </div>
              )}
            </section>
          ) : (
            <section className="mt-5 rounded-2xl border border-gray-100 bg-white p-8 text-center">
              <CheckCircle2
                size={38}
                className="mx-auto mb-4 text-gray-300"
              />

              <p className="font-bold text-gray-600">
                No Food Order update available
              </p>

              <p className="mt-2 text-sm leading-6 text-gray-400">
                {order.status ===
                "delivering"
                  ? "This order is waiting for the manager to mark it as delivered."
                  : "This order has already reached a final status."}
              </p>
            </section>
          )}
        </div>

        <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-gray-100 bg-white px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <button
            type="button"
            onClick={handleClose}
            disabled={isUpdating}
            className="w-full rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-50 sm:w-auto"
          >
            Cancel
          </button>

          {selectedStatus && (
            <button
              type="button"
              onClick={() =>
                void handleUpdate()
              }
              disabled={isUpdating}
              className="flex w-full min-w-[170px] items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {isUpdating ? (
                <>
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                  Updating...
                </>
              ) : (
                <>
                  {getOptionIcon(
                    selectedStatus,
                  )}
                  {
                    nextStatusLabels[
                      selectedStatus
                    ]
                  }
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}