import BookingForm from "./BookingForm";
import { useLanguage } from "../../i18n/LanguageContext";

function Booking() {
  const { t } = useLanguage();
  return (
    <div className="w-full space-y-8 animate-fade-in-up">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-semibold text-foreground shadow-2xs">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-accent" />
          <span>{t("editorial.repairEyebrow")}</span>
        </span>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-primary heading-section">
          {t("booking.title")}
        </h1>

        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
          {t("booking.subtitle")}
        </p>
      </div>

      <BookingForm />
    </div>
  );
}

export default Booking;
