import { ArrowRight, PenTool, Laptop, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { useLanguage } from "../../i18n/LanguageContext";

function Categories() {
  const { t } = useLanguage();

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-10">
      <Reveal>
        <SectionHeading
          title={t("categories.title")}
          subtitle={t("categories.subtitle")}
        />
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Anchor Column: Repair Services (5 cols, Dark Ink Surface) */}
        <Reveal className="lg:col-span-5" delay={50}>
          <div className="h-full rounded-2xl bg-primary text-primary-foreground p-7 sm:p-9 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <Wrench className="w-6 h-6 text-brand-accent" strokeWidth={1.75} />
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {t("categories.repair")}
              </h3>
              <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                {t("categories.repairDesc")}
              </p>
            </div>

            <div>
              <Button variant="accent" size="lg" to="/booking">
                <span>{t("categories.bookRepair")}</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Reveal>

        {/* Secondary Column: Stationery & Laptop Parts (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <Reveal delay={100}>
            <div className="rounded-2xl bg-card border border-border p-7 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 transition-colors hover:border-border-strong">
              <div className="space-y-2.5 max-w-md">
                <PenTool className="w-5 h-5 text-brand-accent-dark" strokeWidth={1.75} />
                <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-primary">
                  {t("categories.stationery")}
                </h3>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                  {t("categories.stationeryDesc")}
                </p>
              </div>
              <div className="shrink-0">
                <Button variant="outline" to="/products?category=Stationary">
                  <span>{t("categories.shopNow")}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </Reveal>

          <Reveal delay={150}>
            <div className="rounded-2xl bg-card border border-border p-7 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 transition-colors hover:border-border-strong">
              <div className="space-y-2.5 max-w-md">
                <Laptop className="w-5 h-5 text-primary" strokeWidth={1.75} />
                <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-primary">
                  {t("categories.laptopParts")}
                </h3>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                  {t("categories.laptopPartsDesc")}
                </p>
              </div>
              <div className="shrink-0">
                <Button variant="outline" to="/products?category=Laptops">
                  <span>{t("categories.shopNow")}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export default Categories;
