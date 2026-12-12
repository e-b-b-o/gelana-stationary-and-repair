import { NavLink } from "react-router-dom";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import { Button } from "@/components/ui/button";

function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="bg-primary text-primary-foreground mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 pb-10">
        {/* Editorial Sign-Off Banner */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-14 border-b border-white/15">
          <div className="space-y-3 max-w-xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-white/60">
              <span className="h-2 w-2 rounded-full bg-brand-accent" />
              {t("footer.brand")}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.06]">
              {t("cta.title")}
            </h2>
            <p className="text-sm sm:text-base text-white/70 max-w-md leading-relaxed">
              {t("footer.tagline")}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              to="/products"
              className="bg-white text-primary hover:text-white"
              size="lg"
            >
              {t("cta.shopProducts")}
              <ArrowUpRight className="w-4 h-4" />
            </Button>
            <Button to="/booking" variant="accent" size="lg">
              {t("cta.bookRepair")}
              <ArrowUpRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 py-12">
          {/* Brand Summary */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-brand-accent" />
              <span className="text-lg font-bold tracking-tight">
                {t("footer.brand")}
              </span>
            </div>
            <p className="text-sm text-white/65 leading-relaxed">
              {t("hero.subtitle")}
            </p>
          </div>

          {/* Navigate */}
          <div className="space-y-3.5">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-white/50">
              {t("footer.navigate")}
            </h3>
            <div className="flex flex-col gap-2.5 text-sm text-white/80">
              <NavLink to="/" className="hover:text-brand-accent transition-colors w-fit">
                {t("nav.home")}
              </NavLink>
              <NavLink to="/products" className="hover:text-brand-accent transition-colors w-fit">
                {t("nav.products")}
              </NavLink>
              <NavLink to="/booking" className="hover:text-brand-accent transition-colors w-fit">
                {t("nav.booking")}
              </NavLink>
              <NavLink to="/cart" className="hover:text-brand-accent transition-colors w-fit">
                {t("nav.cart")}
              </NavLink>
            </div>
          </div>

          {/* Services */}
          <div className="space-y-3.5">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-white/50">
              {t("footer.services")}
            </h3>
            <div className="flex flex-col gap-2.5 text-sm text-white/80">
              <NavLink
                to="/products?category=Stationary"
                className="hover:text-brand-accent transition-colors w-fit"
              >
                {t("footer.stationery")}
              </NavLink>
              <NavLink
                to="/products?category=Laptops"
                className="hover:text-brand-accent transition-colors w-fit"
              >
                {t("footer.laptopParts")}
              </NavLink>
              <NavLink
                to="/booking"
                className="hover:text-brand-accent transition-colors w-fit"
              >
                {t("footer.repairServices")}
              </NavLink>
              <NavLink
                to="/wishlist"
                className="hover:text-brand-accent transition-colors w-fit"
              >
                {t("nav.wishlist")}
              </NavLink>
            </div>
          </div>

          {/* Contact */}
          <div className="space-y-3.5">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-white/50">
              {t("footer.contact")}
            </h3>
            <div className="flex flex-col gap-3 text-sm text-white/80">
              <p className="inline-flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brand-accent shrink-0 mt-0.5" />
                <span>{t("footer.address")}</span>
              </p>
              <a
                href={`tel:${t("footer.phone").replace(/\s+/g, "")}`}
                className="inline-flex items-center gap-2.5 hover:text-brand-accent transition-colors w-fit"
              >
                <Phone className="w-4 h-4 text-brand-accent shrink-0" />
                <span>{t("footer.phone")}</span>
              </a>
              <a
                href={`mailto:${t("footer.email")}`}
                className="inline-flex items-center gap-2.5 hover:text-brand-accent transition-colors w-fit"
              >
                <Mail className="w-4 h-4 text-brand-accent shrink-0" />
                <span>{t("footer.email")}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="border-t border-white/15 pt-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs text-white/55">
          <p>{t("footer.rights")}</p>
          <a
            href="mailto:support@gelanatech.com"
            className="hover:text-white transition-colors"
          >
            {t("footer.contactLink")} — support@gelanatech.com
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
