import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useBooking } from "./BookingContext";
import { useLanguage } from "../../i18n/LanguageContext";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Spinner from "../../ui/Spinner";
import { Wrench, ArrowRight } from "lucide-react";

const DEVICE_TYPES = ["Laptop", "Desktop", "Tablet", "Phone", "Printer", "Other"];
const LAPTOP_BRANDS = [
  "Dell",
  "HP",
  "Lenovo",
  "ASUS",
  "Acer",
  "Apple",
  "Samsung",
  "MSI",
  "Other",
];
const SERVICE_TYPES = [
  "Hardware Repair",
  "Software Repair",
  "Screen Replacement",
  "Cleaning & Maintenance",
  "Diagnosis",
  "Battery Replacement",
  "Keyboard Replacement",
];

function BookingForm() {
  const { createBooking } = useBooking();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { t } = useLanguage();

  const preselectedService = searchParams.get("service");
  const validInitialService = SERVICE_TYPES.includes(preselectedService)
    ? preselectedService
    : "";

  const [form, setForm] = useState({
    deviceType: "",
    deviceBrand: "",
    deviceModel: "",
    serviceType: validInitialService,
    preferredDate: "",
    problemDescription: "",
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState(null);

  function setField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  }

  function handleChange(e) {
    setField(e.target.name, e.target.value);
  }

  function validate() {
    const e = {};
    if (!form.deviceType) e.deviceType = t("booking.deviceTypeRequired");
    if (!form.deviceBrand) e.deviceBrand = t("booking.deviceBrandRequired");
    if (!form.serviceType) e.serviceType = t("booking.serviceTypeRequired");
    if (!form.preferredDate) e.preferredDate = t("booking.preferredDateRequired");
    if (
      !form.problemDescription.trim() ||
      form.problemDescription.trim().length < 10
    )
      e.problemDescription = t("booking.problemDescriptionRequired");
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    setServerError(null);

    try {
      const booking = await createBooking({
        deviceType: form.deviceType,
        deviceBrand: form.deviceBrand,
        deviceModel: form.deviceModel || undefined,
        serviceType: form.serviceType,
        preferredDate: form.preferredDate,
        problemDescription: form.problemDescription,
      });
      navigate("/booking/confirmation", { state: { booking } });
    } catch (err) {
      setServerError(err?.response?.data?.message || t("booking.serverError"));
    } finally {
      setIsLoading(false);
    }
  }

  const completedSections = [
    Boolean(form.deviceType && form.deviceBrand),
    Boolean(form.serviceType && form.preferredDate),
    Boolean(form.problemDescription.trim().length >= 10),
  ].filter(Boolean).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* LEFT: STRUCTURED FORM (7 cols) */}
      <div className="lg:col-span-7 rounded-3xl bg-secondary/75 border border-border p-3">
        <div className="bg-card border border-border rounded-2xl p-5 sm:p-8 space-y-8">
          {/* Progress indicator */}
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-border">
            <div className="flex items-center gap-2">
              {[1, 2, 3].map((stepNum) => (
                <span
                  key={stepNum}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    completedSections >= stepNum
                      ? "w-8 bg-brand-accent-dark"
                      : "w-4 bg-secondary"
                  }`}
                />
              ))}
            </div>
            <span className="text-xs font-mono font-semibold text-muted-foreground">
              {completedSections}/3
            </span>
          </div>

          {serverError && <Alert variant="destructive">{serverError}</Alert>}

          <form onSubmit={handleSubmit} className="space-y-8" noValidate>
            {/* 01 DEVICE INFO */}
            <section className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-brand-accent-soft text-xs font-mono font-bold text-brand-accent-ink shrink-0 mt-0.5">
                  01
                </span>
                <div>
                  <h2 className="text-lg font-bold text-primary">
                    {t("booking.deviceInfo")}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {t("booking.deviceInfoDesc")}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label={t("booking.deviceType")} error={errors.deviceType}>
                  <Select
                    value={form.deviceType}
                    onValueChange={(value) => setField("deviceType", value)}
                  >
                    <SelectTrigger
                      className={`h-11 ${
                        errors.deviceType ? "border-destructive" : ""
                      }`}
                    >
                      <SelectValue
                        placeholder={t("booking.deviceTypePlaceholder")}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {DEVICE_TYPES.map((dt) => (
                        <SelectItem key={dt} value={dt}>
                          {dt}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field label={t("booking.deviceBrand")} error={errors.deviceBrand}>
                  <Select
                    value={form.deviceBrand}
                    onValueChange={(value) => setField("deviceBrand", value)}
                  >
                    <SelectTrigger
                      className={`h-11 ${
                        errors.deviceBrand ? "border-destructive" : ""
                      }`}
                    >
                      <SelectValue
                        placeholder={t("booking.deviceBrandPlaceholder")}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {LAPTOP_BRANDS.map((b) => (
                        <SelectItem key={b} value={b}>
                          {b}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <div className="sm:col-span-2">
                  <Field
                    label={t("booking.deviceModel")}
                    htmlFor="booking-device-model"
                  >
                    <Input
                      id="booking-device-model"
                      name="deviceModel"
                      value={form.deviceModel}
                      onChange={handleChange}
                      placeholder={t("booking.deviceModelPlaceholder")}
                    />
                  </Field>
                </div>
              </div>
            </section>

            {/* 02 SERVICE & DATE */}
            <section className="space-y-4 pt-2 border-t border-border">
              <div className="flex items-start gap-3 pt-4">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-brand-accent-soft text-xs font-mono font-bold text-brand-accent-ink shrink-0 mt-0.5">
                  02
                </span>
                <div>
                  <h2 className="text-lg font-bold text-primary">
                    {t("booking.serviceDetails")}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {t("booking.serviceDetailsDesc")}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label={t("booking.serviceType")} error={errors.serviceType}>
                  <Select
                    value={form.serviceType}
                    onValueChange={(value) => setField("serviceType", value)}
                  >
                    <SelectTrigger
                      className={`h-11 ${
                        errors.serviceType ? "border-destructive" : ""
                      }`}
                    >
                      <SelectValue
                        placeholder={t("booking.serviceTypePlaceholder")}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {SERVICE_TYPES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field
                  label={t("booking.preferredDate")}
                  htmlFor="booking-preferred-date"
                  error={errors.preferredDate}
                >
                  <Input
                    id="booking-preferred-date"
                    type="date"
                    name="preferredDate"
                    value={form.preferredDate}
                    onChange={handleChange}
                    min={new Date().toISOString().split("T")[0]}
                    aria-invalid={!!errors.preferredDate}
                  />
                </Field>
              </div>
            </section>

            {/* 03 PROBLEM DESCRIPTION */}
            <section className="space-y-4 pt-2 border-t border-border">
              <div className="flex items-start gap-3 pt-4">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-brand-accent-soft text-xs font-mono font-bold text-brand-accent-ink shrink-0 mt-0.5">
                  03
                </span>
                <div>
                  <h2 className="text-lg font-bold text-primary">
                    {t("booking.problemDescription")}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {t("booking.problemDescriptionDesc")}
                  </p>
                </div>
              </div>

              <Field error={errors.problemDescription}>
                <Textarea
                  name="problemDescription"
                  value={form.problemDescription}
                  onChange={handleChange}
                  rows={4}
                  placeholder={t("booking.problemDescriptionPlaceholder")}
                  aria-invalid={!!errors.problemDescription}
                  className="resize-none"
                />
              </Field>
            </section>

            <Button
              size="lg"
              variant="accent"
              className="w-full justify-center"
              type="submit"
              disabled={isLoading}
            >
              {isLoading && <Spinner size="sm" />}
              <span>
                {isLoading ? t("booking.submitting") : t("booking.submitBooking")}
              </span>
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </Button>
          </form>
        </div>
      </div>

      {/* RIGHT: STICKY OVERVIEW PANEL (5 cols) */}
      <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
        <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-[var(--shadow-editorial)]">
          <div className="relative h-52 overflow-hidden">
            <img
              src="/Gemini_Generated_Image_fgzpy2fgzpy2fgzp.png"
              alt={t("booking.professionalRepair")}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/20 to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 flex items-center gap-3 text-white">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-accent-dark text-white shrink-0">
                <Wrench className="w-5 h-5" />
              </span>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-white/75 font-semibold">
                  {t("editorial.bookingSummaryEyebrow")}
                </p>
                <h2 className="text-lg font-bold leading-tight">
                  {t("booking.professionalRepair")}
                </h2>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-5">
            <p className="text-sm text-muted-foreground leading-relaxed">
              {t("booking.professionalRepairDesc")}
            </p>

            <div className="divide-y divide-border text-sm">
              {SERVICE_TYPES.slice(0, 5).map((s) => {
                const isPicked = form.serviceType === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setField("serviceType", s)}
                    className={`w-full flex items-center justify-between py-2.5 px-2 -mx-2 rounded-lg text-left transition-colors cursor-pointer ${
                      isPicked
                        ? "bg-brand-accent-soft text-brand-accent-ink font-semibold"
                        : "hover:bg-secondary/60"
                    }`}
                  >
                    <span>
                      {t(
                        "booking." +
                          s.replace(/ /g, "").replace(/&/g, "").toLowerCase()
                      ) || s}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        isPicked ? "text-brand-accent-ink" : "text-emerald-700"
                      }`}
                    >
                      {t("common.available")}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl bg-secondary/70 border border-border p-4 space-y-2 text-xs text-muted-foreground">
              <p className="font-bold text-primary uppercase tracking-wider">
                {t("booking.whatHappensNext")}
              </p>
              <p>1. {t("booking.step1")}</p>
              <p>2. {t("booking.step2")}</p>
              <p>3. {t("booking.step3")}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookingForm;
