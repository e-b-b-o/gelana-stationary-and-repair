import { useOrder } from "./OrderContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, ArrowUpRight } from "lucide-react";
import EmptyState from "../../ui/EmptyState";
import { SkeletonOrderCard } from "../../ui/Skeleton";
import { formatCurrency } from "../../utils/formatCurrency";
import { useLanguage } from "../../i18n/LanguageContext";
import { SectionHeading } from "@/components/ui/section-heading";
import { ORDER_STATUS_VARIANTS } from "./orderConstants";

export default function Orders() {
  const { orders, isLoading } = useOrder();
  const { t } = useLanguage();

  if (!isLoading && (!orders || orders.length === 0)) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title={t("orders.empty")}
        description={t("orders.emptyDesc")}
        actionText={t("wishlist.browsProducts") || "Browse Products"}
        actionTo="/products"
      />
    );
  }

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 min-h-[75vh] space-y-8 animate-fade-in-up">
      <SectionHeading
        eyebrow={t("auth.myOrders")}
        title={t("orders.title")}
        subtitle={t("orders.emptyDesc")}
      />

      <div className="space-y-4">
        {isLoading
          ? [...Array(3)].map((_, i) => <SkeletonOrderCard key={i} />)
          : orders.map((order) => (
              <div
                key={order.id}
                className="bg-card rounded-2xl border border-border p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[var(--shadow-editorial)] hover:border-border-strong transition-all duration-200"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-bold text-base sm:text-lg text-primary font-mono">
                      ORD-{order.id}
                    </span>
                    <Badge
                      variant={ORDER_STATUS_VARIANTS[order.status] || "secondary"}
                      className="uppercase tracking-wider"
                    >
                      {order.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {t("orders.placedOn")}{" "}
                    {new Date(order.created_at).toLocaleDateString()}
                  </p>
                  <div className="text-sm font-semibold text-primary tabular-nums">
                    {order.items?.length || 0}{" "}
                    {(order.items?.length || 0) !== 1
                      ? t("cart.items")
                      : t("cart.item")}{" "}
                    · {formatCurrency(Number(order.total_amount))}
                  </div>
                </div>
                <div>
                  <Button to={`/order/${order.id}`} variant="outline" size="sm">
                    <span>{t("orders.viewDetails")}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
      </div>
    </section>
  );
}
