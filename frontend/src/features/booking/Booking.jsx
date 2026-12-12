import BookingForm from "./BookingForm";
import { useLanguage } from "../../i18n/LanguageContext";

function Booking() {
  const { t } = useLanguage();
  return (
    <div className="w-full space-y-8 animate-fade-in-up">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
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
