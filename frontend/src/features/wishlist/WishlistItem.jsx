import { BadgeCheck, Check, X, ShoppingBag } from "lucide-react";
import { formatCurrency } from "../../utils/formatCurrency";
import { Button } from "@/components/ui/button";
import { useWishlist } from "./WishlistContext";
import { useCart } from "../cart/CartContext";
import { useState } from "react";
import { getImageUrl } from "../../utils/getImageUrl";
import { useLanguage } from "../../i18n/LanguageContext";

function WishlistItem({ product, isSelected = false, onToggleSelect }) {
  const { t } = useLanguage();
  const { toggleWishlist } = useWishlist();
  const { addItem } = useCart();
  const [isAdded, setIsAdded] = useState(false);

  const inStock = Number(product.stock) > 0;

  const handleAdd = () => {
    addItem(product);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
    }, 2000);
  };

  const handleCheckboxClick = (e) => {
    e.stopPropagation();
    if (onToggleSelect) onToggleSelect(product.id);
  };

  return (
    <div
      className={`flex gap-3.5 p-4 sm:gap-5 sm:p-6 transition-colors duration-200 ${
        isSelected ? "bg-brand-accent-soft/45" : "hover:bg-secondary/35"
      }`}
    >
      <button
        type="button"
        aria-label={`Select ${product.name}`}
        className="pt-1 shrink-0 cursor-pointer self-start"
        onClick={handleCheckboxClick}
      >
        {isSelected ? (
          <div className="flex h-5 w-5 items-center justify-center rounded-md border border-brand-accent-dark bg-brand-accent-dark text-white">
            <Check className="h-3.5 w-3.5" />
          </div>
        ) : (
          <div className="h-5 w-5 rounded-md border border-border-strong bg-card" />
        )}
      </button>

      <div className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-xl border border-border bg-secondary/70">
        <img
          src={getImageUrl(product.image, 200)}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </div>

      <div className="min-w-0 flex-1 flex flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm sm:text-base font-bold text-primary">
              {product.name}
            </h3>

            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
              <span className="uppercase tracking-wider font-semibold">
                {product.category}
              </span>
              {product.stock !== undefined && (
                <>
                  <span>·</span>
                  <span
                    className={
                      inStock
                        ? "text-emerald-700 font-semibold"
                        : "text-red-600 font-semibold"
                    }
                  >
                    {inStock ? t("products.inStock") : t("products.outOfStock")}
                  </span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            className="shrink-0 p-1.5 rounded-full text-muted-foreground hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
            onClick={() => toggleWishlist(product)}
            aria-label={t("adminExtra.removeFromWishlist")}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <span className="text-base sm:text-lg font-bold text-primary tabular-nums">
            {formatCurrency(product.price)}
          </span>

          <div className="flex items-center gap-2.5">
            <Button
              size="sm"
              variant={isAdded ? "accent" : "default"}
              onClick={handleAdd}
              disabled={isAdded || !inStock}
            >
              {isAdded ? (
                <>
                  <BadgeCheck className="w-4 h-4" />
                  <span>{t("cart.addedToCart")}</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>{t("products.addToCart")}</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default WishlistItem;
