"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";

import FoodOrderGuestInformation, {
  type FoodOrderType,
} from "../../../Component/admin/food-orders/FoodOrderGuestInformation";
import FoodOrderItemsSelector, {
  type SelectedOrderItem,
} from "../../../Component/admin/food-orders/FoodOrderItemsSelector";
import FoodOrderPaymentInformation from "../../../Component/admin/food-orders/FoodOrderPaymentInformation";
import FoodOrderSummary from "../../../Component/admin/food-orders/FoodOrderSummary";

type PaymentStatus = "Pending" | "Paid" | "Refunded" | "Cancelled";

type CreateOrderResponse = {
  success: boolean;
  orderId?: number | string;
  orderNumber?: string;
  message?: string;
  error?: string;
};

const toMoney = (value: unknown) => {
  const amount = Number(value);
  return Number.isFinite(amount) ? Number(amount.toFixed(2)) : 0;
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

export default function TakeFoodOrderPage() {
  const router = useRouter();

  const [guestName, setGuestName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneCode, setPhoneCode] = useState("+91");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");

  const [orderType, setOrderType] = useState<FoodOrderType>("Dine In");
  const [serviceReference, setServiceReference] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");

  const [discountAmount, setDiscountAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [paymentStatus, setPaymentStatus] =
    useState<PaymentStatus>("Pending");
  const [transactionId, setTransactionId] = useState("");

  const [selectedItems, setSelectedItems] = useState<SelectedOrderItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const financials = useMemo(() => {
    const subtotal = toMoney(
      selectedItems.reduce(
        (total, item) => total + toMoney(item.unitPrice * item.quantity),
        0,
      ),
    );

    const requestedDiscount = Math.max(toMoney(discountAmount), 0);
    const discount = Math.min(requestedDiscount, subtotal);
    const taxableAmount = Math.max(toMoney(subtotal - discount), 0);

    const taxPercentage =
      taxableAmount <= 0 ? 0 : taxableAmount > 5500 ? 12 : 5;

    const totalTax = toMoney((taxableAmount * taxPercentage) / 100);

    return {
      subtotal,
      discount,
      taxableAmount,
      taxDetails: {
        percent: taxPercentage,
        cgst: toMoney(totalTax / 2),
        sgst: toMoney(totalTax / 2),
        totalTax,
      },
      grandTotal: toMoney(taxableAmount + totalTax),
    };
  }, [discountAmount, selectedItems]);

  const handleOrderTypeChange = (value: FoodOrderType) => {
    setOrderType(value);
    setServiceReference("");
  };

  const handleSubmit = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phoneNumber.replace(/\D/g, "");

    if (!guestName.trim()) {
      toast.error("Enter the guest name.");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      toast.error("Enter a valid email address.");
      return;
    }

    if (normalizedPhone.length < 7 || normalizedPhone.length > 15) {
      toast.error("Enter a valid phone number.");
      return;
    }

    if (selectedItems.length === 0) {
      toast.error("Select at least one food item.");
      return;
    }

    if (orderType !== "Takeaway" && !serviceReference.trim()) {
      toast.error(
        orderType === "Room Service"
          ? "Enter the room number."
          : "Enter the table number.",
      );
      return;
    }

    if (paymentStatus === "Paid" && !paymentMethod) {
      toast.error("Select a payment method for a paid order.");
      return;
    }

    if (Number(discountAmount || 0) > financials.subtotal) {
      toast.error("Discount cannot be greater than the subtotal.");
      return;
    }

    setIsSubmitting(true);

    const toastId = toast.loading(
      "Sending order request to the kitchen...",
    );

    try {
      const response = await fetch("/api/food-orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          guestName: guestName.trim(),
          email: normalizedEmail,
          phoneCode: phoneCode.trim() || "+91",
          phoneNumber: normalizedPhone,
          address: address.trim(),
          orderType,
          serviceReference: serviceReference.trim(),
          specialInstructions: specialInstructions.trim(),
          discount: financials.discount,
          paymentMethod,
          paymentStatus,
          transactionId: transactionId.trim(),
          items: selectedItems.map((item) => ({
            foodItemId: item.foodItemId,
            variantKey: item.variantKey,
            quantity: item.quantity,
          })),
        }),
      });

      const result = await readJsonResponse<CreateOrderResponse>(response);

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to create food order.");
      }

      const createdOrder =
        result.orderNumber || result.orderId || "successfully";

      toast.success(`Order ${createdOrder} sent to the kitchen.`, {
        id: toastId,
      });

      router.push("/dashboard/food-orders");
      router.refresh();
    } catch (error: unknown) {
      console.error("Create food order error:", error);

      toast.error(
        error instanceof Error ? error.message : "Failed to create food order.",
        {
          id: toastId,
        },
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative grid w-full min-w-0 grid-cols-1 gap-6">
      <Toaster position="top-right" reverseOrder={false} />

      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/dashboard/food-orders"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-600 shadow-sm transition-all hover:border-[#b89565] hover:text-[#b89565]"
            aria-label="Back to food orders"
          >
            <ArrowLeft size={19} />
          </Link>

          <div className="min-w-0">
            <h1 className="truncate font-serif text-3xl font-bold text-[#0F2C23]">
              Take Order
            </h1>

            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-gray-400">
              <Link href="/dashboard" className="hover:text-[#b89565]">
                Dashboard
              </Link>
              <span>›</span>
              <Link
                href="/dashboard/food-orders"
                className="hover:text-[#b89565]"
              >
                Food Orders
              </Link>
              <span>›</span>
              <span className="font-medium text-gray-700">New Order</span>
            </div>
          </div>
        </div>
      </div>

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
            orderType={orderType}
            setOrderType={handleOrderTypeChange}
            serviceReference={serviceReference}
            setServiceReference={setServiceReference}
          />

          <FoodOrderItemsSelector
            items={selectedItems}
            setItems={setSelectedItems}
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
              setPaymentStatus(value as PaymentStatus)
            }
            transactionId={transactionId}
            setTransactionId={setTransactionId}
          />

          <div className="flex flex-col-reverse gap-3 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-end">
            <Link
              href="/dashboard/food-orders"
              className="flex w-full items-center justify-center rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 sm:w-auto"
            >
              Cancel
            </Link>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F2C23] px-7 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#1a4034] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Sending Request...
                </>
              ) : (
                "Request Order"
              )}
            </button>
          </div>
        </div>

        <FoodOrderSummary
          guestName={guestName}
          phoneCode={phoneCode}
          phoneNumber={phoneNumber}
          items={selectedItems}
          subtotal={financials.subtotal}
          discount={financials.discount}
          taxableAmount={financials.taxableAmount}
          taxDetails={financials.taxDetails}
          grandTotal={financials.grandTotal}
          paymentMethod={paymentMethod}
          paymentStatus={paymentStatus}
          orderType={orderType}
          serviceReference={serviceReference}
          transactionId={transactionId}
        />
      </div>
    </div>
  );
}