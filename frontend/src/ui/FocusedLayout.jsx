import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import ScrollToTop from "./ScrollToTop";
import { useLanguage } from "../i18n/LanguageContext";

function FocusedLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();

  const isSuccessPage =
    location.pathname.includes("/confirmation") ||
    location.pathname.includes("/success");

  const isCheckoutRoute =
    location.pathname.includes("/checkout") ||
    location.pathname.includes("/order");

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col font-sans text-primary">
      <ScrollToTop />

      <header className="h-16 md:h-[72px] bg-card/95 backdrop-blur-md border-b border-border flex items-center px-4 sm:px-8 shrink-0 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {!isSuccessPage && (
              <button
                onClick={() => navigate(-1)}
                className="p-2 -ml-2 rounded-lg border border-border bg-card hover:bg-secondary transition-colors text-muted-foreground hover:text-primary flex items-center justify-center group cursor-pointer shrink-0"
                aria-label={t("common.goBack")}
              >
                <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
              </button>
            )}
            <button
              type="button"
              className="font-bold text-lg tracking-tight cursor-pointer flex items-center gap-2 text-primary whitespace-nowrap"
              onClick={() => navigate("/")}
            >
              <span>{t("nav.brand") || "GelanaTech"}</span>
            </button>
          </div>

          {isCheckoutRoute && (
            <span className="hidden sm:inline text-xs font-semibold text-muted-foreground uppercase tracking-widest">
              {t("common.secureCheckout")}
            </span>
          )}
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 lg:py-12">
        <div className="w-full max-w-6xl mx-auto flex flex-col items-center">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default FocusedLayout;
