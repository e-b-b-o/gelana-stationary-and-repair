import { Button } from "@/components/ui/button";
import { useCart } from "./CartContext";
import { EmptyCart } from "./EmptyCart";
import CartItem from "./CartItem";
import { NavLink } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { formatCurrency } from "../../utils/formatCurrency";
import { Check, ArrowRight, ShieldCheck } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";

function Cart() {
  const { cartItems, totalPrice, removeMultipleItems } = useCart();
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const [selectedIds, setSelectedIds] = useState(new Set());

  const allSelected =
    selectedIds.size === cartItems.length && cartItems.length > 0;

  function handleToggleSelect(id) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleSelectAll() {
    if (allSelected) setSelectedIds(new Set());
    else setSelectedIds(new Set(cartItems.map((item) => item.id)));
  }

  function handleRemoveSelected() {
    removeMultipleItems([...selectedIds]);
    setSelectedIds(new Set());
  }

  if (cartItems?.length === 0) return <EmptyCart />;

  const deliveryFee = totalPrice > 500 ? 0 : 50;

  return (
    <section className="py-10 sm:py-14 animate-fade-in-up">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* LEFT: Cart Items (8 cols) */}
          <div className="lg:col-span-8 space-y-6 min-w-0">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-semibold text-foreground">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-accent" />
                <span>{t("common.secureCheckout")}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-primary">
                {t("cart.title")}
              </h1>
            </div>

            <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-[var(--shadow-editorial)]">
              {/* Toolbar */}
              <div className="flex flex-col gap-3 border-b border-border bg-secondary/40 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <button
                  type="button"
                  className="flex items-center gap-2.5 cursor-pointer text-left"
                  onClick={handleSelectAll}
                >
                  {allSelected ? (
                    <div className="flex h-5 w-5 items-center justify-center rounded-md border border-brand-accent-dark bg-brand-accent-dark text-white">
                      <Check className="h-3.5 w-3.5" />
                    </div>
                  ) : (
                    <div className="h-5 w-5 rounded-md border border-border-strong bg-card" />
                  )}
                  <span className="text-sm font-semibold text-primary">
                    {selectedIds.size}/{cartItems.length} {t("cart.items")}
                  </span>
                </button>

                <div className="flex flex-wrap items-center gap-4 text-sm">
                  <NavLink
                    className="font-medium text-muted-foreground hover:text-primary transition-colors"
                    to="/wishlist"
                  >
                    {t("nav.wishlist")}
                  </NavLink>

                  {selectedIds.size > 0 && (
                    <button
                      type="button"
                      className="font-semibold text-red-600 hover:text-red-700 transition-colors cursor-pointer"
                      onClick={handleRemoveSelected}
                    >
                      {t("cart.remove")} ({selectedIds.size})
                    </button>
                  )}
                </div>
              </div>

              {/* Items */}
              <div className="divide-y divide-border">
                {cartItems.map((product) => (
                  <CartItem
                    product={product}
                    key={product.id}
                    selectedIds={selectedIds}
                    handleToggleSelect={handleToggleSelect}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: Sticky Summary (4 cols) */}
          <div className="lg:col-span-4 min-w-0 lg:sticky lg:top-24">
            <div className="rounded-3xl bg-secondary/70 border border-border p-3">
              <div className="rounded-2xl bg-card border border-border p-6 space-y-5 shadow-2xs">
                <h3 className="text-xl font-bold tracking-tight text-primary">
                  {t("checkout.orderSummary")}
                </h3>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>{t("cart.subtotal")}</span>
                    <span className="font-semibold text-primary tabular-nums">
                      {formatCurrency(totalPrice)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>{t("checkout.shipping")}</span>
                    <span className="font-semibold text-primary tabular-nums">
                      {deliveryFee === 0
                        ? t("checkout.free")
                        : formatCurrency(deliveryFee)}
                    </span>
                  </div>
                </div>

                <div className="border-t border-border pt-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-primary">
                      {t("cart.total")}
                    </span>
                    <span className="text-xl font-bold text-primary tabular-nums">
                      {formatCurrency(totalPrice + deliveryFee)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {t("checkout.free")} · {formatCurrency(500)}+
                  </p>
                </div>

                <Button
                  size="lg"
                  variant="accent"
                  className="w-full"
                  to={isAuthenticated ? "/checkout" : "/login"}
                >
                  <span>{t("cart.checkout")}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>

                <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground pt-1">
                  <ShieldCheck className="w-4 h-4 text-brand-accent-dark shrink-0" />
                  <span>{t("common.secureCheckout")}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Cart;
