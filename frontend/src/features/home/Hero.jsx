import { ArrowUpRight, Wrench, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "../../i18n/LanguageContext";

function Hero() {
  const { t } = useLanguage();

  return (
    <header className="relative overflow-hidden bg-background pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* LEFT: Editorial Typography & Actions */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-7 animate-fade-in-up">
            {/* Eyebrow pill with live accent dot */}
            <div className="inline-flex items-center gap-2.5 rounded-full border border-border bg-card px-4 py-1.5 text-xs sm:text-sm font-medium text-foreground shadow-2xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-accent opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-accent" />
              </span>
              <span>{t("editorial.heroEyebrow")}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-[3.5rem] lg:text-[4rem] font-bold text-primary heading-display">
              {t("hero.title")}
            </h1>

            <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-xl leading-relaxed">
              {t("hero.subtitle")}
            </p>

            {/* Primary Dual CTAs + Handwritten Hatch-style Annotation */}
            <div className="pt-2 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <Button size="lg" to="/products" className="sm:min-w-44">
                  <ShoppingBag className="w-4 h-4" />
                  <span>{t("hero.shopProducts")}</span>
                </Button>
                <Button
                  variant="accent"
                  size="lg"
                  to="/booking"
                  className="sm:min-w-44"
                >
                  <Wrench className="w-4 h-4" />
                  <span>{t("hero.bookRepair")}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Button>
              </div>

              <div className="flex items-center gap-2 pl-1 sm:pl-44 text-brand-accent-ink">
                <svg
                  width="22"
                  height="18"
                  viewBox="0 0 24 20"
                  fill="none"
                  aria-hidden="true"
                  className="shrink-0 text-brand-accent"
                >
                  <path
                    d="M3 16C7.5 16 14 13.5 16.5 4M16.5 4L12 7M16.5 4L20 8"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="font-hand text-lg sm:text-xl -rotate-1">
                  {t("editorial.heroAnnotation")}
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT: Layered Warm-Tray Editorial Visual Frame */}
          <div className="lg:col-span-5 animate-fade-in-up" style={{ animationDelay: "120ms" }}>
            <div className="relative rounded-3xl bg-secondary border border-border p-3 sm:p-4 shadow-[var(--shadow-editorial-lg)]">
              <div className="relative aspect-[4/4.3] sm:aspect-[16/11] lg:aspect-[4/4.5] rounded-2xl overflow-hidden bg-primary">
                <img
                  src="/Gemini_Generated_Image_fgzpy2fgzpy2fgzp.png"
                  alt={t("hero.title")}
                  className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/15 to-transparent" />

                {/* Bottom Floating Caption Card */}
                <div className="absolute inset-x-3.5 bottom-3.5 sm:inset-x-4 sm:bottom-4 rounded-xl bg-card/95 backdrop-blur-md border border-white/50 p-3.5 sm:p-4 flex items-center justify-between gap-3 shadow-lg">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-accent-ink flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-accent" />
                      {t("footer.address")}
                    </p>
                    <p className="text-sm sm:text-base font-bold text-primary truncate mt-0.5">
                      {t("editorial.heroCaptionTitle")}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {t("editorial.heroCaptionDesc")}
                    </p>
                  </div>
                  <Button
                    to="/booking"
                    size="icon"
                    variant="default"
                    aria-label={t("hero.bookRepair")}
                    className="shrink-0"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Hero;
