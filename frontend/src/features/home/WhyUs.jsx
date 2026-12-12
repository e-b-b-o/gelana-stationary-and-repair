import FeatureCard from "./FeatureCard";
import { ShieldCheck, Wrench, Clock, BadgeDollarSign } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

function WhyUs() {
  const { t } = useLanguage();

  const features = [
    {
      key: "quality",
      icon: <ShieldCheck className="w-6 h-6 text-brand-accent-dark" strokeWidth={1.75} />,
      title: t("whyUs.qualityProducts"),
      description: t("whyUs.qualityDesc"),
    },
    {
      key: "expert",
      icon: <Wrench className="w-6 h-6 text-primary" strokeWidth={1.75} />,
      title: t("whyUs.expertRepair"),
      description: t("whyUs.expertDesc"),
    },
    {
      key: "fast",
      icon: <Clock className="w-6 h-6 text-primary" strokeWidth={1.75} />,
      title: t("whyUs.fastService"),
      description: t("whyUs.fastDesc"),
    },
    {
      key: "price",
      icon: <BadgeDollarSign className="w-6 h-6 text-primary" strokeWidth={1.75} />,
      title: t("whyUs.affordablePrices"),
      description: t("whyUs.affordableDesc"),
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 space-y-10">
      <Reveal>
        <SectionHeading
          title={t("whyUs.title")}
          subtitle={t("whyUs.subtitle")}
          align="center"
        />
      </Reveal>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        {features.map((item, i) => (
          <Reveal key={item.key} delay={i * 50}>
            <FeatureCard
              icon={item.icon}
              title={item.title}
              description={item.description}
            />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export default WhyUs;
