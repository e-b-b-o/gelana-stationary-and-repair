import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { useLanguage } from "../../../i18n/LanguageContext";

function AddressForm({ initialData = null, onSubmit, onCancel, isSubmitting }) {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    title: initialData?.title || "Home",
    country: initialData?.country || "",
    city: initialData?.city || "",
    address: initialData?.address || "",
    postalCode: initialData?.postalCode || "",
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!formData.country || !formData.city || !formData.address) {
      setError(t("addressForm.requiredFields"));
      return;
    }

    onSubmit(formData);
  };

  return (
    <div className="bg-secondary/60 p-5 sm:p-6 rounded-2xl border border-border mt-2 mb-4">
      <h4 className="text-base sm:text-lg font-bold text-primary mb-4">
        {initialData ? t("addressForm.editAddress") : t("addressForm.addNewAddress")}
      </h4>
      {error && (
        <Alert variant="destructive" className="mb-4">
          {error}
        </Alert>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label={t("addressForm.titleLabel")} htmlFor="address-title">
            <Input
              id="address-title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder={t("addressForm.titlePh")}
            />
          </Field>
          <Field
            label={t("addressForm.postalCode")}
            htmlFor="address-postal-code"
          >
            <Input
              id="address-postal-code"
              name="postalCode"
              value={formData.postalCode}
              onChange={handleChange}
              placeholder={t("addressForm.postalCodePh")}
            />
          </Field>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label={t("addressForm.country")} htmlFor="address-country">
            <Input
              id="address-country"
              name="country"
              value={formData.country}
              onChange={handleChange}
              placeholder={t("addressForm.countryPh")}
            />
          </Field>
          <Field label={t("addressForm.city")} htmlFor="address-city">
            <Input
              id="address-city"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder={t("addressForm.cityPh")}
            />
          </Field>
        </div>
        <Field label={t("addressForm.streetAddress")} htmlFor="address-street">
          <Input
            id="address-street"
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder={t("addressForm.streetPh")}
          />
        </Field>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? t("addressForm.saving") : t("addressForm.saveAddress")}
          </Button>
          <Button
            variant="outline"
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            {t("addressForm.cancel")}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default AddressForm;
