import { ArrowUpRight, PenTool, Laptop, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { useLanguage } from "../../i18n/LanguageContext";

function Categories() {
  const { t } = useLanguage();

  const repairTags = [
    t("booking.diagnosis"),
    t("booking.screenReplacement"),
    t("booking.hardwareRepair"),
    t("booking.softwareRepair"),
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-10">
      <Reveal>
        <SectionHeading
          eyebrow={t("editorial.categoriesEyebrow")}
          title={t("categories.title")}
          subtitle={t("categories.subtitle")}
        />
      </Reveal>

      {/* Asymmetric Hatch-style Bento Composition */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        {/* Featured Anchor Card: Repair Studio (5 cols, Dark Ink Surface) */}
        <Reveal className="lg:col-span-5" delay={60}>
          <div className="group h-full rounded-3xl bg-primary text-primary-foreground p-7 sm:p-9 flex flex-col justify-between gap-8 shadow-[var(--shadow-editorial-lg)] border border-primary">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-brand-accent">
                  <Wrench className="w-6 h-6" strokeWidth={1.75} />
                </span>
                <span className="text-xs font-mono tracking-widest text-white/50">
                  01 / {t("categories.repair").toUpperCase()}
                </span>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  {t("categories.repair")}
                </h3>
                <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                  {t("categories.repairDesc")}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {repairTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/85"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <Button variant="accent" size="lg" to="/booking" className="w-full sm:w-auto">
                <span>{t("categories.bookRepair")}</span>
                <ArrowUpRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Reveal>

        {/* Right Column: Two Warm-Tray Editorial Cards (7 cols) */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5 sm:gap-6">
          {/* Card 02: Stationery */}
          <Reveal delay={120}>
            <div className="group h-full rounded-3xl bg-secondary/80 border border-border p-3 transition-all duration-300 hover:border-border-strong">
              <div className="h-full rounded-2xl bg-card p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="space-y-3 max-w-md">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-accent-soft text-brand-accent-ink">
                      <PenTool className="w-5 h-5" strokeWidth={1.75} />
                    </span>
                    <span className="text-xs font-mono tracking-widest text-muted-foreground">
                      02
                    </span>
                  </div>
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
                    <ArrowUpRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Card 03: Laptop Parts */}
          <Reveal delay={180}>
            <div className="group h-full rounded-3xl bg-secondary/80 border border-border p-3 transition-all duration-300 hover:border-border-strong">
              <div className="h-full rounded-2xl bg-card p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="space-y-3 max-w-md">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary">
                      <Laptop className="w-5 h-5" strokeWidth={1.75} />
                    </span>
                    <span className="text-xs font-mono tracking-widest text-muted-foreground">
                      03
                    </span>
                  </div>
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
                    <ArrowUpRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export default Categories;
