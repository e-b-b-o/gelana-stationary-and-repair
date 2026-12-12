import { Check, Minus, Plus, X } from "lucide-react";
import { formatCurrency } from "../../utils/formatCurrency";
import { useCart } from "./CartContext";
import { useLanguage } from "../../i18n/LanguageContext";
import { getImageUrl } from "../../utils/getImageUrl";

function CartItem({ product, selectedIds, handleToggleSelect }) {
  const { increaseQuantity, decreaseQuantity, removeItem } = useCart();
  const { t } = useLanguage();
  const isSelected = selectedIds.has(product.id);

  return (
    <div
      className={`flex gap-3.5 p-4 sm:gap-5 sm:p-6 transition-colors duration-200 ${
        isSelected ? "bg-brand-accent-soft/45" : "hover:bg-secondary/35"
      }`}
    >
      {/* Checkbox */}
      <button
        type="button"
        aria-label={`Select ${product.name}`}
        className="pt-1 shrink-0 cursor-pointer self-start"
        onClick={() => handleToggleSelect(product.id)}
      >
        {isSelected ? (
          <div className="flex h-5 w-5 items-center justify-center rounded-md border border-brand-accent-dark bg-brand-accent-dark text-white">
            <Check className="h-3.5 w-3.5" />
          </div>
        ) : (
          <div className="h-5 w-5 rounded-md border border-border-strong bg-card" />
        )}
      </button>

      {/* Product Image */}
      <div className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-xl border border-border bg-secondary/70">
        <img
          src={getImageUrl(product.image, 200)}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Product Info */}
      <div className="min-w-0 flex-1 flex flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm sm:text-base font-bold text-primary">
              {product.name}
            </h3>
            {product.category && (
              <p className="mt-0.5 text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">
                {product.category}
              </p>
            )}
          </div>

          <button
            type="button"
            className="shrink-0 p-1.5 rounded-full text-muted-foreground hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
            onClick={() => removeItem(product.id)}
            aria-label={t("cart.removeItem")}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <span className="text-base sm:text-lg font-bold text-primary tabular-nums">
            {formatCurrency(product.price)}
          </span>

          <div className="inline-flex items-center rounded-full border border-border bg-secondary/60 p-0.5">
            <button
              type="button"
              onClick={() => decreaseQuantity(product.id)}
              aria-label={t("cart.decreaseQty")}
              className="flex h-7 w-7 items-center justify-center rounded-full text-primary hover:bg-card transition-colors cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-7 text-center text-xs sm:text-sm font-bold tabular-nums">
              {product.quantity}
            </span>
            <button
              type="button"
              onClick={() => increaseQuantity(product.id)}
              aria-label={t("cart.increaseQty")}
              className="flex h-7 w-7 items-center justify-center rounded-full text-primary hover:bg-card transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CartItem;
