import EmptyState from "../../ui/EmptyState";
import { Heart } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";

export function EmptyWishlist() {
  const { t } = useLanguage();

  return (
    <EmptyState
      icon={Heart}
      title={t("wishlist.emptyTitle")}
      description={t("wishlist.emptyDescAlt")}
      actionText={t("wishlist.exploreProducts")}
      actionTo="/products"
    />
  );
}
