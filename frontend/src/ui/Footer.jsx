import { NavLink } from "react-router-dom";
import { useLanguage } from "../i18n/LanguageContext";

function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Top Footer */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold">{t("footer.brand")}</h2>
            <p className="text-sm text-muted-foreground">
              {t("footer.tagline")}
            </p>
          </div>

          {/* Navigation */}
          <div className="space-y-4">
            <h3 className="font-semibold text-sm">{t("footer.navigate")}</h3>

            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <NavLink to="/">{t("nav.home")}</NavLink>
              <NavLink to="/products">{t("nav.products")}</NavLink>
              <NavLink to="/booking">{t("nav.booking")}</NavLink>
            </div>
          </div>

          {/* Services */}
          <div className="space-y-4">
            <h3 className="font-semibold text-sm">{t("footer.services")}</h3>

            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <NavLink to="/products" className="hover:text-primary transition-colors">
                {t("footer.stationery")}
              </NavLink>
              <NavLink to="/products" className="hover:text-primary transition-colors">
                {t("footer.laptopParts")}
              </NavLink>
              <NavLink to="/booking" className="hover:text-primary transition-colors">
                {t("footer.repairServices")}
              </NavLink>
            </div>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="font-semibold text-sm">{t("footer.contact")}</h3>

            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <p>{t("footer.address")}</p>
              <p>{t("footer.phone")}</p>
              <p>{t("footer.email")}</p>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-200 mt-12 pt-6 flex flex-col sm:flex-row justify-between gap-4 text-sm text-muted-foreground">
          <p>{t("footer.rights")}</p>

          <a
            href="mailto:support@gelanatech.com"
            className="hover:text-primary transition-colors"
          >
            {t("footer.contactLink")}
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
