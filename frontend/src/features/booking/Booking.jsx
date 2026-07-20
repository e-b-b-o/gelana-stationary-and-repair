import BookingForm from "./BookingForm";
import { useLanguage } from "../../i18n/LanguageContext";

function Booking() {
  const { t } = useLanguage();
  return (
    <div className="w-full bg-white rounded-xl p-5 sm:p-7 md:p-8 shadow-sm border border-gray-100 animate-fade-in-up">
      {/* HEADER */}
      <div className="text-center space-y-3 mb-10">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-primary">
          {t("booking.title")}
        </h1>

        <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">
          {t("booking.subtitle")}
        </p>
      </div>

      {/* BOOKING */}
      <BookingForm />
    </div>
  );
}

export default Booking;
