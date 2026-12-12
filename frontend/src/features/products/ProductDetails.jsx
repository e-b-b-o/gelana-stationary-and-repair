import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ShoppingCart, Heart, CheckCircle, Star, ArrowLeft, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getProduct, getProducts } from "./productService";
import ProductReviews from "./ProductReviews";
import { useCart } from "../cart/CartContext";
import { useWishlist } from "../wishlist/WishlistContext";
import { formatCurrency } from "../../utils/formatCurrency";
import { getImageUrl } from "../../utils/getImageUrl";
import { useLanguage } from "../../i18n/LanguageContext";

export default function ProductDetails() {
  const { id } = useParams();
  const { t } = useLanguage();
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const { addItem } = useCart();
  const { toggleWishlist, wishlistItems } = useWishlist();

  const [quantity, setQuantity] = useState(1);
  const [isAdded, setIsAdded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const fetchedProduct = await getProduct(id);
        setProduct(fetchedProduct);
        setQuantity(1);
        if (fetchedProduct) {
          const related = await getProducts({
            category: fetchedProduct.category,
            limit: 5,
          });
          setRelatedProducts(
            related.products
              .filter((p) => p.id !== fetchedProduct.id)
              .slice(0, 4)
          );
        }
      } catch (error) {
        console.error("Error loading product:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [id]);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 animate-fade-in-up">
        <div className="w-36 h-8 bg-secondary rounded-full animate-pulse mb-6" />
        <div className="rounded-3xl bg-card border border-border p-6 sm:p-10 grid lg:grid-cols-2 gap-8 lg:gap-12">
          <div className="bg-secondary rounded-2xl h-[280px] sm:h-[360px] lg:h-[440px] animate-pulse" />
          <div className="space-y-4 py-2">
            <div className="w-24 h-6 bg-secondary rounded-full animate-pulse" />
            <div className="w-3/4 h-9 bg-secondary rounded-xl animate-pulse" />
            <div className="w-32 h-8 bg-secondary rounded-xl animate-pulse" />
            <div className="space-y-2 pt-4">
              <div className="w-full h-4 bg-secondary rounded animate-pulse" />
              <div className="w-full h-4 bg-secondary rounded animate-pulse" />
              <div className="w-2/3 h-4 bg-secondary rounded animate-pulse" />
            </div>
            <div className="flex gap-3 pt-6">
              <div className="flex-1 h-12 bg-secondary rounded-full animate-pulse" />
              <div className="w-36 h-12 bg-secondary rounded-full animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="max-w-md bg-card border border-border rounded-3xl p-8 text-center space-y-4 shadow-[var(--shadow-editorial)]">
          <h2 className="text-2xl font-bold text-primary">
            {t("errors.pageNotFound") || "Product not found"}
          </h2>
          <p className="text-muted-foreground text-sm">
            {t("errors.pageNotFoundDesc") ||
              "This product doesn't exist or may have been removed."}
          </p>
          <Button to="/products">
            {t("productDetails.backToProducts") || "Back to Products"}
          </Button>
        </div>
      </div>
    );
  }

  const isWishlisted = wishlistItems.some((item) => item.id === product.id);
  const outOfStock = product.stock === 0;

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) addItem(product);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  const handleRatingChange = async () => {
    try {
      const refreshed = await getProduct(id);
      setProduct(refreshed);
    } catch {
      // Keep showing current rating rather than breaking the page
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 animate-fade-in">
      {/* BACK LINK */}
      <div className="mb-6">
        <Button to="/products" variant="minimal" size="sm" className="rounded-full">
          <ArrowLeft className="w-4 h-4" />
          <span>{t("productDetails.backToProducts")}</span>
        </Button>
      </div>

      {/* MAIN PRODUCT SURFACE */}
      <div className="bg-card rounded-3xl shadow-[var(--shadow-editorial)] border border-border p-5 sm:p-8 lg:p-10 mb-14">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT: GALLERY TRAY (6 cols) */}
          <div className="lg:col-span-6 rounded-2xl bg-secondary/75 border border-border flex items-center justify-center p-6 sm:p-10 min-h-[280px] sm:min-h-[380px] lg:min-h-[460px] overflow-hidden">
            <img
              src={getImageUrl(product.image, 900)}
              alt={product.name}
              className="max-w-full max-h-[380px] object-contain rounded-xl transition-transform duration-500 hover:scale-[1.03]"
            />
          </div>

          {/* RIGHT: EDITORIAL DETAILS (6 cols) */}
          <div className="lg:col-span-6 space-y-5 lg:pt-2">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <Badge variant="accent" className="uppercase tracking-wider">
                {product.category}
              </Badge>

              {product.rating !== undefined && product.rating !== null && (
                <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1">
                  <Star className="w-4 h-4 fill-brand-accent text-brand-accent" />
                  <span className="font-bold text-sm text-primary">
                    {Number(product.rating).toFixed(1)}
                  </span>
                </div>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-primary leading-[1.12]">
              {product.name}
            </h1>

            <div className="text-3xl font-bold tracking-tight text-primary tabular-nums">
              {formatCurrency(Number(product.price))}
            </div>

            <p className="text-muted-foreground text-sm sm:text-base leading-relaxed border-t border-border pt-5">
              {product.description}
            </p>

            {/* Stock Pill */}
            <div className="flex items-center gap-2.5 text-sm">
              <span
                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                  !outOfStock ? "bg-emerald-600" : "bg-red-600"
                }`}
              />
              <span
                className={
                  !outOfStock
                    ? "text-emerald-800 font-semibold"
                    : "text-red-700 font-semibold"
                }
              >
                {!outOfStock
                  ? `${t("products.inStock")} (${product.stock} ${t("common.available")})`
                  : t("products.outOfStock")}
              </span>
            </div>

            {/* Quantity Stepper */}
            {!outOfStock && (
              <div className="space-y-2 pt-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
                  {t("productDetails.quantity")}
                </label>
                <div className="inline-flex items-center rounded-full border border-border bg-secondary/50 p-1">
                  <button
                    type="button"
                    aria-label={t("cart.decreaseQty")}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-primary hover:bg-card transition-colors disabled:opacity-40 cursor-pointer"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-5 font-bold text-primary min-w-[3rem] text-center text-sm tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={t("cart.increaseQty")}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-primary hover:bg-card transition-colors disabled:opacity-40 cursor-pointer"
                    onClick={() => setQuantity(quantity + 1)}
                    disabled={quantity >= product.stock}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button
                onClick={handleAddToCart}
                disabled={isAdded || outOfStock}
                variant={isAdded ? "accent" : "default"}
                size="lg"
                className="flex-1"
              >
                {isAdded ? (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span>{t("productDetails.inCart") || "Added"}</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4" />
                    <span>{t("productDetails.addToCart")}</span>
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => toggleWishlist(product)}
                className={
                  isWishlisted
                    ? "border-brand-accent/40 bg-brand-accent-soft text-brand-accent-ink hover:border-brand-accent-dark"
                    : ""
                }
              >
                <Heart
                  className={`w-4 h-4 ${
                    isWishlisted ? "fill-brand-accent-dark text-brand-accent-dark" : ""
                  }`}
                />
                <span>
                  {isWishlisted
                    ? t("productDetails.removeFromWishlist") || "Wishlisted"
                    : t("productDetails.addToWishlist") || "Wishlist"}
                </span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* REVIEWS */}
      <ProductReviews
        productId={product.id}
        onRatingChange={handleRatingChange}
      />

      {/* RELATED PRODUCTS */}
      {relatedProducts.length > 0 && (
        <section className="border-t border-border pt-12 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary">
              {t("products.relatedProducts")}
            </h2>
            <Button to="/products" variant="outline" size="sm">
              {t("products.viewAll")}
            </Button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((related) => (
              <Link
                key={related.id}
                to={`/products/${related.id}`}
                className="group rounded-2xl bg-card border border-border p-3 hover:shadow-[var(--shadow-editorial)] hover:-translate-y-0.5 transition-all duration-300"
              >
                <div className="rounded-xl bg-secondary/70 flex items-center justify-center p-3 h-36 sm:h-44 overflow-hidden">
                  <img
                    src={getImageUrl(related.image, 300)}
                    alt={related.name}
                    loading="lazy"
                    className="max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="px-1 pt-3 pb-1 space-y-1">
                  <p className="text-[11px] text-muted-foreground uppercase tracking-wide font-semibold">
                    {related.category}
                  </p>
                  <h3 className="font-bold text-sm text-primary line-clamp-1">
                    {related.name}
                  </h3>
                  <p className="font-bold text-primary text-sm tabular-nums">
                    {formatCurrency(Number(related.price))}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
