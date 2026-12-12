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
  pending: "warning",
  processing: "accent",
  shipped: "info",
  delivered: "success",
  cancelled: "destructive",
};

const STATUS_KEYS = {
  pending: "orders.pending",
  processing: "orders.processing",
  shipped: "orders.shipped",
  delivered: "orders.delivered",
  cancelled: "orders.cancelled",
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
    <TableRow>
      <TableCell className="font-bold font-mono text-primary">
        ORD-{String(order.id).padStart(4, "0")}
      </TableCell>
      <TableCell>
        <p className="font-semibold text-primary">
          {order.firstName} {order.lastName}
        </p>
        <p className="text-xs text-muted-foreground">{order.email}</p>
      </TableCell>
      <TableCell className="text-muted-foreground">
        {new Date(order.createdAt).toLocaleDateString()}
      </TableCell>
      <TableCell className="tabular-nums">{order.itemCount}</TableCell>
      <TableCell className="font-bold tabular-nums">
        {formatCurrency(Number(order.totalAmount))}
      </TableCell>
      <TableCell>
        <Badge variant={STATUS_VARIANTS[order.status] || "secondary"}>
          {STATUS_KEYS[order.status]
            ? t(STATUS_KEYS[order.status])
            : order.status}
        </Badge>
      </TableCell>
      <TableCell className="text-right">
        <Select
          value={order.status}
          onValueChange={handleChange}
          disabled={isSaving}
        >
          <SelectTrigger className="h-9 w-36 ml-auto rounded-full">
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
          prev.map((o) =>
            o.id === id ? { ...o, status: response.data.status } : o
          )
        );
      }
    } catch {
      setActionError(
        `${t("adminExtra.failedToUpdateOrder")} ORD-${String(id).padStart(
          4,
          "0"
        )}`
      );
    }
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary">
            {t("admin.orders")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t("adminExtra.manageOrders")}
          </p>
        </div>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48 rounded-full">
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

      {actionError && (
        <Alert variant="destructive">
          <AlertDescription className="flex-1">{actionError}</AlertDescription>
          <button
            onClick={() => setActionError(null)}
            aria-label={t("adminExtra.dismiss")}
            className="shrink-0 hover:opacity-70 cursor-pointer"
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
        <div className="bg-card rounded-2xl border border-border shadow-2xs px-6 py-16 text-center text-muted-foreground">
          {t("adminExtra.noOrdersFound")}
          {statusFilter !== "all"
            ? ` ${t("adminExtra.withStatus")} "${t(STATUS_KEYS[statusFilter])}"`
            : ""}
          .
        </div>
      ) : (
        <div className="bg-card rounded-2xl border border-border shadow-[var(--shadow-editorial)] overflow-hidden">
          <div className="overflow-x-auto">
            <Table className="whitespace-nowrap">
              <TableHeader>
                <TableRow>
                  <TableHead>{t("adminExtra.orderId")}</TableHead>
                  <TableHead>{t("adminExtra.customer")}</TableHead>
                  <TableHead>{t("adminExtra.date")}</TableHead>
                  <TableHead>{t("adminExtra.items")}</TableHead>
                  <TableHead>{t("adminExtra.total")}</TableHead>
                  <TableHead>{t("adminExtra.status")}</TableHead>
                  <TableHead className="text-right">
                    {t("adminExtra.updateStatusCol")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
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
