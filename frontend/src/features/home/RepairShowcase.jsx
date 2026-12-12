import { Link } from "react-router-dom";
import { ArrowRight, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal, ScrollRule } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { useLanguage } from "../../i18n/LanguageContext";

function RepairShowcase() {
  const { t } = useLanguage();

  const repairServices = [
    { key: "Hardware Repair", label: t("booking.hardwareRepair") },
    { key: "Software Repair", label: t("booking.softwareRepair") },
    { key: "Screen Replacement", label: t("booking.screenReplacement") },
    { key: "Cleaning & Maintenance", label: t("booking.cleaningMaintenance") },
    { key: "Diagnosis", label: t("booking.diagnosis") },
    { key: "Battery Replacement", label: t("booking.batteryReplacement") },
    { key: "Keyboard Replacement", label: t("booking.keyboardReplacement") },
  ];

  const steps = [
    { num: "01", text: t("booking.step1") },
    { num: "02", text: t("booking.step2") },
    { num: "03", text: t("booking.step3") },
  ];

  return (
    <section className="bg-secondary/75 border-y border-border py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* LEFT: Sticky Intro */}
          <Reveal className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
            <SectionHeading
              eyebrow={t("editorial.repairEyebrow")}
              title={t("editorial.repairTitle")}
              subtitle={t("editorial.repairSubtitle")}
              annotation={t("editorial.repairAnnotation")}
            />

            <div className="flex flex-wrap gap-3 pt-1">
              <Button variant="accent" size="lg" to="/booking">
                <Wrench className="w-4 h-4" />
                <span>{t("hero.bookRepair")}</span>
              </Button>
            </div>
          </Reveal>

          {/* RIGHT: Hatch-style Interactive Service List */}
          <Reveal className="lg:col-span-7" delay={80}>
            <div className="rounded-3xl bg-card border border-border overflow-hidden shadow-[var(--shadow-editorial)]">
              <div className="divide-y divide-border">
                {repairServices.map((service, index) => (
                  <Link
                    key={service.key}
                    to={`/booking?service=${encodeURIComponent(service.key)}`}
                    className="group flex items-center justify-between gap-4 px-5 sm:px-7 py-4 sm:py-5 transition-colors duration-200 hover:bg-secondary/60"
                  >
                    <div className="flex items-center gap-4 sm:gap-6 min-w-0">
                      <span className="text-xs font-mono font-semibold text-muted-foreground group-hover:text-brand-accent-dark transition-colors w-6 shrink-0">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="text-base sm:text-lg font-semibold text-primary group-hover:translate-x-1 transition-transform duration-200 truncate">
                        {service.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="hidden sm:inline text-xs font-medium text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                        {t("categories.bookRepair")}
                      </span>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-muted-foreground group-hover:border-brand-accent-dark group-hover:bg-brand-accent-dark group-hover:text-white transition-all duration-200">
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        {/* Scroll-triggered Rule + 3-Step Booking Workflow */}
        <div className="space-y-8">
          <ScrollRule />
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
              {t("editorial.processTitle")}
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {steps.map((step, i) => (
              <Reveal key={step.num} delay={i * 70}>
                <div className="h-full rounded-2xl bg-card border border-border p-6 flex flex-col justify-between gap-4 shadow-2xs">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-accent-soft text-xs font-mono font-bold text-brand-accent-ink">
                    {step.num}
                  </span>
                  <p className="text-base font-semibold text-primary leading-snug">
                    {step.text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default RepairShowcase;
