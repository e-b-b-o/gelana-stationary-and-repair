import { useState } from "react";
import { validateContact } from "../../utils/Validator";
import { PHONE_CODES } from "./data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { useLanguage } from "../../i18n/LanguageContext";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/* ══════════════════════════════════════════
   STEP 1 — CONTACT
══════════════════════════════════════════ */
export function ContactStep({ data, onChange, onContinue, onCancel }) {
  const [errors, setErrors] = useState({});
  const { t } = useLanguage();

  const set = (field) => (e) => onChange({ ...data, [field]: e.target.value });

  const handleContinue = () => {
    const e = validateContact(data);
    setErrors(e);
    if (!Object.keys(e).length) onContinue();
  };

  // Validator returns stable keys; translate them at render time
  const err = (key) => (errors[key] ? t(errors[key]) : undefined);

  return (
    <div className="flex flex-col gap-5 mt-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label={t("auth.firstName")} htmlFor="contact-first-name" error={err("firstName")}>
          <Input
            id="contact-first-name"
            value={data.firstName}
            onChange={set("firstName")}
            placeholder={t("checkout.firstNamePh")}
            aria-invalid={!!errors.firstName}
          />
        </Field>
        <Field label={t("auth.lastName")} htmlFor="contact-last-name" error={err("lastName")}>
          <Input
            id="contact-last-name"
            value={data.lastName}
            onChange={set("lastName")}
            placeholder={t("checkout.lastNamePh")}
            aria-invalid={!!errors.lastName}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label={t("checkout.phone")} htmlFor="contact-phone" error={err("phone")}>
          <div className="flex w-full min-w-0 gap-2">
            <Select
              value={data.phoneCode}
              onValueChange={(value) => onChange({ ...data, phoneCode: value })}
            >
              <SelectTrigger className="w-28 shrink-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PHONE_CODES.map((p) => (
                  <SelectItem key={p.label} value={p.code}>
                    {p.flag} {p.code}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Input
              id="contact-phone"
              type="tel"
              value={data.phone}
              onChange={set("phone")}
              placeholder={t("checkout.phonePh")}
              aria-invalid={!!errors.phone}
              className="flex-1 min-w-0"
            />
          </div>
        </Field>
        <Field label={t("auth.emailAddress")} htmlFor="contact-email" error={err("email")}>
          <Input
            id="contact-email"
            type="email"
            value={data.email}
            onChange={set("email")}
            placeholder={t("checkout.emailPh")}
            aria-invalid={!!errors.email}
          />
        </Field>
      </div>

      <div className="flex flex-col gap-3 mt-4">
        <Button onClick={handleContinue} className="w-full" size="lg">
          {t("checkout.continueToDelivery")}
        </Button>
        <Button
          onClick={onCancel}
          variant="ghost"
          className="w-full text-gray-500"
        >
          {t("checkout.cancelOrder")}
        </Button>
      </div>
    </div>
  );
}
