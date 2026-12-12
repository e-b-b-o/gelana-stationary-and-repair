import { useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useOrder } from "./OrderContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ORDER_STATUS_VARIANTS } from "./orderConstants";
import { SkeletonOrderCard } from "../../ui/Skeleton";
import { getImageUrl } from "../../utils/getImageUrl";
import { formatCurrency } from "../../utils/formatCurrency";
import { useLanguage } from "../../i18n/LanguageContext";

export default function OrderDetails() {
  const { id } = useParams();
  const { orders, isLoading } = useOrder();
  const { t } = useLanguage();

  const order = orders.find((o) => String(o.id) === id);

  if (isLoading && !order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 md:py-16 min-h-[75vh] space-y-4">
        <SkeletonOrderCard />
        <SkeletonOrderCard />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-4">
        <div className="rounded-3xl bg-card border border-border p-8 text-center space-y-4 shadow-[var(--shadow-editorial)]">
          <h2 className="text-2xl font-bold text-primary">
            {t("errors.pageNotFound")}
          </h2>
          <Button to="/orders">{t("common.back")}</Button>
        </div>
      </div>
    );
  }

  const items = order.items || [];
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 min-h-[75vh] space-y-6 animate-fade-in-up">
      <Button to="/orders" variant="minimal" size="sm" className="rounded-full">
        <ArrowLeft className="w-4 h-4" />
        <span>{t("common.back")}</span>
      </Button>

      <div className="bg-card rounded-3xl shadow-[var(--shadow-editorial)] border border-border p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 border-b border-border pb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-1.5 text-primary font-mono">
              {t("orders.order")} ORD-{order.id}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t("orders.placedOn")}{" "}
              {new Date(order.created_at).toLocaleDateString()} ·{" "}
              {new Date(order.created_at).toLocaleTimeString()}
            </p>
          </div>
          <div>
            <Badge
              variant={ORDER_STATUS_VARIANTS[order.status] || "secondary"}
              className="text-xs px-4 py-1.5 uppercase tracking-wider"
            >
              {order.status}
            </Badge>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-10 rounded-2xl bg-secondary/60 border border-border p-5 sm:p-6">
          <div>
            <h3 className="text-xs text-muted-foreground font-bold uppercase tracking-wider mb-2.5">
              {t("checkout.deliveryAddress")}
            </h3>
            {order.address ? (
              <div className="space-y-0.5 text-sm text-foreground">
                <p className="font-semibold">{order.address}</p>
                <p className="text-muted-foreground">
                  {[order.city, order.postal_code].filter(Boolean).join(" ")}
                </p>
                <p className="text-muted-foreground">{order.country}</p>
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">
                {t("checkout.noAddresses")}
              </p>
            )}
          </div>
          <div>
            <h3 className="text-xs text-muted-foreground font-bold uppercase tracking-wider mb-2.5">
              {t("checkout.payment") || "Payment"}
            </h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {t("checkout.demoPaymentNote")}
            </p>
          </div>
        </div>

        <div>
          <h3 className="text-xs text-muted-foreground font-bold uppercase tracking-wider mb-4 border-b border-border pb-2.5">
            {t("checkout.orderSummary")}
          </h3>
          <div className="divide-y divide-border mb-8">
            {items.map((item) => (
              <div
                key={item.product_id}
                className="flex items-center gap-4 py-3.5"
              >
                <img
                  src={getImageUrl(item.image_url, 200)}
                  alt={item.name}
                  className="w-16 h-16 object-cover rounded-xl border border-border bg-secondary/70"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm text-primary line-clamp-1">
                    {item.name}
                  </h4>
                  <p className="text-muted-foreground text-xs mt-0.5">
                    {t("cart.quantity")}: {item.quantity}
                  </p>
                </div>
                <div className="font-bold text-primary tabular-nums">
                  {formatCurrency(Number(item.price) * item.quantity)}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-border pt-6 space-y-3 max-w-sm ml-auto">
            <div className="flex justify-between text-muted-foreground text-sm font-semibold">
              <span>{t("cart.subtotal")}</span>
              <span className="tabular-nums">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-primary pt-3 border-t border-border">
              <span>{t("cart.total")}</span>
              <span className="tabular-nums">
                {formatCurrency(Number(order.total_amount))}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
