import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import ScrollToTop from "./ScrollToTop";
import { useLanguage } from "../i18n/LanguageContext";

function FocusedLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();

  // Optionally hide the back button on success pages where going back doesn't make sense
  const isSuccessPage =
    location.pathname.includes("/confirmation") ||
    location.pathname.includes("/success");

  return (
    <div className="min-h-[100dvh] bg-gray-50 flex flex-col font-sans text-primary">
      <ScrollToTop />

      {/* Minimal Header */}
      <header className="h-16 md:h-20 bg-white border-b border-gray-200 flex items-center px-4 sm:px-8 shrink-0">
        <div className="max-w-screen-xl mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-4">
            {!isSuccessPage && (
              <button
                onClick={() => navigate(-1)}
                className="p-2 -ml-2 rounded-full hover:bg-gray-100 transition-colors text-gray-500 hover:text-primary flex items-center justify-center group"
                aria-label={t("common.goBack")}
              >
                <ChevronLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
              </button>
            )}
            <div
              className="font-extrabold text-xl tracking-tight cursor-pointer flex items-center"
              onClick={() => navigate("/")}
            >
              Gelana.
            </div>
          </div>

          <div className="text-xs font-medium text-gray-400 uppercase tracking-widest hidden sm:block">
            {t("common.secureCheckout")}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 overflow-y-auto">
        <div className="w-full max-w-screen-xl mx-auto flex flex-col items-center">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default FocusedLayout;
