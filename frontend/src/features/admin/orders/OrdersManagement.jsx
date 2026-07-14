import { useState, useEffect } from "react";
import { orderService } from "../../order/orderService";
import { formatCurrency } from "../../../utils/formatCurrency";
import Spinner from "../../../ui/Spinner";

const STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];

const STATUS_STYLES = {
  pending:    "bg-yellow-100 text-yellow-700",
  processing: "bg-blue-100 text-blue-700",
  shipped:    "bg-purple-100 text-purple-700",
  delivered:  "bg-green-100 text-green-700",
  cancelled:  "bg-red-100 text-red-700",
};

const STATUS_LABELS = {
  pending:    "Pending",
  processing: "Processing",
  shipped:    "Shipped",
  delivered:  "Delivered",
  cancelled:  "Cancelled",
};

function OrderRow({ order, onStatusChange }) {
  const [isSaving, setIsSaving] = useState(false);

  async function handleChange(e) {
    setIsSaving(true);
    try {
      await onStatusChange(order.id, e.target.value);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <tr className="hover:bg-gray-50 transition-colors">
      <td className="px-6 py-4 font-bold text-primary">
        ORD-{String(order.id).padStart(4, "0")}
      </td>
      <td className="px-6 py-4">
        <p className="font-medium">
          {order.firstName} {order.lastName}
        </p>
        <p className="text-xs text-muted">{order.email}</p>
      </td>
      <td className="px-6 py-4 text-gray-500">
        {new Date(order.createdAt).toLocaleDateString()}
      </td>
      <td className="px-6 py-4">{order.itemCount}</td>
      <td className="px-6 py-4 font-extrabold">
        {formatCurrency(Number(order.totalAmount))}
      </td>
      <td className="px-6 py-4">
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
            STATUS_STYLES[order.status] || "bg-gray-100 text-gray-700"
          }`}
        >
          {STATUS_LABELS[order.status] || order.status}
        </span>
      </td>
      <td className="px-6 py-4 text-right">
        <select
          value={order.status}
          onChange={handleChange}
          disabled={isSaving}
          className="h-9 border border-gray-300 px-2 rounded-md text-sm bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all disabled:opacity-50"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </td>
    </tr>
  );
}

export default function OrdersManagement() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchOrders() {
      setIsLoading(true);
      setError(null);
      try {
        const response = await orderService.adminGetOrders(statusFilter || null);
        if (response.status === "success") {
          setOrders(response.data);
        }
      } catch (err) {
        setError("Failed to load orders");
      } finally {
        setIsLoading(false);
      }
    }

    fetchOrders();
  }, [statusFilter]);

  async function handleStatusChange(id, status) {
    try {
      const response = await orderService.adminUpdateOrderStatus(id, status);
      if (response.status === "success") {
        setOrders((prev) =>
          prev.map((o) => (o.id === id ? { ...o, status: response.data.status } : o))
        );
      }
    } catch (err) {
      setError("Failed to update order status");
    }
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-primary">Orders</h1>
          <p className="text-muted">Track and manage customer orders.</p>
        </div>

        {/* Status filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 border border-gray-300 px-3 rounded-md text-sm bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all w-full sm:w-48"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-xl px-5 py-4 text-red-700 font-medium">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-6 py-16 text-center text-muted">
          No orders found{statusFilter ? ` with status "${STATUS_LABELS[statusFilter]}"` : ""}.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-gray-50 text-gray-600 font-semibold border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4">Order ID</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Items</th>
                  <th className="px-6 py-4">Total</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((order) => (
                  <OrderRow
                    key={order.id}
                    order={order}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
