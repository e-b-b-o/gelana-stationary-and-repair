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

  const isBookingRoute = location.pathname.includes("/booking");
  const isAuthRoute =
    location.pathname === "/login" || location.pathname === "/signup";
  const isCheckoutRoute =
    location.pathname.includes("/checkout") ||
    location.pathname.includes("/order");

  const contextLabel = isBookingRoute
    ? t("booking.professionalRepair")
    : isAuthRoute
    ? t("editorial.secureAccount")
    : isCheckoutRoute
    ? t("common.secureCheckout")
    : null;

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col font-sans text-primary">
      <ScrollToTop />

      {/* Editorial Minimal Header */}
      <header className="h-16 md:h-20 bg-card/90 backdrop-blur-md border-b border-border flex items-center px-4 sm:px-8 shrink-0 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {!isSuccessPage && (
              <button
                onClick={() => navigate(-1)}
                className="p-2 -ml-2 rounded-full border border-border bg-card hover:bg-secondary transition-colors text-muted-foreground hover:text-primary flex items-center justify-center group cursor-pointer shrink-0"
                aria-label={t("common.goBack")}
              >
                <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
              </button>
            )}
            <button
              type="button"
              className="font-bold text-lg sm:text-xl tracking-tight cursor-pointer flex items-center gap-2 text-primary whitespace-nowrap"
              onClick={() => navigate("/")}
            >
              <span className="h-2.5 w-2.5 rounded-full bg-brand-accent shrink-0" />
              <span>{t("nav.brand") || "GelanaTech"}</span>
            </button>
          </div>

          {contextLabel && (
            <div className="hidden sm:inline-flex items-center gap-2 rounded-full border border-border bg-secondary/70 px-3.5 py-1 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider shrink-0">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-accent" />
              <span>{contextLabel}</span>
            </div>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 lg:py-12">
        <div className="w-full max-w-6xl mx-auto flex flex-col items-center">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default FocusedLayout;
