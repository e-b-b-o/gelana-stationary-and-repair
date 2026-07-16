import EmptyState from "../../ui/EmptyState";
import { ShoppingCart } from "lucide-react";

export function EmptyCart() {
  return (
    <EmptyState
      icon={ShoppingCart}
      title="Your cart is empty"
      description="Looks like you haven't added anything to your cart yet. Discover our top-quality stationery and laptop parts!"
      actionText="Start Shopping"
      actionTo="/products"
    />
  );
}
