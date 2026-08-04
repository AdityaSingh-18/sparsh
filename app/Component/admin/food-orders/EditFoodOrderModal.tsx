"use client";

import { Loader2, Save, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import FoodOrderGuestInformation from "./FoodOrderGuestInformation";
import FoodOrderItemsSelector from "./FoodOrderItemsSelector";
import FoodOrderPaymentInformation from "./FoodOrderPaymentInformation";
import FoodOrderSummary from "./FoodOrderSummary";

type FoodOrderStatus =
  | "requested"
  | "approved"
  | "rejected"
  | "processing"
  | "delivering"
  | "delivered";

type VariantKey =
  | "full_plate"
  | "half_plate"
  | "large"
  | "medium"
  | "small"
  | "piece";

type SelectedOrderItem = {
  foodItemId: number;
  itemName: string;
  category: string;
  variantKey: VariantKey;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
};

type FoodOrderDetails = {
  id: number;
  orderNumber: string;
  guestName: string;
  email: string;
  phoneCode: string;
  phoneNumber: string;
  address: string;
  specialInstructions: string;
  status: FoodOrderStatus;
  subtotal: number;
  discount: number;
  taxableAmount: number;
  taxPercentage: number;
  cgstAmount: number;
  sgstAmount: number;
  totalTaxAmount: number;
  grandTotal: number;
  paymentMethod: string;
  paymentStatus: "Pending" | "Paid" | "Refunded" | "Cancelled";
  transactionId: string;
  items: Array<{
    id: number;
    foodItemId: number;
    itemName: string;
    category: string;
    variantKey: VariantKey;
    variantLabel: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }>;
};

type FoodOrderResponse = {
  success: boolean;
  order?: FoodOrderDetails;
  message?: string;
  error?: string;
};

type EditFoodOrderModalProps = {
  orderId: number | null;
  onClose: () => void;
  onSaved: () => void;
};

const readJsonResponse = async <T,>(response: Response): Promise<T> => {
  const contentType = response.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
    const body = await response.text();

    console.error("Unexpected food-order response:", body);

    throw new Error(
      "The server returned an invalid response. Check the Next.js terminal.",
    );
  }

  return response.json() as Promise<T>;
};

const toMoney = (value: unknown) => {
  const amount = Number(value);

  return Number.isFinite(amount) ? Number(amount.toFixed(2)) : 0;
};

export default function EditFoodOrderModal({
  orderId,
  onClose,
  onSaved,
}: EditFoodOrderModalProps) {
  const [isLoading, setIsLoading] = useState(false);

  const [isSaving, setIsSaving] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");

  const [orderNumber, setOrderNumber] = useState("");

  const [orderStatus, setOrderStatus] = useState<FoodOrderStatus>("requested");

  const [guestName, setGuestName] = useState("");

  const [email, setEmail] = useState("");

  const [phoneCode, setPhoneCode] = useState("+91");

  const [phoneNumber, setPhoneNumber] = useState("");

  const [address, setAddress] = useState("");

  const [specialInstructions, setSpecialInstructions] = useState("");

  const [items, setItems] = useState<SelectedOrderItem[]>([]);

  const [discountAmount, setDiscountAmount] = useState("");

  const [paymentMethod, setPaymentMethod] = useState("");

  const [paymentStatus, setPaymentStatus] = useState<
    "Pending" | "Paid" | "Refunded" | "Cancelled"
  >("Pending");

  const [transactionId, setTransactionId] = useState("");

  useEffect(() => {
    if (!orderId) {
      return;
    }

    const controller = new AbortController();

    const loadOrder = async () => {
      setIsLoading(true);
      setErrorMessage("");

      try {
        const response = await fetch(`/api/food-orders/${orderId}`, {
          cache: "no-store",
          signal: controller.signal,
        });

        const result = await readJsonResponse<FoodOrderResponse>(response);

        if (!response.ok || !result.success || !result.order) {
          throw new Error(result.error || "Failed to load food order.");
        }

        const order = result.order;

        setOrderNumber(order.orderNumber);

        setOrderStatus(order.status);

        setGuestName(order.guestName || "");

        setEmail(order.email || "");

        setPhoneCode(order.phoneCode || "+91");

        setPhoneNumber(order.phoneNumber || "");

        setAddress(order.address || "");

        setSpecialInstructions(order.specialInstructions || "");

        setItems(
          Array.isArray(order.items)
            ? order.items.map((item) => ({
                foodItemId: Number(item.foodItemId),
                itemName: String(item.itemName || ""),
                category: String(item.category || ""),
                variantKey: item.variantKey,
                variantLabel: String(item.variantLabel || ""),
                unitPrice: toMoney(item.unitPrice),
                quantity: Math.max(Number(item.quantity) || 1, 1),
              }))
            : [],
        );

        setDiscountAmount(String(Number(order.discount || 0)));

        setPaymentMethod(order.paymentMethod || "");

        setPaymentStatus(order.paymentStatus || "Pending");

        setTransactionId(order.transactionId || "");
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        console.error("Food order edit load error:", error);

        setErrorMessage(
          error instanceof Error ? error.message : "Failed to load food order.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void loadOrder();

    return () => controller.abort();
  }, [orderId]);

  const financials = useMemo(() => {
    const subtotal = toMoney(
      items.reduce(
        (total, item) => total + toMoney(item.unitPrice * item.quantity),
        0,
      ),
    );

    const discount = Math.max(toMoney(discountAmount), 0);

    const taxableAmount = Math.max(subtotal - discount, 0);

    const taxPercentage =
      taxableAmount <= 0 ? 0 : taxableAmount > 5500 ? 12 : 5;

    const totalTax = toMoney((taxableAmount * taxPercentage) / 100);

    return {
      subtotal,
      discount,
      taxableAmount: toMoney(taxableAmount),
      taxDetails: {
        percent: taxPercentage,
        cgst: toMoney(totalTax / 2),
        sgst: toMoney(totalTax / 2),
        totalTax,
      },
      grandTotal: toMoney(taxableAmount + totalTax),
    };
  }, [discountAmount, items]);

  const handleClose = () => {
    if (isSaving || isLoading) {
      return;
    }

    onClose();
  };

  const handleSave = async () => {
    if (orderStatus !== "requested") {
      toast.error("Only requested orders can be edited.");
      return;
    }

    if (!guestName.trim() || !email.trim() || !phoneNumber.trim()) {
      toast.error("Guest name, email and phone number are required.");
      return;
    }

    if (items.length === 0) {
      toast.error("Add at least one food item.");
      return;
    }

    setIsSaving(true);

    const toastId = toast.loading("Updating food order...");

    try {
      const response = await fetch(`/api/food-orders/${orderId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          guestName: guestName.trim(),
          email: email.trim().toLowerCase(),
          phoneCode: phoneCode.trim() || "+91",
          phoneNumber: phoneNumber.trim(),
          address: address.trim(),
          specialInstructions: specialInstructions.trim(),
          items: items.map((item) => ({
            foodItemId: item.foodItemId,
            variantKey: item.variantKey,
            quantity: item.quantity,
          })),
          discount: financials.discount,
          paymentMethod,
          paymentStatus,
          transactionId: transactionId.trim(),
        }),
      });

      const result = await readJsonResponse<FoodOrderResponse>(response);

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to update food order.");
      }

      toast.success(result.message || "Food order updated successfully.", {
        id: toastId,
      });

      onSaved();
    } catch (error) {
      console.error("Food order update error:", error);

      toast.error(
        error instanceof Error ? error.message : "Failed to update food order.",
        {
          id: toastId,
        },
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (!orderId) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Edit food order"
    >
      <div className="flex max-h-[96vh] w-full max-w-7xl flex-col overflow-hidden rounded-2xl bg-[#f8faf9] shadow-2xl sm:rounded-3xl">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-gray-100 bg-white px-5 py-4 sm:px-7">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#b89565]">
              Food Order
            </p>

            <h2 className="mt-0.5 truncate font-serif text-xl font-bold text-[#0F2C23]">
              Edit {orderNumber || "Order"}
            </h2>

            <p className="mt-1 text-xs text-gray-400">
              Only requested orders can be changed.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={isLoading || isSaving}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-white transition-colors hover:bg-[#1a4034] disabled:opacity-50"
            aria-label="Close edit food order"
          >
            <X size={18} />
          </button>
        </div>

        {isLoading ? (
          <div className="flex min-h-[520px] flex-col items-center justify-center gap-3">
            <Loader2 size={34} className="animate-spin text-[#0F2C23]" />
            <p className="font-semibold text-gray-500">Loading food order...</p>
          </div>
        ) : errorMessage ? (
          <div className="flex min-h-[420px] flex-col items-center justify-center px-6 text-center">
            <p className="font-bold text-red-600">
              Food order could not be loaded
            </p>
            <p className="mt-2 max-w-xl text-sm text-gray-500">
              {errorMessage}
            </p>
          </div>
        ) : (
          <>
            <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
              {orderStatus !== "requested" && (
                <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
                  This order can no longer be edited because its current status
                  is <strong>{orderStatus}</strong>.
                </div>
              )}

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_390px]">
                <div className="min-w-0">
                  <FoodOrderGuestInformation
                    guestName={guestName}
                    setGuestName={setGuestName}
                    email={email}
                    setEmail={setEmail}
                    phoneCode={phoneCode}
                    setPhoneCode={setPhoneCode}
                    phoneNumber={phoneNumber}
                    setPhoneNumber={setPhoneNumber}
                    address={address}
                    setAddress={setAddress}
                  />

                  <FoodOrderItemsSelector
                    items={items}
                    setItems={setItems}
                    specialInstructions={specialInstructions}
                    setSpecialInstructions={setSpecialInstructions}
                  />

                  <FoodOrderPaymentInformation
                    discountAmount={discountAmount}
                    setDiscountAmount={setDiscountAmount}
                    paymentMethod={paymentMethod}
                    setPaymentMethod={setPaymentMethod}
                    paymentStatus={paymentStatus}
                    setPaymentStatus={(value) =>
                      setPaymentStatus(
                        value as "Pending" | "Paid" | "Refunded" | "Cancelled",
                      )
                    }
                    transactionId={transactionId}
                    setTransactionId={setTransactionId}
                  />
                </div>

                <div className="w-full self-start lg:sticky lg:top-0">
                  <FoodOrderSummary
                    guestName={guestName}
                    phoneCode={phoneCode}
                    phoneNumber={phoneNumber}
                    items={items}
                    subtotal={financials.subtotal}
                    discount={financials.discount}
                    taxableAmount={financials.taxableAmount}
                    taxDetails={financials.taxDetails}
                    grandTotal={financials.grandTotal}
                    paymentMethod={paymentMethod}
                    paymentStatus={paymentStatus}
                  />
                </div>
              </div>
            </div>

            <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-gray-100 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-7">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSaving}
                className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving || orderStatus !== "requested"}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#0F2C23] px-7 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Save size={18} />
                )}

                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}