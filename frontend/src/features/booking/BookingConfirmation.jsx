import { useLocation, Navigate } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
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
    <div className="max-w-2xl w-full mx-auto text-center py-6 sm:py-10 space-y-6 animate-fade-in-up">
      <div className="rounded-3xl bg-secondary/75 border border-border p-3 sm:p-4 shadow-[var(--shadow-editorial)]">
        <div className="bg-card border border-border rounded-2xl p-6 sm:p-10 space-y-7">
          <div className="space-y-3">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-50 text-emerald-700 mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold text-primary tracking-tight">
              {t("booking.confirmationTitle")}
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground max-w-lg mx-auto leading-relaxed">
              {t("booking.confirmationMessage")}
            </p>
          </div>

          <div className="bg-secondary/60 border border-border rounded-2xl p-5 sm:p-6 text-left space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-border gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  {t("booking.bookingRef")}
                </p>
                <p className="text-lg font-bold font-mono text-primary mt-0.5">
                  #BK-{booking.id || "NEW"}
                </p>
              </div>
              <Badge
                variant="warning"
                className="uppercase tracking-widest px-3 py-1"
              >
                {t("booking." + (booking.status || "pending").toLowerCase()) ||
                  booking.status}
              </Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="space-y-1">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  {t("booking.device")}
                </p>
                <p className="font-semibold text-primary text-sm sm:text-base">
                  {booking.deviceBrand} {booking.deviceModel || ""}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  {t("booking.service")}
                </p>
                <p className="font-semibold text-primary text-sm sm:text-base">
                  {t(
                    "booking." +
                      booking.serviceType
                        .replace(/ /g, "")
                        .replace(/&/g, "")
                        .toLowerCase()
                  ) || booking.serviceType}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  {t("booking.preferredDateLabel")}
                </p>
                <p className="font-semibold text-primary text-sm sm:text-base">
                  {new Date(booking.preferredDate).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-brand-accent-soft/60 rounded-2xl p-5 sm:p-6 text-left border border-brand-accent/20">
            <h3 className="font-bold text-primary mb-2.5 text-sm uppercase tracking-wider">
              {t("booking.whatHappensNext")}
            </h3>
            <ul className="space-y-2 text-sm text-foreground/85">
              <li className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-accent shrink-0" />
                <span>{t("booking.step1")}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-accent shrink-0" />
                <span>{t("booking.step2")}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-accent shrink-0" />
                <span>{t("booking.step3")}</span>
              </li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Button to="/my-bookings" variant="outline" size="lg" className="sm:px-7">
              {t("booking.viewMyBookings")}
            </Button>
            <Button to="/booking" variant="accent" size="lg" className="sm:px-7">
              {t("booking.bookAnother")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BookingConfirmation;
