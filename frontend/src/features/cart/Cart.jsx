import { Button } from "@/components/ui/button";
import { useCart } from "./CartContext";
import { EmptyCart } from "./EmptyCart";
import CartItem from "./CartItem";
import { NavLink } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { formatCurrency } from "../../utils/formatCurrency";
import { Check } from "lucide-react";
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
    <section className="py-10 sm:py-16 md:py-20 animate-fade-in-up">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.6fr_0.7fr]">
          {/* LEFT */}
          <div className="space-y-5 sm:space-y-6 min-w-0">
            {/* Heading */}
            <div className="space-y-2">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
                {t("cart.title")}
              </h1>
              <p className="text-sm text-gray-500">
                {t("common.secureCheckout")}
              </p>
            </div>

            {/* Cart Container */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
              {/* Toolbar */}
              <div className="flex flex-col gap-3 border-b border-gray-200 px-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                {/* Left */}
                <div
                  className="flex items-center gap-2 cursor-pointer"
                  onClick={handleSelectAll}
                >
                  <div className="pt-1 shrink-0">
                    {allSelected ? (
                      <div className="flex h-5 w-5 items-center justify-center rounded border border-black bg-black text-white">
                        <Check className="h-3 w-3" />
                      </div>
                    ) : (
                      <div className="h-5 w-5 rounded border border-gray-300 bg-white" />
                    )}
                  </div>

                  <span className="text-sm font-medium text-gray-700">
                    {selectedIds.size}/{cartItems.length} {t("cart.items")} {t("common.all").toLowerCase()}
                  </span>
                </div>

                {/* Right */}
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                  <NavLink
                    className="hover:text-black transition-colors"
                    to="/wishlist"
                  >
                    {t("nav.wishlist")}
                  </NavLink>

                  {selectedIds.size > 0 && (
                    <button
                      className="hover:text-red-500 transition-colors"
                      onClick={handleRemoveSelected}
                    >
                      {t("cart.remove")} ({selectedIds.size})
                    </button>
                  )}
                </div>
              </div>

              {/* Items */}
              <div className="divide-y divide-gray-200">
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

          {/* RIGHT */}
          <div className="min-w-0">
            <div className="rounded-xl shadow-sm border border-gray-200 bg-white p-4 sm:p-5 lg:sticky lg:top-24">
              <div className="space-y-4 sm:space-y-5">
                {/* Title */}
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900">
                  {t("checkout.orderSummary")}
                </h3>

                {/* Summary */}
                <div className="space-y-3 text-gray-600">
                  <div className="flex items-center justify-between">
                    <span>{t("cart.subtotal")}</span>
                    <span className="font-medium">
                      {formatCurrency(totalPrice)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span>{t("checkout.shipping")}</span>
                    <span className="font-medium">
                      {deliveryFee === 0 ? t("checkout.free") : formatCurrency(deliveryFee)}
                    </span>
                  </div>
                </div>

                {/* Divider */}
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-lg sm:text-xl font-bold text-gray-900">
                      {t("cart.total")}
                    </span>

                    <span className="text-lg sm:text-xl font-bold text-gray-900">
                      {formatCurrency(totalPrice + deliveryFee)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {t("checkout.free")} delivery on orders over {formatCurrency(500)}.
                  </p>
                </div>

                {/* Checkout */}
                <Button
                  className="w-full justify-center"
                  to={isAuthenticated ? "/checkout" : "/login"}
                >
                  {t("cart.checkout")}
                </Button>
              </div>
            </div>
          </div>
          {/* END RIGHT */}
        </div>
      </div>
    </section>
  );
}

export default Cart;
