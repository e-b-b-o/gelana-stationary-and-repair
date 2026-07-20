import { useLocation, Navigate } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "../../i18n/LanguageContext";

function BookingConfirmation() {
  const { state } = useLocation();
  const { t } = useLanguage();
  const booking = state?.booking;

  if (!booking) {
    return <Navigate to="/booking" replace />;
  }

  return (
    <div className="max-w-2xl w-full mx-auto text-center py-12 px-4 space-y-8 animate-fade-in-up">
      {/* Icon and Header */}
      <div className="space-y-4">
        <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-green-50 mb-4">
          <CheckCircle className="w-16 h-16 text-green-500" />
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-primary tracking-tight">
          {t("booking.confirmationTitle")}
        </h1>
        <p className="text-lg text-muted-foreground max-w-lg mx-auto">
          {t("booking.confirmationMessage")}
        </p>
      </div>

      {/* Summary Card */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 shadow-sm text-left">
        <div className="flex items-center justify-between mb-6 pb-6 border-b border-gray-100">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{t("booking.bookingRef")}</p>
            <p className="text-lg font-bold text-primary">#BK-{booking.id || Math.floor(Math.random() * 10000)}</p>
          </div>
          <Badge variant="warning" className="uppercase tracking-widest px-3 py-1">
            {t("booking." + (booking.status || "pending").toLowerCase()) || booking.status}
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1">
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">{t("booking.device")}</p>
            <p className="font-semibold text-primary text-base">
              {booking.deviceBrand} {booking.deviceModel || ""}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">{t("booking.service")}</p>
            <p className="font-semibold text-primary text-base">
              {/* Translate the service type if possible */}
              {t("booking." + booking.serviceType.replace(/ /g, "").replace(/&/g, "").toLowerCase()) || booking.serviceType}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide">{t("booking.preferredDateLabel")}</p>
            <p className="font-semibold text-primary text-base">
              {new Date(booking.preferredDate).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="bg-blue-50/50 rounded-xl p-6 text-left border border-blue-100/50">
        <h3 className="font-bold text-primary mb-3 flex items-center gap-2">
          {t("booking.whatHappensNext")}
        </h3>
        <ul className="space-y-2 text-sm text-muted-foreground list-disc list-inside">
          <li>{t("booking.step1")}</li>
          <li>{t("booking.step2")}</li>
          <li>{t("booking.step3")}</li>
        </ul>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
        <Button to="/my-bookings" variant="outline" className="h-12 px-8">
          {t("booking.viewMyBookings")}
        </Button>
        <Button to="/booking" className="h-12 px-8">
          {t("booking.bookAnother")}
        </Button>
      </div>
    </div>
  );
}

export default BookingConfirmation;
