import { useState } from "react";
import { useBooking } from "./BookingContext";
import Button from "../../ui/Button";
import Spinner from "../../ui/Spinner";
import { CheckCircleIcon } from "@heroicons/react/24/solid";
import { WrenchScrewdriverIcon } from "@heroicons/react/24/outline";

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

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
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
        <CheckCircleIcon className="w-20 h-20 text-green-500 mx-auto" />
        <div className="space-y-2">
          <h2 className="text-2xl font-extrabold text-primary">Booking Confirmed!</h2>
          <p className="text-muted">
            Your repair request has been received. Our team will contact you shortly.
          </p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-6 text-left space-y-3">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs font-bold text-muted uppercase tracking-wide">Device</p>
              <p className="font-semibold text-primary mt-0.5">
                {createdBooking.deviceBrand} {createdBooking.deviceModel || ""}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold text-muted uppercase tracking-wide">Service</p>
              <p className="font-semibold text-primary mt-0.5">{createdBooking.serviceType}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-muted uppercase tracking-wide">Preferred Date</p>
              <p className="font-semibold text-primary mt-0.5">
                {new Date(createdBooking.preferredDate).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className="text-xs font-bold text-muted uppercase tracking-wide">Status</p>
              <span className="inline-block text-xs font-bold uppercase tracking-wide bg-yellow-100 text-yellow-700 rounded-full px-2.5 py-1 mt-0.5">
                {createdBooking.status}
              </span>
            </div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Button to="/my-bookings" variant="outline" size="md">
            View My Bookings
          </Button>
          <Button
            onClick={() => {
              setCreatedBooking(null);
              setForm(INITIAL_FORM);
            }}
            variant="primary"
            size="md"
          >
            Book Another
          </Button>
        </div>
      </div>
    );
  }

  const fieldClass = (name) =>
    `w-full h-12 border px-4 outline-none transition-all rounded-md text-sm bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 ${
      errors[name] ? "border-red-500" : "border-gray-300"
    }`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-8 items-start">
      {/* LEFT: FORM */}
      <div className="bg-white shadow-sm border border-gray-200 rounded-xl p-6 sm:p-8 space-y-7">
        {serverError && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 font-medium">
            {serverError}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-7" noValidate>
          {/* DEVICE INFO */}
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-primary">Device Information</h2>
              <p className="text-sm text-muted mt-0.5">Tell us about your device</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-gray-700">Device Type</label>
                <select
                  name="deviceType"
                  value={form.deviceType}
                  onChange={handleChange}
                  className={fieldClass("deviceType")}
                >
                  <option value="">Select type</option>
                  {DEVICE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                {errors.deviceType && (
                  <p className="text-xs text-red-500 font-medium">{errors.deviceType}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-gray-700">Device Brand</label>
                <select
                  name="deviceBrand"
                  value={form.deviceBrand}
                  onChange={handleChange}
                  className={fieldClass("deviceBrand")}
                >
                  <option value="">Select brand</option>
                  {LAPTOP_BRANDS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
                {errors.deviceBrand && (
                  <p className="text-xs text-red-500 font-medium">{errors.deviceBrand}</p>
                )}
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-sm font-bold text-gray-700">
                  Device Model <span className="text-muted font-normal">(optional)</span>
                </label>
                <input
                  name="deviceModel"
                  value={form.deviceModel}
                  onChange={handleChange}
                  placeholder="e.g. Dell Inspiron 15"
                  className={fieldClass("deviceModel")}
                />
              </div>
            </div>
          </section>

          {/* SERVICE & DATE */}
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-primary">Service Details</h2>
              <p className="text-sm text-muted mt-0.5">Choose your service and preferred date</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-gray-700">Service Type</label>
                <select
                  name="serviceType"
                  value={form.serviceType}
                  onChange={handleChange}
                  className={fieldClass("serviceType")}
                >
                  <option value="">Select service</option>
                  {SERVICE_TYPES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                {errors.serviceType && (
                  <p className="text-xs text-red-500 font-medium">{errors.serviceType}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-gray-700">Preferred Date</label>
                <input
                  type="date"
                  name="preferredDate"
                  value={form.preferredDate}
                  onChange={handleChange}
                  min={new Date().toISOString().split("T")[0]}
                  className={fieldClass("preferredDate")}
                />
                {errors.preferredDate && (
                  <p className="text-xs text-red-500 font-medium">{errors.preferredDate}</p>
                )}
              </div>
            </div>
          </section>

          {/* PROBLEM DESCRIPTION */}
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-primary">Problem Description</h2>
              <p className="text-sm text-muted mt-0.5">Describe the issue you're experiencing</p>
            </div>
            <div className="space-y-1.5">
              <textarea
                name="problemDescription"
                value={form.problemDescription}
                onChange={handleChange}
                rows={4}
                placeholder="My laptop is overheating and shutting down after a few minutes..."
                className={`w-full border px-4 py-3 outline-none resize-none rounded-md text-sm bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all ${
                  errors.problemDescription ? "border-red-500" : "border-gray-300"
                }`}
              />
              {errors.problemDescription && (
                <p className="text-xs text-red-500 font-medium">{errors.problemDescription}</p>
              )}
            </div>
          </section>

          <Button
            variant="primary"
            size="lg"
            className="w-full justify-center flex items-center gap-2"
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
              <WrenchScrewdriverIcon className="w-6 h-6 text-primary shrink-0" />
              <h2 className="text-lg font-bold text-primary">Professional Repair</h2>
            </div>
            <p className="text-sm text-muted leading-relaxed">
              Reliable repair service for hardware and software problems. Fast turnaround,
              experienced technicians, and affordable pricing.
            </p>
            <div className="space-y-2 text-sm">
              {SERVICE_TYPES.slice(0, 4).map((s) => (
                <div
                  key={s}
                  className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                >
                  <span className="text-muted">{s}</span>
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
