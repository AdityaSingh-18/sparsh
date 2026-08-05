"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import * as XLSX from "xlsx";

import { useDashboardAccess } from "@/lib/auth/DashboardAccessContext";

import toast, { Toaster } from "react-hot-toast";
import { ChefHat, Clock3, IndianRupee, ListOrdered, Plus } from "lucide-react";

import FoodOrdersTable from "../../Component/admin/food-orders/FoodOrdersTable";
import ViewFoodOrderModal from "../../Component/admin/food-orders/ViewFoodOrderModal";
import EditFoodOrderModal from "../../Component/admin/food-orders/EditFoodOrderModal";
import DeleteFoodOrderModal from "../../Component/admin/food-orders/DeleteFoodOrderModal";
import UpdatePaymentFoodOrderModal from "../../Component/admin/food-orders/UpdatePaymentFoodOrderModal";

type FoodOrderStatus =
  | "requested"
  | "approved"
  | "rejected"
  | "processing"
  | "delivering"
  | "delivered";

type FoodOrder = {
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
  paymentStatus: string;
  transactionId: string;
  rejectionReason: string;
  itemCount: number;
  totalQuantity: number;
  itemSummary: string;
  createdAt: string;
};

type FoodOrderPagination = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

const formatCurrency = (value: unknown) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

type FoodOrderStats = {
  totalOrders: number;
  requestedOrders: number;
  pendingOrders: number;
  totalRevenue: number;
};

type ListResponse = {
  success: boolean;
  role?: "admin" | "manager" | "chef";
  data?: FoodOrder[];
  stats?: Partial<FoodOrderStats>;
  pagination?: FoodOrderPagination;
  error?: string;
};

const emptyStats: FoodOrderStats = {
  totalOrders: 0,
  requestedOrders: 0,
  pendingOrders: 0,
  totalRevenue: 0,
};

const emptyPagination: FoodOrderPagination = {
  currentPage: 1,
  pageSize: 20,
  totalItems: 0,
  totalPages: 0,
};

const getToday = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
};

const readJson = async <T,>(response: Response): Promise<T> => {
  const contentType = response.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
    const body = await response.text();
    console.error("Unexpected food-order response:", body);
    throw new Error(
      "The server returned an invalid response. Check the terminal.",
    );
  }

  return response.json() as Promise<T>;
};

export default function FoodOrdersPage() {
  const { can } = useDashboardAccess();

  const canAdd = can("food_orders", "add");

  const canEdit = can("food_orders", "edit");

  const canDelete = can("food_orders", "delete");

  const today = getToday();

  const [orders, setOrders] = useState<FoodOrder[]>([]);
  const [actorRole, setActorRole] = useState<"admin" | "manager" | "chef">(
    "manager",
  );
  const [stats, setStats] = useState(emptyStats);
  const [pagination, setPagination] = useState(emptyPagination);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [paymentStatus, setPaymentStatus] = useState("All");
  const [sortBy, setSortBy] = useState("latestOrder");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState(today);
  const [currentPage, setCurrentPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [viewOrderId, setViewOrderId] = useState<number | null>(null);

  const [editOrderId, setEditOrderId] = useState<number | null>(null);
  const [paymentOrder, setPaymentOrder] = useState<FoodOrder | null>(null);
  const [deleteOrder, setDeleteOrder] = useState<FoodOrder | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setCurrentPage(1);
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [searchTerm]);

  const fetchOrders = useCallback(async () => {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        status,
        paymentStatus,
        sortBy,
      });

      if (debouncedSearch) {
        params.set("search", debouncedSearch);
      }

      if (fromDate) {
        params.set("fromDate", fromDate);
      }

      if (toDate) {
        params.set("toDate", toDate);
      }

      const response = await fetch(`/api/food-orders?${params.toString()}`, {
        cache: "no-store",
      });

      const result = await readJson<ListResponse>(response);

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to fetch food orders.");
      }

      setOrders(Array.isArray(result.data) ? result.data : []);
      if (result.role) {
        setActorRole(result.role);
      }
      setStats({
        totalOrders: Number(result.stats?.totalOrders ?? 0),
        requestedOrders: Number(result.stats?.requestedOrders ?? 0),
        pendingOrders: Number(result.stats?.pendingOrders ?? 0),
        totalRevenue: Number(result.stats?.totalRevenue ?? 0),
      });

      const nextPagination = result.pagination || emptyPagination;

      setPagination(nextPagination);

      if (nextPagination.currentPage !== currentPage) {
        setCurrentPage(nextPagination.currentPage);
      }
    } catch (error) {
      console.error("Food orders fetch error:", error);
      setOrders([]);
      setStats(emptyStats);
      setPagination(emptyPagination);
      toast.error(
        error instanceof Error ? error.message : "Failed to fetch food orders.",
      );
    } finally {
      setLoading(false);
    }
  }, [
    currentPage,
    debouncedSearch,
    fromDate,
    paymentStatus,
    refreshKey,
    sortBy,
    status,
    toDate,
  ]);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const refresh = () => setRefreshKey((value) => value + 1);

  const handleExport = async () => {
    try {
      const params = new URLSearchParams({
        status,
        paymentStatus,
        sortBy,
      });

      if (debouncedSearch) {
        params.set("search", debouncedSearch);
      }

      if (fromDate) {
        params.set("fromDate", fromDate);
      }

      if (toDate) {
        params.set("toDate", toDate);
      }

      const response = await fetch(
        `/api/food-orders/export?${params.toString()}`,
        {
          cache: "no-store",
        },
      );

      const result = await readJson<{
        success: boolean;
        data?: any[];
        error?: string;
      }>(response);

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to export food orders.");
      }

      if (!Array.isArray(result.data) || result.data.length === 0) {
        toast.error("No food orders found for the selected filters.");
        return;
      }

      const toNumber = (value: unknown) => {
        const amount = Number(value);

        return Number.isFinite(amount) ? amount : 0;
      };

      const exportRows = result.data.map((order) => ({
        "Order Number": order.orderNumber || "-",
        Guest: order.guestName || "-",
        Email: order.email || "-",
        Phone: order.phone || "-",
        Address: order.address || "-",
        Items: order.items || "-",
        Status: order.status || "-",
        "Payment Method": order.paymentMethod || "-",
        "Payment Status": order.paymentStatus || "Pending",
        "Transaction ID": order.transactionId || "-",
        "Subtotal (₹)": toNumber(order.subtotal),
        "Discount (₹)": toNumber(order.discount),
        "Taxable Amount (₹)": toNumber(order.taxableAmount),
        "Tax %": toNumber(order.taxPercentage),
        "CGST (₹)": toNumber(order.cgstAmount),
        "SGST (₹)": toNumber(order.sgstAmount),
        "Total Tax (₹)": toNumber(order.totalTaxAmount),
        "Grand Total (₹)": toNumber(order.grandTotal),
        "Paid Amount (₹)":
          String(order.paymentStatus || "")
            .trim()
            .toLowerCase() === "paid"
            ? toNumber(order.grandTotal)
            : 0,
        Instructions: order.specialInstructions || "-",
        "Rejection Reason": order.rejectionReason || "-",
        "Ordered On": order.createdAt || "-",
        "Delivered On": order.deliveredAt || "-",
      }));

      const totals = exportRows.reduce(
        (sum, row) => {
          sum.subtotal += row["Subtotal (₹)"];
          sum.discount += row["Discount (₹)"];
          sum.taxableAmount += row["Taxable Amount (₹)"];
          sum.cgst += row["CGST (₹)"];
          sum.sgst += row["SGST (₹)"];
          sum.totalTax += row["Total Tax (₹)"];
          sum.grandTotal += row["Grand Total (₹)"];
          sum.paidAmount += row["Paid Amount (₹)"];

          return sum;
        },
        {
          subtotal: 0,
          discount: 0,
          taxableAmount: 0,
          cgst: 0,
          sgst: 0,
          totalTax: 0,
          grandTotal: 0,
          paidAmount: 0,
        },
      );

      exportRows.push({
        "Order Number": "TOTAL",
        Guest: "",
        Email: "",
        Phone: "",
        Address: "",
        Items: "",
        Status: "",
        "Payment Method": "",
        "Payment Status": "",
        "Transaction ID": "",
        "Subtotal (₹)": totals.subtotal,
        "Discount (₹)": totals.discount,
        "Taxable Amount (₹)": totals.taxableAmount,
        "Tax %": 0,
        "CGST (₹)": totals.cgst,
        "SGST (₹)": totals.sgst,
        "Total Tax (₹)": totals.totalTax,
        "Grand Total (₹)": totals.grandTotal,
        "Paid Amount (₹)": totals.paidAmount,
        Instructions: "",
        "Rejection Reason": "",
        "Ordered On": "",
        "Delivered On": "",
      });

      const worksheet = XLSX.utils.json_to_sheet(exportRows);

      worksheet["!cols"] = [
        { wch: 20 },
        { wch: 22 },
        { wch: 28 },
        { wch: 16 },
        { wch: 34 },
        { wch: 45 },
        { wch: 16 },
        { wch: 18 },
        { wch: 18 },
        { wch: 24 },
        { wch: 16 },
        { wch: 16 },
        { wch: 20 },
        { wch: 10 },
        { wch: 14 },
        { wch: 14 },
        { wch: 16 },
        { wch: 18 },
        { wch: 18 },
        { wch: 34 },
        { wch: 30 },
        { wch: 22 },
        { wch: 22 },
      ];

      worksheet["!autofilter"] = {
        ref: worksheet["!ref"] || "A1:W1",
      };

      const currencyColumnIndexes = [10, 11, 12, 14, 15, 16, 17, 18];
      const dataRowCount = exportRows.length;

      for (let rowIndex = 2; rowIndex <= dataRowCount + 1; rowIndex += 1) {
        currencyColumnIndexes.forEach((columnIndex) => {
          const cellAddress = XLSX.utils.encode_cell({
            r: rowIndex - 1,
            c: columnIndex,
          });

          const cell = worksheet[cellAddress];

          if (cell) {
            cell.z = "₹#,##0.00";
          }
        });
      }

      const workbook = XLSX.utils.book_new();

      XLSX.utils.book_append_sheet(workbook, worksheet, "Food Orders");

      const rangeSuffix =
        fromDate || toDate ? `-${fromDate || "start"}-${toDate || "end"}` : "";

      XLSX.writeFile(workbook, `food-orders${rangeSuffix}-${today}.xlsx`);
    } catch (error) {
      console.error("Food orders export error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to export food orders.",
      );
    }
  };

  const handleDelete = async () => {
    if (!canDelete) {
      toast.error("You do not have permission to delete food orders.");
      return;
    }

    if (!deleteOrder) return;
    setIsDeleting(true);

    try {
      const response = await fetch(`/api/food-orders/${deleteOrder.id}`, {
        method: "DELETE",
      });

      const result = await readJson<{
        success: boolean;
        message?: string;
        error?: string;
      }>(response);

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to delete food order.");
      }

      toast.success(result.message || "Food order deleted.");
      setDeleteOrder(null);
      refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete food order.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleTransition = async (
    order: FoodOrder,
    nextStatus: FoodOrder["status"],
  ) => {
    if (!canEdit) {
      toast.error("You do not have permission to update food orders.");
      return;
    }

    setUpdatingOrderId(order.id);
    try {
      const response = await fetch(`/api/food-orders/${order.id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: nextStatus,
        }),
      });

      const result = await readJson<{
        success: boolean;
        message?: string;
        error?: string;
      }>(response);

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to update order status.");
      }

      toast.success(result.message || "Order status updated.");
      refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update order status.",
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const statCards = useMemo(
    () => [
      {
        title: "Total Orders",
        value: stats.totalOrders,
        icon: ListOrdered,
        format: "number" as const,
      },
      {
        title: "Requested",
        value: stats.requestedOrders,
        icon: ChefHat,
        format: "number" as const,
      },
      {
        title: "Pending Orders",
        value: stats.pendingOrders,
        icon: Clock3,
        format: "number" as const,
      },
      {
        title: "Total Revenue",
        value: stats.totalRevenue,
        icon: IndianRupee,
        format: "currency" as const,
      },
    ],
    [stats],
  );

  return (
    <div className="relative grid w-full min-w-0 grid-cols-1 gap-6">
      <Toaster position="top-right" reverseOrder={false} />

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#0F2C23]">
            Food Orders
          </h1>
          <div className="mt-1 flex items-center gap-2 text-sm text-gray-500">
            <Link href="/dashboard" className="hover:text-[#b89565]">
              Dashboard
            </Link>
            <span>›</span>
            <span className="font-medium text-gray-700">Food Orders</span>
          </div>
        </div>

        {canAdd && (
          <Link
            href="/dashboard/food-orders/new"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F2C23] px-5 py-2.5 text-sm font-medium text-white shadow-md hover:bg-[#1a4034] md:w-auto"
          >
            <Plus size={18} />
            New Food Order
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => (
          <div
            key={stat.title}
            className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0F2C23] text-[#b89565]">
              <stat.icon size={20} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-gray-500">
                {stat.title}
              </p>
              <h3 className="mt-1 truncate text-xl font-bold text-[#0F2C23]">
                {stat.format === "currency"
                  ? formatCurrency(stat.value)
                  : stat.value.toLocaleString("en-IN")}
              </h3>
            </div>
          </div>
        ))}
      </div>

      <FoodOrdersTable
        mode="manager"
        actorRole={actorRole}
        canEdit={canEdit}
        canDelete={canDelete}
        orders={orders}
        loading={loading}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        status={status}
        onStatusChange={(value) => {
          setStatus(value);
          setCurrentPage(1);
        }}
        paymentStatus={paymentStatus}
        onPaymentStatusChange={(value) => {
          setPaymentStatus(value);
          setCurrentPage(1);
        }}
        sortBy={sortBy}
        onSortByChange={(value) => {
          setSortBy(value);
          setCurrentPage(1);
        }}
        fromDate={fromDate}
        toDate={toDate}
        today={today}
        onFromDateChange={(value) => {
          setFromDate(value);
          setCurrentPage(1);
        }}
        onToDateChange={(value) => {
          setToDate(value);
          setCurrentPage(1);
        }}
        onClearDates={() => {
          setFromDate("");
          setToDate(today);
          setCurrentPage(1);
        }}
        pagination={pagination}
        currentPage={currentPage}
        onPreviousPage={() => setCurrentPage((value) => Math.max(value - 1, 1))}
        onNextPage={() =>
          setCurrentPage((value) => Math.min(value + 1, pagination.totalPages))
        }
        onExport={handleExport}
        onRefresh={refresh}
        onView={(order) => setViewOrderId(order.id)}
        onEdit={(order) => {
          if (!canEdit) return;

          setEditOrderId(order.id);
        }}
        onUpdatePayment={(order) => {
          if (!canAdd) {
            toast.error(
              "You do not have permission to update food-order payments.",
            );
            return;
          }

          setPaymentOrder(order);
        }}
        onDelete={setDeleteOrder}
        onTransition={handleTransition}
        updatingOrderId={updatingOrderId}
      />

      <ViewFoodOrderModal
        orderId={viewOrderId}
        onClose={() => setViewOrderId(null)}
      />

      {canEdit && (
        <EditFoodOrderModal
          orderId={editOrderId}
          onClose={() => setEditOrderId(null)}
          onSaved={() => {
            setEditOrderId(null);
            refresh();
          }}
        />
      )}

      {canAdd && (
        <UpdatePaymentFoodOrderModal
          order={paymentOrder}
          canAdd={canAdd}
          onClose={() => setPaymentOrder(null)}
          onSaved={() => {
            setPaymentOrder(null);
            refresh();
          }}
        />
      )}

      {canDelete && (
        <DeleteFoodOrderModal
          order={
            deleteOrder
              ? {
                  id: deleteOrder.id,
                  orderNumber: deleteOrder.orderNumber,
                  guestName: deleteOrder.guestName,
                }
              : null
          }
          isDeleting={isDeleting}
          onClose={() => setDeleteOrder(null)}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}