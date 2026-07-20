import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useBooking } from "./BookingContext";
import { useLanguage } from "../../i18n/LanguageContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { CheckCircle, Wrench } from "lucide-react";

const DEVICE_TYPES = ["Laptop", "Desktop", "Tablet", "Phone", "Printer", "Other"];
const LAPTOP_BRANDS = ["Dell", "HP", "Lenovo", "ASUS", "Acer", "Apple", "Samsung", "MSI", "Other"];
const SERVICE_TYPES = [
  "Hardware Repair",
  "Software Repair",
  "Screen Replacement",
  "Cleaning & Maintenance",
  "Diagnosis",
  "Battery Replacement",
  "Keyboard Replacement",
];

const INITIAL_FORM = {
  deviceType: "",
  deviceBrand: "",
  deviceModel: "",
  serviceType: "",
  preferredDate: "",
  problemDescription: "",
};

function BookingForm() {
  const { createBooking } = useBooking();
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [form, setForm] = useState(INITIAL_FORM);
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
    if (!form.problemDescription.trim() || form.problemDescription.trim().length < 10)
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
      setServerError(
        err?.response?.data?.message || t("booking.serverError")
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-8 items-start">
      {/* LEFT: FORM */}
      <div className="bg-white shadow-sm border border-gray-200 rounded-xl p-6 sm:p-8 space-y-7">
        {serverError && <Alert variant="destructive">{serverError}</Alert>}
        <form onSubmit={handleSubmit} className="space-y-7" noValidate>
          {/* DEVICE INFO */}
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-primary">{t("booking.deviceInfo")}</h2>
              <p className="text-sm text-muted-foreground mt-0.5">{t("booking.deviceInfoDesc")}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label={t("booking.deviceType")} error={errors.deviceType}>
                <Select
                  value={form.deviceType}
                  onValueChange={(value) => setField("deviceType", value)}
                >
                  <SelectTrigger
                    className={`h-12 ${errors.deviceType ? "border-destructive" : ""}`}
                  >
                    <SelectValue placeholder={t("booking.deviceTypePlaceholder")} />
                  </SelectTrigger>
                  <SelectContent>
                    {DEVICE_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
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
                    className={`h-12 ${errors.deviceBrand ? "border-destructive" : ""}`}
                  >
                    <SelectValue placeholder={t("booking.deviceBrandPlaceholder")} />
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
                    className="h-12"
                  />
                </Field>
              </div>
            </div>
          </section>

          {/* SERVICE & DATE */}
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-primary">{t("booking.serviceDetails")}</h2>
              <p className="text-sm text-muted-foreground mt-0.5">{t("booking.serviceDetailsDesc")}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label={t("booking.serviceType")} error={errors.serviceType}>
                <Select
                  value={form.serviceType}
                  onValueChange={(value) => setField("serviceType", value)}
                >
                  <SelectTrigger
                    className={`h-12 ${errors.serviceType ? "border-destructive" : ""}`}
                  >
                    <SelectValue placeholder={t("booking.serviceTypePlaceholder")} />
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
                  className="h-12"
                />
              </Field>
            </div>
          </section>

          {/* PROBLEM DESCRIPTION */}
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-primary">{t("booking.problemDescription")}</h2>
              <p className="text-sm text-muted-foreground mt-0.5">{t("booking.problemDescriptionDesc")}</p>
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
            className="w-full justify-center"
            type="submit"
            disabled={isLoading}
          >
            {isLoading && <Spinner size="sm" />}
            {isLoading ? t("booking.submitting") : t("booking.submitBooking")}
          </Button>
        </form>
      </div>

      {/* RIGHT: INFO PANEL */}
      <div className="hidden lg:block sticky top-24">
        <div className="bg-white shadow-sm border border-gray-200 rounded-xl overflow-hidden">
          <img
            src="/Gemini_Generated_Image_fgzpy2fgzpy2fgzp.png"
            alt="Repair Service"
            className="h-56 w-full object-cover"
          />
          <div className="p-6 space-y-5">
            <div className="flex items-center gap-3">
              <Wrench className="w-6 h-6 text-primary shrink-0" />
              <h2 className="text-lg font-bold text-primary">{t("booking.professionalRepair")}</h2>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {t("booking.professionalRepairDesc")}
            </p>
            <div className="space-y-2 text-sm">
              {SERVICE_TYPES.slice(0, 4).map((s) => (
                <div
                  key={s}
                  className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                >
                  <span className="text-muted-foreground">
                    {t("booking." + s.replace(/ /g, "").replace(/&/g, "").toLowerCase()) || s}
                  </span>
                  <span className="font-semibold text-green-600 text-xs">{t("common.available")}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookingForm;
