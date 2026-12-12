import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "../../i18n/LanguageContext";

function Hero() {
  const { t } = useLanguage();

  return (
    <header className="relative w-full min-h-[540px] sm:min-h-[600px] lg:min-h-[660px] flex items-center overflow-hidden bg-primary">
      {/* Full-Bleed Commissioned-Style Studio Photograph */}
      <img
        src="/hero-studio.jpg"
        alt={t("hero.title")}
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover object-[72%_center] md:object-center"
      />

      {/* Restrained Directional Contrast Scrim for Typography Legibility */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[#141414]/68 md:bg-transparent md:bg-gradient-to-r md:from-[#141414]/88 md:via-[#141414]/50 md:to-transparent"
      />

      {/* Editorial Foreground Content */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="max-w-xl space-y-6 animate-fade-in-up">
          <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-bold text-white heading-display">
            {t("hero.title")}
          </h1>

          <p className="text-base sm:text-lg text-white/85 max-w-lg leading-relaxed">
            {t("hero.subtitle")}
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
            <Button
              size="lg"
              variant="accent"
              to="/products"
              className="sm:min-w-44"
            >
              <span>{t("hero.shopProducts")}</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button
              variant="hero"
              size="lg"
              to="/booking"
              className="sm:min-w-44"
            >
              <span>{t("hero.bookRepair")}</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Hero;
