import { NavLink } from "react-router-dom";
import { useLanguage } from "../i18n/LanguageContext";

function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-card border-t border-border text-foreground">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-16 pb-10">
        {/* Main 4-Column Footer */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12">
          {/* Brand Summary (4 cols) */}
          <div className="lg:col-span-4 space-y-3 max-w-xs">
            <NavLink
              to="/"
              className="inline-flex items-center gap-2.5 font-bold text-lg tracking-tight text-primary"
            >
              <span className="h-2.5 w-2.5 rounded-full bg-brand-accent" />
              <span>{t("footer.brand")}</span>
            </NavLink>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {t("footer.tagline")}
            </p>
          </div>

          {/* Navigate (2 cols) */}
          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="text-xs font-semibold text-muted-foreground">
              {t("footer.navigate")}
            </h3>
            <nav className="flex flex-col gap-2.5 text-sm font-medium text-primary">
              <NavLink to="/" className="hover:text-brand-accent-dark transition-colors w-fit">
                {t("nav.home")}
              </NavLink>
              <NavLink to="/products" className="hover:text-brand-accent-dark transition-colors w-fit">
                {t("nav.products")}
              </NavLink>
              <NavLink to="/booking" className="hover:text-brand-accent-dark transition-colors w-fit">
                {t("nav.booking")}
              </NavLink>
              <NavLink to="/cart" className="hover:text-brand-accent-dark transition-colors w-fit">
                {t("nav.cart")}
              </NavLink>
            </nav>
          </div>

          {/* Services & Account (3 cols) */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="text-xs font-semibold text-muted-foreground">
              {t("footer.services")}
            </h3>
            <nav className="flex flex-col gap-2.5 text-sm font-medium text-primary">
              <NavLink
                to="/products?category=Stationary"
                className="hover:text-brand-accent-dark transition-colors w-fit"
              >
                {t("footer.stationery")}
              </NavLink>
              <NavLink
                to="/products?category=Laptops"
                className="hover:text-brand-accent-dark transition-colors w-fit"
              >
                {t("footer.laptopParts")}
              </NavLink>
              <NavLink
                to="/booking"
                className="hover:text-brand-accent-dark transition-colors w-fit"
              >
                {t("footer.repairServices")}
              </NavLink>
              <NavLink
                to="/wishlist"
                className="hover:text-brand-accent-dark transition-colors w-fit"
              >
                {t("nav.wishlist")}
              </NavLink>
            </nav>
          </div>

          {/* Contact (3 cols) */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="text-xs font-semibold text-muted-foreground">
              {t("footer.contact")}
            </h3>
            <div className="flex flex-col gap-2.5 text-sm text-primary">
              <a
                href={`mailto:${t("footer.email")}`}
                className="font-medium hover:text-brand-accent-dark transition-colors w-fit"
              >
                {t("footer.email")}
              </a>
              <a
                href={`tel:${t("footer.phone").replace(/\s+/g, "")}`}
                className="font-medium hover:text-brand-accent-dark transition-colors w-fit"
              >
                {t("footer.phone")}
              </a>
              <p className="text-muted-foreground leading-relaxed">
                {t("footer.address")}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="border-t border-border pt-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs text-muted-foreground">
          <p>{t("footer.rights")}</p>
          <a
            href={`mailto:${t("footer.email")}`}
            className="hover:text-primary transition-colors font-medium"
          >
            {t("footer.contactLink")}
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
