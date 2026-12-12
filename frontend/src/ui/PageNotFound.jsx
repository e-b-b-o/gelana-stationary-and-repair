import { Button } from "@/components/ui/button";
import { useLanguage } from "../i18n/LanguageContext";
import { ArrowLeft } from "lucide-react";

function PageNotFound() {
  const { t } = useLanguage();

  return (
    <div className="min-h-[65vh] w-full flex flex-col items-center justify-center px-4 py-12 text-center animate-fade-in-up">
      <div className="max-w-lg mx-auto space-y-5">
        <p className="text-7xl sm:text-8xl font-bold tracking-tighter text-primary leading-none">
          404<span className="text-brand-accent">.</span>
        </p>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary">
          {t("notFound.title")}
        </h1>

        <p className="text-muted-foreground text-sm sm:text-base max-w-md mx-auto leading-relaxed">
          {t("notFound.description")}
        </p>

        <div className="pt-3 flex flex-col sm:flex-row justify-center gap-3">
          <Button to="/" size="lg">
            <ArrowLeft className="w-4 h-4" />
            <span>{t("notFound.backHome")}</span>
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
