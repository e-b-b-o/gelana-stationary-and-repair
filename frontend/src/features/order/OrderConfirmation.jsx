import { useLocation, Navigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAddress } from "../user/addresses/AddressContext";
import { formatCurrency } from "../../utils/formatCurrency";
import { useLanguage } from "../../i18n/LanguageContext";

export default function OrderConfirmation() {
  const location = useLocation();
  const { addresses } = useAddress();
  const { t } = useLanguage();
  const order = location.state?.order;
  const frontendContext = location.state?.frontendContext;

  if (!order || !frontendContext) {
    return <Navigate to="/" />;
  }

  const deliveryAddress = addresses.find(
    (a) => a.id === frontendContext.delivery.addressId
  );

  return (
    <div className="w-full max-w-2xl animate-fade-in-up">
      <div className="rounded-3xl bg-secondary/75 border border-border p-3 sm:p-4 shadow-[var(--shadow-editorial)]">
        <div className="bg-card p-6 sm:p-10 rounded-2xl border border-border text-center space-y-5">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl sm:text-4xl font-bold text-primary tracking-tight">
              {t("orders.confirmed")}
            </h1>
            <p className="text-muted-foreground text-sm sm:text-base leading-relaxed max-w-md mx-auto">
              {t("orders.confirmedDesc")}{" "}
              <span className="font-semibold text-primary">
                {frontendContext.contact.email}
              </span>
            </p>
          </div>

          <div className="bg-secondary/60 rounded-2xl p-5 sm:p-6 text-left space-y-5 border border-border mt-4">
            <div className="flex justify-between items-center border-b border-border pb-4">
              <div>
                <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider">
                  {t("orders.orderNumber")}
                </p>
                <p className="text-lg font-bold font-mono text-primary mt-1">
                  ORD-{order.id}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider">
                  {t("orders.total")}
                </p>
                <p className="text-lg font-bold text-primary mt-1 tabular-nums">
                  {formatCurrency(Number(order.total_amount))}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <h3 className="text-xs text-muted-foreground font-bold uppercase tracking-wider mb-1.5">
                  {t("orders.deliveryAddress")}
                </h3>
                <p className="text-primary font-semibold text-sm">
                  {frontendContext.contact.firstName}{" "}
                  {frontendContext.contact.lastName}
                </p>
                {deliveryAddress && (
                  <p className="text-muted-foreground text-sm mt-0.5">
                    {deliveryAddress.address}, {deliveryAddress.city}
                  </p>
                )}
              </div>
              <div>
                <h3 className="text-xs text-muted-foreground font-bold uppercase tracking-wider mb-1.5">
                  {t("checkout.deliveryMethod") || "Delivery Method"}
                </h3>
                <p className="text-primary font-semibold text-sm capitalize">
                  {frontendContext.delivery.deliveryMethod}
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-center gap-3 flex-col sm:flex-row">
            <Button
              variant="outline"
              to="/orders"
              size="lg"
              className="w-full sm:w-auto sm:px-7"
            >
              {t("orders.viewOrders")}
            </Button>
            <Button to="/" size="lg" className="w-full sm:w-auto sm:px-7">
              {t("orders.continueShopping")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
