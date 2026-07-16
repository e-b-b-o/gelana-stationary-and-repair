import EmptyState from "../../ui/EmptyState";
import { Heart } from "lucide-react";

export function EmptyWishlist() {
  return (
    <EmptyState
      icon={Heart}
      title="Your wishlist is empty"
      description="Save items you love here and come back to them anytime."
      actionText="Explore Products"
      actionTo="/products"
    />
  );
}
