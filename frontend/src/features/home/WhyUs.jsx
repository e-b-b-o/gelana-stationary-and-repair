import FeatureCard from "./FeatureCard";
import { ShieldCheck, Wrench, Clock, BadgeDollarSign } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

function WhyUs() {
  const { t } = useLanguage();

  const features = [
    {
      index: "01",
      icon: <ShieldCheck className="w-6 h-6" strokeWidth={1.75} />,
      title: t("whyUs.qualityProducts"),
      description: t("whyUs.qualityDesc"),
    },
    {
      index: "02",
      icon: <Wrench className="w-6 h-6" strokeWidth={1.75} />,
      title: t("whyUs.expertRepair"),
      description: t("whyUs.expertDesc"),
    },
    {
      index: "03",
      icon: <Clock className="w-6 h-6" strokeWidth={1.75} />,
      title: t("whyUs.fastService"),
      description: t("whyUs.fastDesc"),
    },
    {
      index: "04",
      icon: <BadgeDollarSign className="w-6 h-6" strokeWidth={1.75} />,
      title: t("whyUs.affordablePrices"),
      description: t("whyUs.affordableDesc"),
    },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-10">
      <Reveal>
        <SectionHeading
          eyebrow={t("editorial.whyUsEyebrow")}
          title={t("whyUs.title")}
          subtitle={t("whyUs.subtitle")}
          align="center"
        />
      </Reveal>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        {features.map((item, i) => (
          <Reveal key={item.index} delay={i * 70}>
            <FeatureCard
              index={item.index}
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
