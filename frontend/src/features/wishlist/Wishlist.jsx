import { useState } from "react";
import { EmptyWishlist } from "./EmptyWishlist";
import { useWishlist } from "./WishlistContext";
import { useCart } from "../cart/CartContext";
import WishlistItem from "./WishlistItem";
import { SkeletonListItem } from "../../ui/Skeleton";
import { Check } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";
import { SectionHeading } from "@/components/ui/section-heading";

function Wishlist() {
  const { t } = useLanguage();
  const { wishlistItems, removeMultipleItems, isLoading } = useWishlist();
  const { addItem } = useCart();
  const [selectedIds, setSelectedIds] = useState(new Set());

  function handleToggleSelect(id) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleSelectAll() {
    if (selectedIds.size === wishlistItems.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(wishlistItems.map((item) => item.id)));
  }

  function handleRemoveSelected() {
    removeMultipleItems([...selectedIds]);
    setSelectedIds(new Set());
  }

  function handleMoveToCart() {
    const selectedItems = wishlistItems.filter((item) =>
      selectedIds.has(item.id)
    );
    selectedItems.forEach((item) => addItem(item));
    removeMultipleItems([...selectedIds]);
    setSelectedIds(new Set());
  }

  if (!isLoading && wishlistItems?.length === 0) return <EmptyWishlist />;

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8 animate-fade-in-up">
      <SectionHeading
        eyebrow={t("nav.wishlist")}
        title={t("wishlist.title")}
        subtitle={t("wishlist.emptyDesc")}
      />

      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-[var(--shadow-editorial)]">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-border bg-secondary/40 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <button
            type="button"
            className="flex items-center gap-2.5 cursor-pointer select-none text-left"
            onClick={handleSelectAll}
          >
            {!isLoading &&
            selectedIds.size === wishlistItems.length &&
            wishlistItems.length > 0 ? (
              <div className="flex h-5 w-5 items-center justify-center rounded-md border border-brand-accent-dark bg-brand-accent-dark text-white">
                <Check className="h-3.5 w-3.5" />
              </div>
            ) : (
              <div className="h-5 w-5 rounded-md border border-border-strong bg-card" />
            )}
            <span className="text-sm font-semibold text-primary">
              {isLoading
                ? t("common.loading")
                : `${selectedIds.size}/${wishlistItems.length} ${t("cart.items")}`}
            </span>
          </button>

          <div className="flex flex-wrap items-center gap-4 text-sm">
            {selectedIds.size > 0 && (
              <>
                <button
                  type="button"
                  className="font-semibold text-primary hover:text-brand-accent-dark transition-colors cursor-pointer"
                  onClick={handleMoveToCart}
                >
                  {t("wishlist.addToCart")} ({selectedIds.size})
                </button>
                <button
                  type="button"
                  className="font-semibold text-red-600 hover:text-red-700 transition-colors cursor-pointer"
                  onClick={handleRemoveSelected}
                >
                  {t("wishlist.remove")} ({selectedIds.size})
                </button>
              </>
            )}
          </div>
        </div>

        <div className="divide-y divide-border">
          {isLoading
            ? [...Array(3)].map((_, i) => <SkeletonListItem key={i} />)
            : wishlistItems.map((product) => (
                <WishlistItem
                  product={product}
                  key={product.id}
                  isSelected={selectedIds.has(product.id)}
                  onToggleSelect={handleToggleSelect}
                />
              ))}
        </div>
      </div>
    </section>
  );
}

export default Wishlist;
