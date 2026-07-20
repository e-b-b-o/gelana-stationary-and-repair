import { useParams, Link } from "react-router-dom";
import { useOrder } from "./OrderContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ORDER_STATUS_VARIANTS } from "./Orders";
import { SkeletonOrderCard } from "../../ui/Skeleton";
import { getImageUrl } from "../../utils/getImageUrl";
import { formatCurrency } from "../../utils/formatCurrency";
import { useLanguage } from "../../i18n/LanguageContext";

export default function OrderDetails() {
  const { id } = useParams();
  const { orders, isLoading } = useOrder();
  const { t } = useLanguage();

  // Route params are strings; backend ids are numbers
  const order = orders.find((o) => String(o.id) === id);

  if (isLoading && !order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 md:py-16 min-h-screen space-y-4">
        <SkeletonOrderCard />
        <SkeletonOrderCard />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-[calc(100vh-60px)] flex flex-col items-center justify-center p-4">
        <h2 className="text-2xl font-bold mb-4 text-center">{t("errors.pageNotFound")}</h2>
        <Button to="/orders">{t("common.back")}</Button>
      </div>
    );
  }

  const items = order.items || [];
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 md:py-16 min-h-screen">
      <Link
        to="/orders"
        className="text-sm font-bold text-gray-500 hover:text-black mb-6 inline-block"
      >
        &larr; {t("common.back")}
      </Link>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 md:p-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 border-b border-gray-100 pb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold mb-2 text-primary">
              {t("orders.order")} ORD-{order.id}
            </h1>
            <p className="text-sm text-gray-500">
              {t("orders.placedOn")} {new Date(order.created_at).toLocaleDateString()} at{" "}
              {new Date(order.created_at).toLocaleTimeString()}
            </p>
          </div>
          <div>
            <Badge
              variant={ORDER_STATUS_VARIANTS[order.status] || "secondary"}
              className="text-sm px-4 py-1.5 uppercase tracking-wider"
            >
              {order.status}
            </Badge>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-10 mb-10">
          <div>
            <h3 className="text-sm text-gray-400 font-bold uppercase tracking-wider mb-4">
              {t("checkout.deliveryAddress")}
            </h3>
            {order.address ? (
              <>
                <p className="text-gray-600">{order.address}</p>
                <p className="text-gray-600">
                  {[order.city, order.postal_code].filter(Boolean).join(" ")}
                </p>
                <p className="text-gray-600">{order.country}</p>
              </>
            ) : (
              <p className="text-gray-500 text-sm">
                {t("checkout.noAddresses")}
              </p>
            )}
          </div>
          <div>
            <h3 className="text-sm text-gray-400 font-bold uppercase tracking-wider mb-4">
              {t("checkout.payment") || "Payment"}
            </h3>
            <p className="text-gray-600 text-sm">
              Demo checkout — no charge recorded.
            </p>
          </div>
        </div>

        <div>
          <h3 className="text-sm text-gray-400 font-bold uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
            {t("checkout.orderSummary")}
          </h3>
          <div className="space-y-4 mb-8">
            {items.map((item) => (
              <div
                key={item.product_id}
                className="flex items-center gap-4 py-2"
              >
                <img
                  src={getImageUrl(item.image_url, 200)}
                  alt={item.name}
                  className="w-16 h-16 object-cover rounded bg-gray-50"
                />
                <div className="flex-1">
                  <h4 className="font-bold text-sm line-clamp-1">
                    {item.name}
                  </h4>
                  <p className="text-gray-500 text-sm">{t("cart.quantity")}: {item.quantity}</p>
                </div>
                <div className="font-bold">
                  {formatCurrency(Number(item.price) * item.quantity)}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-100 pt-6 space-y-3 max-w-sm ml-auto">
            <div className="flex justify-between text-gray-500 text-sm font-bold">
              <span>{t("cart.subtotal")}</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-lg font-extrabold pt-3 border-t border-gray-100">
              <span>{t("cart.total")}</span>
              <span>{formatCurrency(Number(order.total_amount))}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
