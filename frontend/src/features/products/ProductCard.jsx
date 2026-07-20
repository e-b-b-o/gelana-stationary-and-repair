import { Button } from "@/components/ui/button";
import { formatCurrency } from "../../utils/formatCurrency";
import { Star, Heart, BadgeCheck } from "lucide-react";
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

  const handleAddWishlist = (e) => {
    e.preventDefault();
    toggleWishlist(product);
  };

  const handleAdd = (e) => {
    e.preventDefault();
    addItem(product);

    setIsAdded(true);

    setTimeout(() => {
      setIsAdded(false);
    }, 2000);
  };

  return (
    <Link
      to={`/products/${product.id}`}
      className="block relative space-y-3 p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 hover:scale-[1.02] bg-white animate-fade-in-up"
    >
      <button
        className="absolute right-6 top-6 z-10"
        onClick={handleAddWishlist}
        aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
      >
        <Heart
          className={
            isWishlisted
              ? "w-7 h-7 fill-red-500 text-red-500"
              : "w-7 h-7 text-primary"
          }
        />
      </button>
      <img
        src={getImageUrl(product.image, 400)}
        alt={product.name}
        loading="lazy"
        className="h-60 w-full object-cover rounded-lg"
      />
      <div>
        <h3 className="font-bold text-base">{product.name}</h3>
        <p className="text-muted-foreground text-xs uppercase">
          {product.category}
        </p>
        <p className="font-bold text-base">
          {formatCurrency(parseInt(product.price))}
        </p>
        <span className="font-semibold text-sm inline-flex items-center gap-1">
          {product.rating}
          <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
        </span>
      </div>
      <div className="w-full flex gap-4">
        <Button size="sm" onClick={handleAdd} disabled={isAdded}>
          {t("products.addToCart")}
        </Button>
        {isAdded && (
          <div className="flex justify-center items-center gap-1 bg-green-500 text-white px-2 py-1 rounded-md">
            <BadgeCheck className="w-4 h-4 cursor-default" />
            <span className="text-sm">{t("common.success")?.toLowerCase() || "added"}</span>
          </div>
        )}
      </div>
    </Link>
  );
}

export default ProductCard;
