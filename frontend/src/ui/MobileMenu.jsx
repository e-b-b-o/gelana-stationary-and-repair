import { NavLink } from "react-router-dom";
import { X, ArrowRight, Heart, ClipboardList, Wrench, CircleUserRound } from "lucide-react";
import { useAuth } from "../features/auth/AuthContext";
import { Button } from "@/components/ui/button";
import { useLanguage } from "../i18n/LanguageContext";

function MobileMenu({ setIsOpen, isOpen }) {
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();

  const primaryLinks = [
    { to: "/", label: t("nav.home"), end: true },
    { to: "/products", label: t("nav.products") },
    { to: "/booking", label: t("nav.booking") },
  ];

  const accountLinks = [
    { to: "/profile", label: t("auth.myProfile"), icon: CircleUserRound },
    { to: "/wishlist", label: t("nav.wishlist"), icon: Heart },
    { to: "/orders", label: t("auth.myOrders"), icon: ClipboardList },
    { to: "/my-bookings", label: t("auth.myBookings"), icon: Wrench },
  ];

  return (
    <>
      <div
        className={`fixed inset-0 bg-primary/40 backdrop-blur-xs z-50 transition-opacity duration-300 md:hidden ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setIsOpen(false)}
      />

      <aside
        aria-label="Mobile navigation"
        className={`md:hidden flex flex-col fixed top-0 left-0 h-full w-[84%] max-w-sm bg-card border-r border-border shadow-2xl transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] z-50 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex justify-between items-center border-b border-border px-5 h-16 w-full">
          <NavLink
            to="/"
            onClick={() => setIsOpen(false)}
            className="font-bold text-lg tracking-tight text-primary whitespace-nowrap"
          >
            {t("nav.brand") || "GelanaTech"}
          </NavLink>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 -mr-2 text-muted-foreground hover:text-primary hover:bg-secondary transition rounded-lg"
            aria-label={t("nav.closeMenu") || "Close Menu"}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col flex-1 overflow-y-auto px-5 py-6 justify-between gap-8">
          <div className="space-y-1">
            {primaryLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center justify-between rounded-xl px-4 py-3.5 transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-secondary text-primary"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="text-base font-semibold">{link.label}</span>
                    <ArrowRight
                      className={`w-4 h-4 transition-transform group-hover:translate-x-0.5 ${
                        isActive ? "text-brand-accent" : "text-muted-foreground"
                      }`}
                    />
                  </>
                )}
              </NavLink>
            ))}

            {isAuthenticated && (
              <div className="pt-5 mt-5 border-t border-border space-y-1">
                {accountLinks.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setIsOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-secondary text-primary font-semibold"
                          : "text-muted-foreground hover:text-primary hover:bg-secondary/60"
                      }`
                    }
                  >
                    <item.icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </div>
            )}
          </div>

          {!isAuthenticated && (
            <div className="pt-4 border-t border-border space-y-2.5">
              <Button
                to="/login"
                variant="outline"
                className="w-full justify-center"
                onClick={() => setIsOpen(false)}
              >
                {t("nav.login")}
              </Button>
              <Button
                to="/signup"
                variant="accent"
                className="w-full justify-center"
                onClick={() => setIsOpen(false)}
              >
                {t("nav.signup")}
              </Button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

export default MobileMenu;
