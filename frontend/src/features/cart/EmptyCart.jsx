import EmptyState from "../../ui/EmptyState";
import { ShoppingCart } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";

export function EmptyCart() {
  const { t } = useLanguage();
  return (
    <EmptyState
      icon={ShoppingCart}
      title={t("cart.empty")}
      description={t("cart.emptyDesc")}
      actionText={t("cart.continueShopping")}
      actionTo="/products"
    />
  );
}
