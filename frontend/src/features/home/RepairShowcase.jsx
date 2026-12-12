import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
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
    <section className="bg-secondary/65 border-y border-border py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* LEFT: Sticky Editorial Heading */}
          <Reveal className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
            <SectionHeading
              title={t("editorial.repairTitle")}
              subtitle={t("editorial.repairSubtitle")}
            />

            <div>
              <Button variant="accent" size="lg" to="/booking">
                <span>{t("hero.bookRepair")}</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </Reveal>

          {/* RIGHT: Clean Interactive Service Directory */}
          <Reveal className="lg:col-span-7" delay={60}>
            <div className="rounded-2xl bg-card border border-border overflow-hidden">
              <div className="divide-y divide-border">
                {repairServices.map((service, index) => (
                  <Link
                    key={service.key}
                    to={`/booking?service=${encodeURIComponent(service.key)}`}
                    className="group flex items-center justify-between gap-4 px-5 sm:px-7 py-4 sm:py-5 transition-colors duration-200 hover:bg-secondary/50"
                  >
                    <div className="flex items-center gap-4 sm:gap-6 min-w-0">
                      <span className="text-xs font-mono text-muted-foreground group-hover:text-brand-accent-dark transition-colors w-5 shrink-0">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="text-base sm:text-lg font-semibold text-primary group-hover:translate-x-1 transition-transform duration-200 truncate">
                        {service.label}
                      </span>
                    </div>

                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-brand-accent-dark group-hover:translate-x-1 transition-all duration-200 shrink-0" />
                  </Link>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        {/* Clean Step Progression */}
        <div className="space-y-8">
          <ScrollRule />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((step, i) => (
              <Reveal key={step.num} delay={i * 60}>
                <div className="space-y-2.5 pt-1">
                  <span className="text-xs font-mono font-semibold text-brand-accent-ink">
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
