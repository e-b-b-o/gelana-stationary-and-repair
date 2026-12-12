import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useCart } from "../cart/CartContext";
import { useOrder } from "../order/OrderContext";
import { DELIVERY_OPTIONS } from "./data";
import { Stepper } from "./Stepper";
import { ContactStep } from "./Contact";
import { DeliveryStep } from "./Delivery";
import { PaymentStep } from "./Payment";
import { useLanguage } from "../../i18n/LanguageContext";

const INIT_CONTACT = {
  firstName: "",
  lastName: "",
  phoneCode: "+251",
  phone: "",
  email: "",
};
const INIT_DELIVERY = {
  addressId: "",
  deliveryMethod: "",
  notes: "",
};
const INIT_PAYMENT = {
  cardName: "",
  cardNumber: "",
  expiry: "",
  cvv: "",
  sameAddress: true,
};

export default function Checkout() {
  const navigate = useNavigate();
  const { cartItems, clear } = useCart();
  const { createOrder } = useOrder();
  const { t } = useLanguage();

  const [step, setStep] = useState(1);
  const [contact, setContact] = useState(INIT_CONTACT);
  const [delivery, setDelivery] = useState(INIT_DELIVERY);
  const [payment, setPayment] = useState(INIT_PAYMENT);
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderError, setOrderError] = useState(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const contactSummary = contact.firstName
    ? `${contact.firstName} ${contact.lastName} · ${contact.phoneCode} ${contact.phone} · ${contact.email}`
    : null;

  const deliverySummary = delivery.addressId
    ? `${t("delivery.selectedAddress")} · ${(() => {
        const opt = DELIVERY_OPTIONS.find(
          (d) => d.id === delivery.deliveryMethod
        );
        return opt ? t(opt.labelKey) : "";
      })()}`
    : null;

  const handlePlace = useCallback(async () => {
    setIsProcessing(true);
    setOrderError(null);
    try {
      const payload = {
        addressId: delivery.addressId,
      };

      const newOrder = await createOrder(payload);

      clear();

      navigate("/order/confirmation", {
        state: {
          order: newOrder,
          frontendContext: { contact, delivery },
        },
        replace: true,
      });
    } catch (err) {
      setOrderError(
        err.response?.data?.message ||
          err.message ||
          t("checkout.failedToPlace")
      );
    } finally {
      setIsProcessing(false);
    }
  }, [delivery, contact, clear, navigate, createOrder, t]);

  const handleCancel = () => {
    setShowCancelConfirm(true);
  };

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center p-4">
        <div className="rounded-2xl bg-card border border-border p-8 text-center space-y-4">
          <h2 className="text-2xl font-bold text-primary">{t("cart.empty")}</h2>
          <Button to="/products">{t("cart.continueShopping")}</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl bg-card rounded-2xl border border-border p-6 sm:p-8 md:p-10 animate-fade-in-up">
      <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-primary text-center mb-8">
        {t("checkout.title")}
      </h1>

      <Stepper current={step} />

      {step === 1 && (
        <ContactStep
          data={contact}
          onChange={setContact}
          onContinue={() => setStep(2)}
          onCancel={handleCancel}
        />
      )}
      {step === 2 && (
        <DeliveryStep
          data={delivery}
          onChange={setDelivery}
          onContinue={() => setStep(3)}
          onBack={() => setStep(1)}
          contactSummary={contactSummary}
        />
      )}
      {step === 3 && (
        <PaymentStep
          data={payment}
          onChange={setPayment}
          onPlace={handlePlace}
          onBack={() => setStep(2)}
          deliverySummary={deliverySummary}
          isProcessing={isProcessing}
          orderError={orderError}
        />
      )}

      <ConfirmDialog
        open={showCancelConfirm}
        onOpenChange={setShowCancelConfirm}
        title={t("checkout.cancelCheckoutTitle")}
        description={t("checkout.cancelCheckoutDesc")}
        confirmLabel={t("common.yes")}
        cancelLabel={t("common.cancel")}
        onConfirm={() => navigate("/cart")}
      />
    </div>
  );
}
