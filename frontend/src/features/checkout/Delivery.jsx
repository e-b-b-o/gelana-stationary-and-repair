import { useState, useEffect } from "react";
import { DELIVERY_OPTIONS } from "./data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { SummaryBar } from "./SummaryBar";
import { useAddress } from "../user/addresses/AddressContext";
import AddressForm from "../user/addresses/AddressForm";
import { useLanguage } from "../../i18n/LanguageContext";

export function DeliveryStep({
  data,
  onChange,
  onContinue,
  onBack,
  contactSummary,
}) {
  const [errors, setErrors] = useState({});
  const { addresses, isLoading, createAddress } = useAddress();
  const [isAdding, setIsAdding] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [addError, setAddError] = useState(null);
  const { t } = useLanguage();

  useEffect(() => {
    if (!data.addressId && addresses.length > 0) {
      const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
      onChange({ ...data, addressId: defaultAddr.id });
    }
  }, [addresses, data.addressId, onChange, data]);

  const handleContinue = () => {
    const e = {};
    if (!data.addressId) e.addressId = t("checkout.addressRequired");
    if (!data.deliveryMethod) e.deliveryMethod = t("checkout.deliveryRequired");
    setErrors(e);
    if (!Object.keys(e).length) onContinue();
  };

  const handleAddSubmit = async (formData) => {
    setIsSubmitting(true);
    setAddError(null);
    try {
      const newAddress = await createAddress(formData);
      onChange({ ...data, addressId: newAddress.id });
      setIsAdding(false);
    } catch (err) {
      setAddError(err.message || t("addressList.failedToAdd"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 mt-8">
      <SummaryBar text={contactSummary} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        {/* Left Column: Address Selection */}
        <div className="flex flex-col gap-3.5">
          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            {t("checkout.selectDeliveryAddress")}
          </label>

          {isLoading && (
            <p className="text-sm text-muted-foreground">
              {t("delivery.loadingAddresses")}
            </p>
          )}

          {!isLoading && addresses.length === 0 && !isAdding && (
            <Alert variant="warning">{t("checkout.noAddresses")}</Alert>
          )}

          {!isLoading &&
            addresses.map((addr) => {
              const selected = data.addressId === addr.id;
              return (
                <div
                  key={addr.id}
                  onClick={() => onChange({ ...data, addressId: addr.id })}
                  className={`cursor-pointer border rounded-2xl p-4 transition-all duration-200 ${
                    selected
                      ? "border-brand-accent-dark bg-brand-accent-soft/40 ring-1 ring-brand-accent-dark"
                      : "border-border bg-card hover:border-border-strong"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-primary capitalize">
                        {addr.title || t("checkout.address")}
                      </h4>
                      {addr.isDefault && (
                        <Badge variant="accent" className="text-[10px] uppercase tracking-wider">
                          {t("common.default")}
                        </Badge>
                      )}
                    </div>
                    <div
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        selected
                          ? "border-brand-accent-dark"
                          : "border-border-strong"
                      }`}
                    >
                      {selected && (
                        <div className="w-2 h-2 bg-brand-accent-dark rounded-full" />
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {addr.address}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {addr.city}, {addr.country}
                  </p>
                </div>
              );
            })}

          {errors.addressId && (
            <span className="text-xs text-destructive font-medium">
              {errors.addressId}
            </span>
          )}

          {!isAdding ? (
            <button
              type="button"
              onClick={() => setIsAdding(true)}
              className="text-brand-accent-ink text-sm font-bold flex items-center gap-1 mt-1 hover:underline w-fit cursor-pointer"
            >
              {t("checkout.addNewAddressBtn")}
            </button>
          ) : (
            <div className="mt-2 space-y-3">
              {addError && <Alert variant="destructive">{addError}</Alert>}
              <AddressForm
                onSubmit={handleAddSubmit}
                onCancel={() => setIsAdding(false)}
                isSubmitting={isSubmitting}
              />
            </div>
          )}
        </div>

        {/* Right Column: Delivery Options */}
        <div className="flex flex-col gap-3.5">
          <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            {t("checkout.deliveryMethod")}
          </label>
          <div className="flex flex-col gap-3">
            {DELIVERY_OPTIONS.map((opt) => {
              const selected = data.deliveryMethod === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onChange({ ...data, deliveryMethod: opt.id })
                  }
                  className={`flex items-center gap-4 w-full rounded-2xl border p-4 text-left transition-all duration-200 cursor-pointer ${
                    selected
                      ? "border-brand-accent-dark bg-brand-accent-soft/40 ring-1 ring-brand-accent-dark"
                      : errors.deliveryMethod
                      ? "border-destructive bg-card"
                      : "border-border bg-card hover:border-border-strong"
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      selected
                        ? "border-brand-accent-dark"
                        : "border-border-strong"
                    }`}
                  >
                    {selected && (
                      <div className="w-2.5 h-2.5 rounded-full bg-brand-accent-dark" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-primary">
                      {t(opt.labelKey)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {t(opt.descKey)}
                    </p>
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-primary text-right shrink-0">
                    {t(opt.priceKey)}
                  </span>
                </button>
              );
            })}
          </div>
          {errors.deliveryMethod && (
            <span className="text-xs text-destructive font-medium">
              {errors.deliveryMethod}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row-reverse gap-3 mt-4">
        <Button onClick={handleContinue} className="sm:flex-1" size="lg">
          {t("checkout.continueToPayment")}
        </Button>
        <Button onClick={onBack} variant="outline" size="lg">
          {t("checkout.backToContact")}
        </Button>
      </div>
    </div>
  );
}
