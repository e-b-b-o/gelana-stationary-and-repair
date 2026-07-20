import { useLocation, Navigate } from "react-router-dom";
import { CheckCircle } from "lucide-react";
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
    <div className="w-full animate-fade-in-up">
      <div className="bg-white p-6 sm:p-8 rounded-xl shadow-sm border border-gray-100 max-w-lg mx-auto w-full text-center space-y-4">
        <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />
        <h1 className="text-2xl sm:text-3xl font-extrabold text-primary tracking-tight">
          {t("orders.confirmed")}
        </h1>
        <p className="text-gray-500 text-sm leading-relaxed">
          {t("orders.confirmedDesc")}{" "}
          <span className="font-semibold text-gray-800">
            {frontendContext.contact.email}
          </span>
        </p>

        <div className="bg-gray-50 rounded-lg p-4 sm:p-5 text-left space-y-4 border border-gray-100 mt-6">
          <div className="flex justify-between items-center border-b border-gray-200 pb-4">
            <div>
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                {t("orders.orderNumber")}
              </p>
              <p className="text-base font-extrabold text-primary mt-1">
                ORD-{order.id}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                {t("orders.total")}
              </p>
              <p className="text-base font-extrabold text-primary mt-1">
                {formatCurrency(Number(order.total_amount))}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2">
                {t("orders.deliveryAddress")}
              </h3>
              <p className="text-primary font-semibold text-sm">
                {frontendContext.contact.firstName}{" "}
                {frontendContext.contact.lastName}
              </p>
              {deliveryAddress && (
                <p className="text-gray-500 text-sm mt-1">
                  {deliveryAddress.address}, {deliveryAddress.city}
                </p>
              )}
            </div>
            <div>
              <h3 className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2">
                {t("checkout.deliveryMethod") || "Delivery Method"}
              </h3>
              <p className="text-primary font-semibold text-sm capitalize">
                {frontendContext.delivery.deliveryMethod}
              </p>
            </div>
          </div>
        </div>

        <div className="pt-6 flex justify-center gap-3 flex-col sm:flex-row">
          <Button
            variant="outline"
            to="/orders"
            className="w-full sm:w-auto sm:px-8"
          >
            {t("orders.viewOrders")}
          </Button>
          <Button to="/" className="w-full sm:w-auto sm:px-8">
            {t("orders.continueShopping")}
          </Button>
        </div>
      </div>
    </div>
  );
}
