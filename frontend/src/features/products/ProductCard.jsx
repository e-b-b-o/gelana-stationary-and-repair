import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "../../utils/formatCurrency";
import { Star, Heart, Check, ShoppingBag } from "lucide-react";
import { useCart } from "../cart/CartContext";
import { useState } from "react";
import { useWishlist } from "../wishlist/WishlistContext";
import { Link } from "react-router-dom";
import { getImageUrl } from "../../utils/getImageUrl";
import { useLanguage } from "../../i18n/LanguageContext";

function ProductCard({ product }) {
  const { t } = useLanguage();
  const [isAdded, setIsAdded] = useState(false);
  const { addItem } = useCart();
  const { toggleWishlist, wishlistItems } = useWishlist();

  const isWishlisted = wishlistItems.some((item) => item.id === product.id);
  const outOfStock = product.stock !== undefined && Number(product.stock) === 0;

  const handleAddWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addItem(product);

    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
    }, 1800);
  };

  return (
    <Link
      to={`/products/${product.id}`}
      className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-3.5 shadow-[var(--shadow-editorial)] hover:shadow-[var(--shadow-editorial-lg)] hover:border-border-strong transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1"
    >
      <div>
        {/* Image Tray */}
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-secondary/70">
          <img
            src={getImageUrl(product.image, 500)}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
          />

          {/* Top-left Stock or Category pill */}
          {outOfStock ? (
            <Badge
              variant="destructive"
              className="absolute left-2.5 top-2.5 shadow-xs"
            >
              {t("products.outOfStock")}
            </Badge>
          ) : (
            <span className="absolute left-2.5 top-2.5 rounded-full bg-card/90 backdrop-blur-xs border border-border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-foreground">
              {product.category}
            </span>
          )}

          {/* Top-right Wishlist Heart */}
          <button
            type="button"
            onClick={handleAddWishlist}
            aria-label={
              isWishlisted
                ? t("products.removeFromWishlist")
                : t("products.addToWishlist")
            }
            className={`absolute right-2.5 top-2.5 z-10 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-xs transition-all duration-200 cursor-pointer ${
              isWishlisted
                ? "bg-brand-accent-soft border-brand-accent/30 text-brand-accent-dark scale-105"
                : "bg-card/90 border-border text-primary hover:bg-card hover:scale-105"
            }`}
          >
            <Heart
              className={`w-4 h-4 ${
                isWishlisted ? "fill-brand-accent-dark text-brand-accent-dark" : ""
              }`}
            />
          </button>
        </div>

        {/* Metadata */}
        <div className="px-1 pt-3.5 pb-4 space-y-1.5">
          <h3 className="font-bold text-base tracking-tight text-primary line-clamp-1 group-hover:text-brand-accent-dark transition-colors">
            {product.name}
          </h3>

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <p className="font-bold text-base sm:text-lg tracking-tight text-primary tabular-nums">
              {formatCurrency(Number(product.price))}
            </p>
            {product.rating !== undefined && product.rating !== null && (
              <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-foreground">
                <Star className="h-3.5 w-3.5 fill-brand-accent text-brand-accent" />
                <span>{Number(product.rating).toFixed(1)}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Action */}
      <Button
        size="sm"
        variant={isAdded ? "accent" : "default"}
        onClick={handleAdd}
        disabled={isAdded || outOfStock}
        className="w-full"
      >
        {isAdded ? (
          <>
            <Check className="w-4 h-4" />
            <span>{t("cart.addedToCart")}</span>
          </>
        ) : outOfStock ? (
          <span>{t("products.outOfStock")}</span>
        ) : (
          <>
            <ShoppingBag className="w-4 h-4" />
            <span>{t("products.addToCart")}</span>
          </>
        )}
      </Button>
    </Link>
  );
}

export default ProductCard;
