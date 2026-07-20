import { Button } from "@/components/ui/button";
import { useLanguage } from "../../i18n/LanguageContext";

function Cta() {
  const { t } = useLanguage();
  return (
    <section className="w-full mx-auto px-4 py-12 md:py-16 text-center space-y-6 bg-primary text-primary-foreground flex flex-col">
      <div className="space-y-2">
        <h2 className="text-3xl md:text-5xl font-bold">
          {t("cta.title")}
        </h2>
        <p className="text-gray-300 text-sm sm:text-base">
          {t("cta.subtitle")}
        </p>
      </div>
      <div className="space-x-3 flex items-center justify-center">
        <Button
          to="/products"
          className="bg-white text-primary hover:bg-gray-200 hover:opacity-100"
        >
          {t("cta.shopProducts")}
        </Button>
        <Button variant="hero" to="/booking">
          {t("cta.bookRepair")}
        </Button>
      </div>
    </section>
  );
}

export default Cta;
