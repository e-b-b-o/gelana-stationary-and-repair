import { useLocation, NavLink } from "react-router-dom";
import { ShoppingCart, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import MobileMenu from "./MobileMenu";
import { useState, useEffect } from "react";
import { useAuth } from "../features/auth/AuthContext";
import UserDropdown from "../features/auth/UserDropdown";
import { useCart } from "../features/cart/CartContext";
import { useLanguage } from "../i18n/LanguageContext";
import LanguageSwitcher from "./LanguageSwitcher";

function BrandMark() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="48" height="48" rx="12" fill="#222222" />
      <path
        d="M24 12C17.373 12 12 17.373 12 24C12 30.627 17.373 36 24 36C29.523 36 34.172 32.268 35.573 27.186H24V22.5H36V24C36 33.941 30.627 40 24 40C15.163 40 8 32.837 8 24C8 15.163 15.163 8 24 8C28.88 8 33.252 10.184 36.188 13.627L32.64 16.652C30.562 14.212 27.46 12 24 12Z"
        fill="#F8F8F8"
      />
      <circle cx="35.5" cy="14.5" r="4.2" fill="#FF5A36" />
    </svg>
  );
}

function Navbar() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated } = useAuth();
  const { totalItems } = useCart();
  const { t } = useLanguage();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = [
    { to: "/", label: t("nav.home"), end: true },
    { to: "/products", label: t("nav.products") },
    { to: "/booking", label: t("nav.booking") },
  ];

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ${
          scrolled
            ? "bg-background/90 backdrop-blur-md border-b border-border shadow-[0_4px_20px_-14px_rgba(34,34,34,0.18)]"
            : "bg-background/75 backdrop-blur-sm border-b border-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex justify-between items-center gap-4">
          {/* LEFT: Mobile Trigger + Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setIsOpen(true)}
              className="md:hidden p-2 -ml-2 rounded-full text-foreground hover:bg-secondary transition-colors"
              aria-label={t("nav.openMenu") || "Open Menu"}
            >
              <Menu className="w-5 h-5" />
            </button>
            <NavLink
              to="/"
              className="inline-flex items-center gap-2.5 font-bold text-lg sm:text-xl tracking-tight text-primary whitespace-nowrap group"
            >
              <BrandMark />
              <span className="group-hover:opacity-80 transition-opacity">
                {t("nav.brand") || "GelanaTech"}
              </span>
            </NavLink>
          </div>

          {/* CENTER: Desktop Editorial Pill Nav */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-1 rounded-full border border-border bg-card/90 p-1 shadow-2xs"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:text-primary hover:bg-secondary/70"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-brand-accent"
                      />
                    )}
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* RIGHT: Language, Cart, Account */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <LanguageSwitcher />

            <NavLink
              to="/cart"
              aria-label={`${t("nav.cart") || "Cart"} (${totalItems})`}
              className={`relative inline-flex items-center gap-1.5 h-9 px-3 rounded-full border text-sm font-semibold transition-all duration-200 ${
                location.pathname === "/cart"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:border-border-strong hover:bg-secondary"
              }`}
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span
                className={`inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-[11px] font-bold transition-colors ${
                  totalItems > 0
                    ? "bg-brand-accent-dark text-white"
                    : "bg-secondary text-muted-foreground"
                }`}
              >
                {totalItems}
              </span>
            </NavLink>

            {isAuthenticated ? (
              <UserDropdown />
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Button to="/login" variant="ghost" size="sm">
                  {t("nav.login")}
                </Button>
                <Button to="/signup" size="sm">
                  {t("nav.signup")}
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>
      <MobileMenu setIsOpen={setIsOpen} isOpen={isOpen} />
    </>
  );
}

export default Navbar;
