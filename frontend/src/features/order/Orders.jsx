import { useOrder } from "./OrderContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag } from "lucide-react";
import EmptyState from "../../ui/EmptyState";
import { SkeletonOrderCard } from "../../ui/Skeleton";
import { formatCurrency } from "../../utils/formatCurrency";
import { useLanguage } from "../../i18n/LanguageContext";

export const ORDER_STATUS_VARIANTS = {
  pending: "warning",
  processing: "info",
  shipped: "info",
  delivered: "success",
  cancelled: "destructive",
};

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 min-h-screen animate-fade-in-up">
      <div className="space-y-1 mb-8">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-primary">{t("orders.title")}</h1>
        <p className="text-sm text-gray-500">{t("orders.subtitle") || "Track and manage your purchase history."}</p>
      </div>
      <div className="space-y-4">
        {isLoading
          ? [...Array(3)].map((_, i) => <SkeletonOrderCard key={i} />)
          : orders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-md transition-shadow duration-200"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="font-extrabold text-base sm:text-lg">
                      ORD-{order.id}
                    </span>
                    <Badge
                      variant={ORDER_STATUS_VARIANTS[order.status] || "secondary"}
                      className="uppercase tracking-wider"
                    >
                      {order.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-500">
                    {t("orders.placedOn")} {new Date(order.created_at).toLocaleDateString()}
                  </p>
                  <div className="text-sm font-bold text-gray-700">
                    {order.items?.length || 0} {(order.items?.length || 0) !== 1 ? t("cart.items") : t("cart.item")} • {formatCurrency(Number(order.total_amount))}
                  </div>
                </div>
                <div>
                  <Button to={`/order/${order.id}`} variant="outline" size="sm">
                    {t("orders.viewDetails")}
                  </Button>
                </div>
              </div>
            ))}
      </div>
    </div>
  );
}
