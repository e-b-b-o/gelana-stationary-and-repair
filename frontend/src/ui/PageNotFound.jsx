import { Button } from "@/components/ui/button";
import { useLanguage } from "../i18n/LanguageContext";

function PageNotFound() {
  const { t } = useLanguage();

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center animate-fade-in-up">
      <p className="text-7xl md:text-8xl font-extrabold text-primary/15">404</p>
      <h1 className="mt-4 text-2xl md:text-3xl font-extrabold text-primary">
        {t("notFound.title")}
      </h1>
      <p className="mt-2 text-muted-foreground max-w-md">
        {t("notFound.description")}
      </p>
      <div className="mt-8 flex flex-col sm:flex-row gap-3">
        <Button to="/">{t("notFound.backHome")}</Button>
        <Button to="/products" variant="outline">
          {t("notFound.browseProducts")}
        </Button>
      </div>
    </div>
  );
}

export default PageNotFound;
