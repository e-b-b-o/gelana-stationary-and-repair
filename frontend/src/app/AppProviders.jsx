import { Outlet } from "react-router-dom";
import { AuthProvider } from "../features/auth/AuthContext";
import { CartProvider } from "../features/cart/CartContext";
import { WishlistProvider } from "../features/wishlist/WishlistContext";
import { OrderProvider } from "../features/order/OrderContext";
import { AddressProvider } from "../features/user/addresses/AddressContext";
import { BookingProvider } from "../features/booking/BookingContext";

export default function AppProviders() {
  return (
    <AuthProvider>
      <AddressProvider>
        <CartProvider>
          <WishlistProvider>
            <OrderProvider>
              <BookingProvider>
                <Outlet />
              </BookingProvider>
            </OrderProvider>
          </WishlistProvider>
        </CartProvider>
      </AddressProvider>
    </AuthProvider>
  );
}
