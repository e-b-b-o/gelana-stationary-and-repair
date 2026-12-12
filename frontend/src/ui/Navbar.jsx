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
      width="26"
      height="26"
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="48" height="48" rx="11" fill="#222222" />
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
      setScrolled(window.scrollY > 12);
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
        className={`sticky top-0 z-40 w-full bg-card/95 backdrop-blur-md border-b transition-shadow duration-300 ${
          scrolled
            ? "border-border shadow-[0_6px_24px_-16px_rgba(34,34,34,0.16)]"
            : "border-border/70"
        }`}
      >
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex justify-between items-center gap-4">
          {/* LEFT: Mobile Menu Trigger + Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setIsOpen(true)}
              className="md:hidden p-2 -ml-2 rounded-lg text-foreground hover:bg-secondary transition-colors"
              aria-label={t("nav.openMenu") || "Open Menu"}
            >
              <Menu className="w-5 h-5" />
            </button>
            <NavLink
              to="/"
              className="inline-flex items-center gap-2.5 font-bold text-lg tracking-tight text-primary whitespace-nowrap"
            >
              <BrandMark />
              <span>{t("nav.brand") || "GelanaTech"}</span>
            </NavLink>
          </div>

          {/* CENTER: Clean Editorial Navigation Links */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative py-1 text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? "text-primary font-semibold"
                      : "text-muted-foreground hover:text-primary"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-brand-accent"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* RIGHT: Language, Cart, Account */}
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <LanguageSwitcher />

            <NavLink
              to="/cart"
              aria-label={`${t("nav.cart") || "Cart"} (${totalItems})`}
              className={`relative inline-flex items-center gap-2 h-9 px-3 rounded-[10px] border text-sm font-semibold transition-colors duration-200 ${
                location.pathname === "/cart"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-secondary"
              }`}
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span
                className={`text-xs font-bold tabular-nums ${
                  totalItems > 0 && location.pathname !== "/cart"
                    ? "text-brand-accent-dark"
                    : ""
                }`}
              >
                {totalItems}
              </span>
            </NavLink>

            {isAuthenticated ? (
              <UserDropdown />
            ) : (
              <div className="hidden sm:flex items-center gap-2 pl-1">
                <Button to="/login" variant="ghost" size="sm">
                  {t("nav.login")}
                </Button>
                <Button to="/signup" variant="accent" size="sm">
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
