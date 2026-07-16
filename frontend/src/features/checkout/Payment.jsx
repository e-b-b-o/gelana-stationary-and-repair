import { useState } from "react";
import { validatePayment } from "../../utils/Validator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { SummaryBar } from "./SummaryBar";
import Spinner from "../../ui/Spinner";
import { Info } from "lucide-react";

/* ══════════════════════════════════════════
   STEP 3 — PAYMENT
══════════════════════════════════════════ */
export function PaymentStep({
  data,
  onChange,
  onPlace,
  onBack,
  deliverySummary,
  isProcessing,
  orderError,
}) {
  const [errors, setErrors] = useState({});

  const set = (field) => (e) => onChange({ ...data, [field]: e.target.value });

  const formatCard = (e) => {
    let v = e.target.value.replace(/\D/g, "").slice(0, 16);
    v = v.replace(/(.{4})/g, "$1 ").trim();
    onChange({ ...data, cardNumber: v });
  };

  const formatExpiry = (e) => {
    let v = e.target.value.replace(/\D/g, "").slice(0, 4);
    if (v.length > 2) v = v.slice(0, 2) + "/" + v.slice(2);
    onChange({ ...data, expiry: v });
  };

  const formatCVV = (e) => {
    onChange({ ...data, cvv: e.target.value.replace(/\D/g, "").slice(0, 4) });
  };

  const handlePlace = () => {
    const e = validatePayment(data);
    setErrors(e);
    if (!Object.keys(e).length) onPlace();
  };

  return (
    <div className="flex flex-col gap-5 mt-8">
      <SummaryBar text={deliverySummary} />

      <Alert variant="muted">
        <Info className="mt-0.5" />
        <span>
          Demo payment — card details are not sent or charged. Your order is
          recorded without a payment transaction.
        </span>
      </Alert>

      <Field label="Name on Card" htmlFor="payment-card-name" error={errors.cardName}>
        <Input
          id="payment-card-name"
          value={data.cardName}
          onChange={set("cardName")}
          placeholder="John Doe"
          aria-invalid={!!errors.cardName}
        />
      </Field>

      <Field label="Card Number" htmlFor="payment-card-number" error={errors.cardNumber}>
        <div className="relative">
          <Input
            id="payment-card-number"
            value={data.cardNumber}
            onChange={formatCard}
            placeholder="1234 5678 9012 3456"
            maxLength={19}
            aria-invalid={!!errors.cardNumber}
            className="pr-24"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1">
            <div className="w-8 h-5 bg-gray-100 rounded flex items-center justify-center text-[8px] font-bold text-blue-800 border border-gray-200">
              VISA
            </div>
            <div className="w-8 h-5 bg-gray-100 rounded flex items-center justify-center text-[8px] font-bold text-red-600 border border-gray-200">
              MC
            </div>
          </div>
        </div>
      </Field>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Expiry Date" htmlFor="payment-expiry" error={errors.expiry}>
          <Input
            id="payment-expiry"
            value={data.expiry}
            onChange={formatExpiry}
            placeholder="MM/YY"
            maxLength={5}
            aria-invalid={!!errors.expiry}
          />
        </Field>
        <Field label="CVV" htmlFor="payment-cvv" error={errors.cvv}>
          <Input
            id="payment-cvv"
            value={data.cvv}
            onChange={formatCVV}
            placeholder="123"
            maxLength={4}
            aria-invalid={!!errors.cvv}
          />
        </Field>
      </div>

      <label className="flex items-center gap-3 cursor-pointer select-none mt-2">
        <Checkbox
          checked={data.sameAddress}
          onChange={(e) => onChange({ ...data, sameAddress: e.target.checked })}
        />
        <span className="text-sm text-gray-600 font-medium">
          Billing address same as delivery
        </span>
      </label>

      <div className="flex flex-col gap-3 mt-4">
        {orderError && <Alert variant="destructive">{orderError}</Alert>}
        <Button
          onClick={handlePlace}
          className="w-full"
          size="lg"
          disabled={isProcessing}
        >
          {isProcessing && <Spinner size="sm" />}
          {isProcessing ? "Processing..." : "Place Order (Demo)"}
        </Button>
        <Button
          onClick={onBack}
          variant="outline"
          className="w-full"
          disabled={isProcessing}
        >
          Back to Delivery
        </Button>
      </div>
    </div>
  );
}
