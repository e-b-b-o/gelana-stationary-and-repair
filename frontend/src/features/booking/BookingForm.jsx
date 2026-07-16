import { useState } from "react";
import { useBooking } from "./BookingContext";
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

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [createdBooking, setCreatedBooking] = useState(null);

  function setField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  }

  function handleChange(e) {
    setField(e.target.name, e.target.value);
  }

  function validate() {
    const e = {};
    if (!form.deviceType) e.deviceType = "Please select a device type";
    if (!form.deviceBrand) e.deviceBrand = "Please select a device brand";
    if (!form.serviceType) e.serviceType = "Please select a service type";
    if (!form.preferredDate) e.preferredDate = "Please choose a preferred date";
    if (!form.problemDescription.trim() || form.problemDescription.trim().length < 10)
      e.problemDescription = "Please describe the issue (at least 10 characters)";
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
      setCreatedBooking(booking);
    } catch (err) {
      setServerError(
        err?.response?.data?.message || "Something went wrong. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  // SUCCESS STATE
  if (createdBooking) {
    return (
      <div className="max-w-xl mx-auto text-center py-16 px-4 space-y-6">
        <CheckCircle className="w-20 h-20 text-green-500 mx-auto" />
        <div className="space-y-2">
          <h2 className="text-2xl font-extrabold text-primary">Booking Confirmed!</h2>
          <p className="text-muted-foreground">
            Your repair request has been received. Our team will contact you shortly.
          </p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-6 text-left space-y-3">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Device</p>
              <p className="font-semibold text-primary mt-0.5">
                {createdBooking.deviceBrand} {createdBooking.deviceModel || ""}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Service</p>
              <p className="font-semibold text-primary mt-0.5">{createdBooking.serviceType}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Preferred Date</p>
              <p className="font-semibold text-primary mt-0.5">
                {new Date(createdBooking.preferredDate).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Status</p>
              <Badge variant="warning" className="uppercase tracking-wide mt-0.5">
                {createdBooking.status}
              </Badge>
            </div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Button to="/my-bookings" variant="outline">
            View My Bookings
          </Button>
          <Button
            onClick={() => {
              setCreatedBooking(null);
              setForm(INITIAL_FORM);
            }}
          >
            Book Another
          </Button>
        </div>
      </div>
    );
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
              <h2 className="text-lg font-bold text-primary">Device Information</h2>
              <p className="text-sm text-muted-foreground mt-0.5">Tell us about your device</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Device Type" error={errors.deviceType}>
                <Select
                  value={form.deviceType}
                  onValueChange={(value) => setField("deviceType", value)}
                >
                  <SelectTrigger
                    className={`h-12 ${errors.deviceType ? "border-destructive" : ""}`}
                  >
                    <SelectValue placeholder="Select type" />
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
              <Field label="Device Brand" error={errors.deviceBrand}>
                <Select
                  value={form.deviceBrand}
                  onValueChange={(value) => setField("deviceBrand", value)}
                >
                  <SelectTrigger
                    className={`h-12 ${errors.deviceBrand ? "border-destructive" : ""}`}
                  >
                    <SelectValue placeholder="Select brand" />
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
                  label="Device Model (optional)"
                  htmlFor="booking-device-model"
                >
                  <Input
                    id="booking-device-model"
                    name="deviceModel"
                    value={form.deviceModel}
                    onChange={handleChange}
                    placeholder="e.g. Dell Inspiron 15"
                    className="h-12"
                  />
                </Field>
              </div>
            </div>
          </section>

          {/* SERVICE & DATE */}
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-primary">Service Details</h2>
              <p className="text-sm text-muted-foreground mt-0.5">Choose your service and preferred date</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Service Type" error={errors.serviceType}>
                <Select
                  value={form.serviceType}
                  onValueChange={(value) => setField("serviceType", value)}
                >
                  <SelectTrigger
                    className={`h-12 ${errors.serviceType ? "border-destructive" : ""}`}
                  >
                    <SelectValue placeholder="Select service" />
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
                label="Preferred Date"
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
              <h2 className="text-lg font-bold text-primary">Problem Description</h2>
              <p className="text-sm text-muted-foreground mt-0.5">Describe the issue you're experiencing</p>
            </div>
            <Field error={errors.problemDescription}>
              <Textarea
                name="problemDescription"
                value={form.problemDescription}
                onChange={handleChange}
                rows={4}
                placeholder="My laptop is overheating and shutting down after a few minutes..."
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
            {isLoading ? "Submitting…" : "Book Repair Service"}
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
              <h2 className="text-lg font-bold text-primary">Professional Repair</h2>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Reliable repair service for hardware and software problems. Fast turnaround,
              experienced technicians, and affordable pricing.
            </p>
            <div className="space-y-2 text-sm">
              {SERVICE_TYPES.slice(0, 4).map((s) => (
                <div
                  key={s}
                  className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                >
                  <span className="text-muted-foreground">{s}</span>
                  <span className="font-semibold text-green-600 text-xs">Available</span>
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
