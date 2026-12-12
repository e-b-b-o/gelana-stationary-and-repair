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
      className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-3.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-border-strong hover:shadow-[var(--shadow-editorial)]"
    >
      <div>
        {/* Clean Unobstructed Image Frame */}
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-secondary/60">
          <img
            src={getImageUrl(product.image, 500)}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
          />

          {/* Functional Availability Badge Only When Out of Stock */}
          {outOfStock && (
            <Badge
              variant="destructive"
              className="absolute left-2.5 top-2.5 shadow-xs"
            >
              {t("products.outOfStock")}
            </Badge>
          )}

          {/* Wishlist Toggle */}
          <button
            type="button"
            onClick={handleAddWishlist}
            aria-label={
              isWishlisted
                ? t("products.removeFromWishlist")
                : t("products.addToWishlist")
            }
            className={`absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-lg border backdrop-blur-xs transition-colors duration-200 cursor-pointer ${
              isWishlisted
                ? "bg-brand-accent-soft border-brand-accent/30 text-brand-accent-dark"
                : "bg-card/90 border-border text-primary hover:bg-card"
            }`}
          >
            <Heart
              className={`w-4 h-4 ${
                isWishlisted ? "fill-brand-accent-dark text-brand-accent-dark" : ""
              }`}
            />
          </button>
        </div>

        {/* Product Details */}
        <div className="px-1 pt-3.5 pb-4 space-y-1">
          {product.category && (
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {product.category}
            </p>
          )}

          <h3 className="font-bold text-base tracking-tight text-primary line-clamp-1 group-hover:text-brand-accent-dark transition-colors">
            {product.name}
          </h3>

          <div className="flex items-center justify-between gap-2 pt-1">
            <p className="font-bold text-base text-primary tabular-nums">
              {formatCurrency(Number(product.price))}
            </p>
            {product.rating !== undefined && product.rating !== null && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground">
                <Star className="h-3.5 w-3.5 fill-brand-accent text-brand-accent" />
                <span className="text-primary">{Number(product.rating).toFixed(1)}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Add to Cart */}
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
