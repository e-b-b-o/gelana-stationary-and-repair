import { ArrowUpRight, ShoppingBag, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { useLanguage } from "../../i18n/LanguageContext";

function Cta() {
  const { t } = useLanguage();
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 sm:pb-12">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl bg-brand-accent-dark text-white px-6 py-12 sm:px-12 sm:py-16 shadow-[var(--shadow-editorial-lg)]">
          {/* Subtle architectural circle accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-accent opacity-60"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-10 -bottom-20 h-48 w-48 rounded-full bg-primary/15"
          />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                {t("editorial.ctaEyebrow")}
              </span>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-[1.06]">
                {t("cta.title")}
              </h2>
              <p className="text-white/90 text-base sm:text-lg max-w-xl leading-relaxed">
                {t("cta.subtitle")}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <Button
                to="/products"
                size="lg"
                className="bg-white text-primary hover:text-white"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{t("cta.shopProducts")}</span>
              </Button>
              <Button
                variant="hero"
                size="lg"
                to="/booking"
                className="border-white/60 bg-white/15"
              >
                <Wrench className="w-4 h-4" />
                <span>{t("cta.bookRepair")}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export default Cta;
