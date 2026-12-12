import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal, ScrollRule } from "@/components/ui/reveal";
import { useLanguage } from "../../i18n/LanguageContext";

function Cta() {
  const { t } = useLanguage();

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <ScrollRule />

      <Reveal>
        <div className="py-20 sm:py-28 text-center max-w-3xl mx-auto space-y-6">
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold text-primary heading-display">
            {t("cta.title")}
          </h2>

          <p className="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
            {t("cta.subtitle")}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Button size="lg" variant="accent" to="/booking" className="w-full sm:w-auto sm:min-w-44">
              <span>{t("cta.bookRepair")}</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button size="lg" variant="outline" to="/products" className="w-full sm:w-auto sm:min-w-44">
              <span>{t("cta.shopProducts")}</span>
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export default Cta;
