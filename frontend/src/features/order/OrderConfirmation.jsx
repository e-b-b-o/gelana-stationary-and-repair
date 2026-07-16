import { useLocation, Navigate } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAddress } from "../user/addresses/AddressContext";
import { formatCurrency } from "../../utils/formatCurrency";

export default function OrderConfirmation() {
  const location = useLocation();
  const { addresses } = useAddress();
  const order = location.state?.order;
  const frontendContext = location.state?.frontendContext;

  if (!order || !frontendContext) {
    return <Navigate to="/" />;
  }

  const deliveryAddress = addresses.find(
    (a) => a.id === frontendContext.delivery.addressId
  );

  return (
    <div className="flex-1 bg-gray-50 flex flex-col items-center justify-center px-4 py-6 min-h-[calc(100vh-60px)] animate-fade-in-up">
      <div className="bg-white p-4 sm:p-5 rounded-xl shadow-sm border border-gray-100 max-w-lg w-full text-center space-y-2.5">
        <CheckCircle className="w-10 h-10 text-green-500 mx-auto" />
        <h1 className="text-xl sm:text-2xl font-extrabold text-primary tracking-tight">
          Order Confirmed!
        </h1>
        <p className="text-gray-500 text-xs sm:text-sm leading-relaxed">
          Thank you for your order. Confirmation sent to{" "}
          <span className="font-semibold text-gray-800">
            {frontendContext.contact.email}
          </span>
        </p>

        <div className="bg-gray-50 rounded-lg p-3 sm:p-4 text-left space-y-3 border border-gray-100">
          <div className="flex justify-between items-center border-b border-gray-200 pb-3">
            <div>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                Order Number
              </p>
              <p className="text-sm font-extrabold text-primary">
                ORD-{order.id}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                Total Paid
              </p>
              <p className="text-sm font-extrabold text-primary">
                {formatCurrency(Number(order.total_amount))}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <h3 className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">
                Delivery Address
              </h3>
              <p className="text-primary font-semibold text-sm">
                {frontendContext.contact.firstName}{" "}
                {frontendContext.contact.lastName}
              </p>
              {deliveryAddress && (
                <p className="text-gray-500 text-xs">
                  {deliveryAddress.address}, {deliveryAddress.city}
                </p>
              )}
            </div>
            <div>
              <h3 className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">
                Delivery Method
              </h3>
              <p className="text-primary font-semibold text-sm capitalize">
                {frontendContext.delivery.deliveryMethod}
              </p>
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-center gap-2.5 flex-col sm:flex-row">
          <Button
            variant="outline"
            to="/orders"
            size="sm"
            className="w-full sm:w-auto sm:px-8"
          >
            View Orders
          </Button>
          <Button to="/" size="sm" className="w-full sm:w-auto sm:px-8">
            Continue Shopping
          </Button>
        </div>
      </div>
    </div>
  );
}
