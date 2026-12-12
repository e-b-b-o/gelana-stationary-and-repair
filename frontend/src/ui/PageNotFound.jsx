import { Button } from "@/components/ui/button";
import { useLanguage } from "../i18n/LanguageContext";
import { ArrowLeft, Compass } from "lucide-react";

function PageNotFound() {
  const { t } = useLanguage();

  return (
    <div className="min-h-[70vh] w-full flex flex-col items-center justify-center px-4 py-12 text-center animate-fade-in-up">
      <div className="max-w-xl mx-auto bg-card border border-border rounded-3xl p-8 sm:p-14 shadow-[var(--shadow-editorial)]">
        <div className="inline-flex items-center gap-2 rounded-full bg-brand-accent-soft px-3.5 py-1 text-xs font-semibold text-brand-accent-ink mb-6">
          <Compass className="w-3.5 h-3.5" />
          <span>404</span>
        </div>

        <p className="text-7xl sm:text-8xl font-bold tracking-tighter text-primary leading-none">
          404<span className="text-brand-accent">.</span>
        </p>

        <h1 className="mt-5 text-2xl sm:text-3xl font-bold tracking-tight text-primary">
          {t("notFound.title")}
        </h1>

        <p className="mt-3 text-muted-foreground text-sm sm:text-base max-w-md mx-auto leading-relaxed">
          {t("notFound.description")}
        </p>

        <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
          <Button to="/" size="lg">
            <ArrowLeft className="w-4 h-4" />
            {t("notFound.backHome")}
          </Button>
          <Button to="/products" variant="outline" size="lg">
            {t("notFound.browseProducts")}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default PageNotFound;
