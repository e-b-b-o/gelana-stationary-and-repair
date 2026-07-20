import { useState, useEffect } from "react";
import { orderService } from "../../order/orderService";
import { formatCurrency } from "../../../utils/formatCurrency";
import Spinner from "../../../ui/Spinner";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { X } from "lucide-react";
import { useLanguage } from "../../../i18n/LanguageContext";

const STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];

const STATUS_VARIANTS = {
  pending:    "warning",
  processing: "info",
  shipped:    "info",
  delivered:  "success",
  cancelled:  "destructive",
};

const STATUS_KEYS = {
  pending:    "orders.pending",
  processing: "orders.processing",
  shipped:    "orders.shipped",
  delivered:  "orders.delivered",
  cancelled:  "orders.cancelled",
};

function OrderRow({ order, onStatusChange }) {
  const [isSaving, setIsSaving] = useState(false);
  const { t } = useLanguage();

  async function handleChange(value) {
    if (value === order.status) return;
    setIsSaving(true);
    try {
      await onStatusChange(order.id, value);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <TableRow className="hover:bg-gray-50">
      <TableCell className="px-6 py-4 font-bold text-primary">
        ORD-{String(order.id).padStart(4, "0")}
      </TableCell>
      <TableCell className="px-6 py-4">
        <p className="font-medium">
          {order.firstName} {order.lastName}
        </p>
        <p className="text-xs text-muted-foreground">{order.email}</p>
      </TableCell>
      <TableCell className="px-6 py-4 text-gray-500">
        {new Date(order.createdAt).toLocaleDateString()}
      </TableCell>
      <TableCell className="px-6 py-4">{order.itemCount}</TableCell>
      <TableCell className="px-6 py-4 font-extrabold">
        {formatCurrency(Number(order.totalAmount))}
      </TableCell>
      <TableCell className="px-6 py-4">
        <Badge variant={STATUS_VARIANTS[order.status] || "secondary"}>
          {STATUS_KEYS[order.status] ? t(STATUS_KEYS[order.status]) : order.status}
        </Badge>
      </TableCell>
      <TableCell className="px-6 py-4 text-right">
        <Select
          value={order.status}
          onValueChange={handleChange}
          disabled={isSaving}
        >
          <SelectTrigger className="h-9 w-36 ml-auto">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {t(STATUS_KEYS[s])}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </TableCell>
    </TableRow>
  );
}

export default function OrdersManagement() {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  // loadError replaces the table; actionError shows above it (dismissible)
  const [loadError, setLoadError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const { t } = useLanguage();

  useEffect(() => {
    async function fetchOrders() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const response = await orderService.adminGetOrders(
          statusFilter === "all" ? null : statusFilter
        );
        if (response.status === "success") {
          setOrders(response.data);
        }
      } catch {
        setLoadError(t("adminExtra.failedToLoadOrders"));
      } finally {
        setIsLoading(false);
      }
    }

    fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  async function handleStatusChange(id, status) {
    setActionError(null);
    try {
      const response = await orderService.adminUpdateOrderStatus(id, status);
      if (response.status === "success") {
        setOrders((prev) =>
          prev.map((o) => (o.id === id ? { ...o, status: response.data.status } : o))
        );
      }
    } catch {
      setActionError(
        `${t("adminExtra.failedToUpdateOrder")} ORD-${String(id).padStart(4, "0")}`
      );
    }
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-primary">{t("admin.orders")}</h1>
          <p className="text-muted-foreground">{t("adminExtra.manageOrders")}</p>
        </div>

        {/* Status filter */}
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("admin.allStatuses")}</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {t(STATUS_KEYS[s])}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* ACTION ERROR (dismissible, table stays visible) */}
      {actionError && (
        <Alert variant="destructive">
          <AlertDescription className="flex-1">{actionError}</AlertDescription>
          <button
            onClick={() => setActionError(null)}
            aria-label={t("adminExtra.dismiss")}
            className="shrink-0 hover:opacity-70"
          >
            <X className="w-4 h-4" />
          </button>
        </Alert>
      )}

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : loadError ? (
        <Alert variant="destructive">
          <AlertDescription>{loadError}</AlertDescription>
        </Alert>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm px-6 py-16 text-center text-muted-foreground">
          {t("adminExtra.noOrdersFound")}{statusFilter !== "all" ? ` ${t("adminExtra.withStatus")} "${t(STATUS_KEYS[statusFilter])}"` : ""}.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <Table className="whitespace-nowrap">
            <TableHeader className="bg-gray-50 border-b border-gray-200">
              <TableRow>
                <TableHead className="px-6 py-4">{t("adminExtra.orderId")}</TableHead>
                <TableHead className="px-6 py-4">{t("adminExtra.customer")}</TableHead>
                <TableHead className="px-6 py-4">{t("adminExtra.date")}</TableHead>
                <TableHead className="px-6 py-4">{t("adminExtra.items")}</TableHead>
                <TableHead className="px-6 py-4">{t("adminExtra.total")}</TableHead>
                <TableHead className="px-6 py-4">{t("adminExtra.status")}</TableHead>
                <TableHead className="px-6 py-4 text-right">{t("adminExtra.updateStatusCol")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-gray-100">
              {orders.map((order) => (
                <OrderRow
                  key={order.id}
                  order={order}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </TableBody>
          </Table>
          </div>
        </div>
      )}
    </div>
  );
}
