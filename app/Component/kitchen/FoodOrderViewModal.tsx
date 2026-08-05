"use client";

import {
  CalendarDays,
  ChefHat,
  ListOrdered,
  Loader2,
  MessageSquareText,
  PackageCheck,
  X,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useState,
} from "react";

type FoodOrderStatus =
  | "requested"
  | "approved"
  | "rejected"
  | "processing"
  | "delivering"
  | "delivered";

type FoodOrderItem = {
  id: number;
  foodItemId: number;
  itemName: string;
  category: string;
  variantKey: string;
  variantLabel: string;
  quantity: number;
};

type FoodOrderDetails = {
  id: number;
  orderNumber: string;
  specialInstructions: string;
  status: FoodOrderStatus;
  rejectionReason: string;
  createdAt: string;
  itemCount: number;
  totalQuantity: number;
  items: FoodOrderItem[];
};

type FoodOrderResponse = {
  success: boolean;
  order?: FoodOrderDetails;
  error?: string;
};

type FoodOrderViewModalProps = {
  orderId: number | null;
  onClose: () => void;
};

const statusLabels: Record<
  FoodOrderStatus,
  string
> = {
  requested: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  processing: "Processing",
  delivering:
    "Out for Serving",
  delivered: "Delivered",
};

const statusClasses: Record<
  FoodOrderStatus,
  string
> = {
  requested:
    "border-amber-200 bg-amber-50 text-amber-700",
  approved:
    "border-blue-200 bg-blue-50 text-blue-700",
  rejected:
    "border-red-200 bg-red-50 text-red-700",
  processing:
    "border-violet-200 bg-violet-50 text-violet-700",
  delivering:
    "border-cyan-200 bg-cyan-50 text-cyan-700",
  delivered:
    "border-emerald-200 bg-emerald-50 text-emerald-700",
};

const formatDateTime = (
  value?: string,
) => {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return value;
  }

  return date.toLocaleString(
    "en-IN",
    {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    },
  );
};

export default function FoodOrderViewModal({
  orderId,
  onClose,
}: FoodOrderViewModalProps) {
  const [
    order,
    setOrder,
  ] =
    useState<FoodOrderDetails | null>(
      null,
    );

  const [
    isLoading,
    setIsLoading,
  ] = useState(false);

  const [
    errorMessage,
    setErrorMessage,
  ] = useState("");

  useEffect(() => {
    if (!orderId) {
      setOrder(null);
      setErrorMessage("");
      return;
    }

    const controller =
      new AbortController();

    const loadOrder =
      async () => {
        setIsLoading(true);
        setOrder(null);
        setErrorMessage("");

        try {
          const response =
            await fetch(
              `/api/kitchen/orders/${orderId}`,
              {
                cache: "no-store",
                credentials:
                  "same-origin",
                signal:
                  controller.signal,
              },
            );

          const responseText =
            await response.text();

          const result =
            responseText
              ? (JSON.parse(
                  responseText,
                ) as FoodOrderResponse)
              : {
                  success: false,
                  error:
                    "The kitchen API returned an empty response.",
                };

          if (
            !response.ok ||
            !result.success ||
            !result.order
          ) {
            throw new Error(
              result.error ||
                "Failed to load food order.",
            );
          }

          setOrder(
            result.order,
          );
        } catch (
          error: unknown
        ) {
          if (
            error instanceof
              DOMException &&
            error.name ===
              "AbortError"
          ) {
            return;
          }

          console.error(
            "Kitchen order view error:",
            error,
          );

          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Failed to load food order.",
          );
        } finally {
          if (
            !controller.signal
              .aborted
          ) {
            setIsLoading(false);
          }
        }
      };

    void loadOrder();

    return () =>
      controller.abort();
  }, [orderId]);

  useEffect(() => {
    if (!orderId) {
      return;
    }

    const previousOverflow =
      document.body.style
        .overflow;

    document.body.style.overflow =
      "hidden";

    return () => {
      document.body.style.overflow =
        previousOverflow;
    };
  }, [orderId]);

  const itemCount = useMemo(
    () =>
      order?.itemCount ??
      order?.items.length ??
      0,
    [
      order?.itemCount,
      order?.items.length,
    ],
  );

  const totalQuantity =
    useMemo(
      () =>
        order?.totalQuantity ??
        order?.items.reduce(
          (
            total,
            item,
          ) =>
            total +
            Number(
              item.quantity ||
                0,
            ),
          0,
        ) ??
        0,
      [
        order?.items,
        order?.totalQuantity,
      ],
    );

  if (!orderId) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(
        event,
      ) => {
        if (
          event.target ===
            event.currentTarget &&
          !isLoading
        ) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Kitchen food order details"
    >
      <div className="flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-100 bg-white px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Kitchen Order Details
            </p>

            <h2 className="mt-1 truncate font-serif text-xl font-bold text-[#0F2C23]">
              {order?.orderNumber ||
                "Food Order"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034] disabled:opacity-50"
            aria-label="Close order details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="custom-scrollbar flex-1 overflow-y-auto bg-[#f8faf9]">
          {isLoading ? (
            <div className="flex min-h-[480px] flex-col items-center justify-center text-gray-400">
              <Loader2
                size={30}
                className="mb-3 animate-spin text-[#0F2C23]"
              />

              Loading order details...
            </div>
          ) : errorMessage ? (
            <div className="flex min-h-[480px] flex-col items-center justify-center px-6 text-center">
              <X
                size={36}
                className="mb-4 text-red-400"
              />

              <p className="font-bold text-gray-700">
                Unable to load order
              </p>

              <p className="mt-2 max-w-md text-sm text-gray-400">
                {errorMessage}
              </p>
            </div>
          ) : order ? (
            <div className="space-y-5 p-4 sm:p-6 lg:p-7">
              <section className="relative overflow-hidden rounded-2xl bg-[#0F2C23] p-5 text-white shadow-sm sm:p-7">
                <div className="pointer-events-none absolute -right-14 -top-20 h-52 w-52 rounded-full border-[34px] border-white/5" />

                <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#d6bd93]">
                      <ChefHat
                        size={30}
                      />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#d6bd93]">
                        Kitchen Order
                      </p>

                      <h3 className="mt-1 truncate font-serif text-2xl font-bold">
                        {
                          order.orderNumber
                        }
                      </h3>

                      <p className="mt-1.5 text-xs text-white/60">
                        Ordered on{" "}
                        {formatDateTime(
                          order.createdAt,
                        )}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`w-fit shrink-0 rounded-full border px-4 py-2 text-xs font-bold ${
                      statusClasses[
                        order.status
                      ]
                    }`}
                  >
                    {
                      statusLabels[
                        order.status
                      ]
                    }
                  </span>
                </div>
              </section>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f8f3eb] text-[#b89565]">
                      <PackageCheck
                        size={18}
                      />
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        Status
                      </p>

                      <p className="mt-1 font-bold text-[#0F2C23]">
                        {
                          statusLabels[
                            order.status
                          ]
                        }
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f8f3eb] text-[#b89565]">
                      <ListOrdered
                        size={18}
                      />
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        Item Lines
                      </p>

                      <p className="mt-1 font-bold text-[#0F2C23]">
                        {itemCount}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f8f3eb] text-[#b89565]">
                      <CalendarDays
                        size={18}
                      />
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        Total Quantity
                      </p>

                      <p className="mt-1 font-bold text-[#0F2C23]">
                        {
                          totalQuantity
                        }
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F0ED] text-[#0F2C23]">
                    <ChefHat
                      size={19}
                    />
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-[#0F2C23]">
                      Ordered Items
                    </h3>

                    <p className="mt-0.5 text-xs text-gray-400">
                      Items and quantities that must be prepared.
                    </p>
                  </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-gray-100">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[560px] border-collapse">
                      <thead className="bg-[#f8faf9]">
                        <tr>
                          <th className="p-3 text-left text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            Item
                          </th>

                          <th className="p-3 text-center text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            Variant
                          </th>

                          <th className="p-3 text-center text-[10px] font-bold uppercase tracking-wider text-gray-400">
                            Quantity
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {order.items.map(
                          (item) => (
                            <tr
                              key={
                                item.id
                              }
                              className="border-t border-gray-50"
                            >
                              <td className="p-3">
                                <p className="text-sm font-bold text-[#0F2C23]">
                                  {
                                    item.itemName
                                  }
                                </p>

                                <p className="mt-1 text-xs text-gray-400">
                                  {
                                    item.category
                                  }
                                </p>
                              </td>

                              <td className="p-3 text-center">
                                <span className="rounded-md bg-gray-100 px-2.5 py-1.5 text-xs font-semibold text-gray-600">
                                  {item.variantLabel ||
                                    "Standard"}
                                </span>
                              </td>

                              <td className="p-3 text-center text-sm font-bold text-gray-700">
                                {
                                  item.quantity
                                }
                              </td>
                            </tr>
                          ),
                        )}

                        {order.items.length ===
                        0 ? (
                          <tr>
                            <td
                              colSpan={3}
                              className="p-10 text-center text-sm font-medium text-gray-400"
                            >
                              No order items found.
                            </td>
                          </tr>
                        ) : null}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>

              {order.specialInstructions ? (
                <section className="rounded-2xl border border-amber-100 bg-amber-50 p-5 shadow-sm sm:p-6">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-amber-600">
                      <MessageSquareText
                        size={19}
                      />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-amber-800">
                        Special Instructions
                      </h3>

                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-amber-700">
                        {
                          order.specialInstructions
                        }
                      </p>
                    </div>
                  </div>
                </section>
              ) : null}

              {order.status ===
                "rejected" &&
              order.rejectionReason ? (
                <section className="rounded-2xl border border-red-100 bg-red-50 p-5">
                  <h3 className="text-sm font-bold text-red-700">
                    Rejection Reason
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-red-600">
                    {
                      order.rejectionReason
                    }
                  </p>
                </section>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="flex shrink-0 justify-end border-t border-gray-100 bg-white px-5 py-4 sm:px-7">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-lg bg-[#0F2C23] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1a4034] sm:w-auto"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}