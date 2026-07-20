import FeatureCard from "./FeatureCard";
import { ShieldCheck, Wrench, Clock, BadgeDollarSign } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";

function WhyUs() {
  const { t } = useLanguage();
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-6 md:space-y-8 animate-fade-in-up">
      <div className="text-center space-y-2">
        <h2 className="text-2xl sm:text-3xl font-bold">{t("whyUs.title")}</h2>
        <p className="text-sm md:text-base text-muted-foreground max-w-2xl mx-auto">
          {t("whyUs.subtitle")}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
        <FeatureCard
          icon={<ShieldCheck className="w-12 h-12 text-primary" strokeWidth={1.5} />}
          title={t("whyUs.qualityProducts")}
          description={t("whyUs.qualityDesc")}
        />

        <FeatureCard
          icon={<Wrench className="w-12 h-12 text-primary" strokeWidth={1.5} />}
          title={t("whyUs.expertRepair")}
          description={t("whyUs.expertDesc")}
        />

        <FeatureCard
          icon={<Clock className="w-12 h-12 text-primary" strokeWidth={1.5} />}
          title={t("whyUs.fastService")}
          description={t("whyUs.fastDesc")}
        />

        <FeatureCard
          icon={<BadgeDollarSign className="w-12 h-12 text-primary" strokeWidth={1.5} />}
          title={t("whyUs.affordablePrices")}
          description={t("whyUs.affordableDesc")}
        />
      </div>
    </section>
  );
}

export default WhyUs;
