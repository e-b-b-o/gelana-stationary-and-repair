import { createContext, useContext, useState, useEffect } from "react";
import { orderService } from "./orderService";
import { useAuth } from "../auth/AuthContext";
import { useLanguage } from "../../i18n/LanguageContext";

const OrderContext = createContext();

export function OrderProvider({ children }) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchOrders = async () => {
    if (!user) {
      setOrders([]);
      return;
    }
    setIsLoading(true);
    try {
      const response = await orderService.getOrders();
      if (response.status === "success") {
        setOrders(response.data);
      }
    } catch (err) {
      console.error("Failed to fetch orders", err);
      setError(t("orders.failedToLoad"));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [user]);

  // Actions
  const createOrder = async (orderData) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await orderService.createOrder(orderData);
      
      if (response.status === "success") {
        // Refetch to get full order details including JOINed items from DB
        await fetchOrders();
        return response.data;
      }
      throw new Error(t("checkout.failedToPlace"));
    } catch (err) {
      setError(err.message || t("checkout.failedToPlace"));
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const clearOrders = () => {
    setOrders([]);
  };

  return (
    <OrderContext.Provider
      value={{
        orders,
        createOrder,
        clearOrders,
        fetchOrders,
        isLoading,
        error
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrder() {
  const context = useContext(OrderContext);
  if (context === undefined)
    throw new Error("useOrder must be used within an OrderProvider");
  return context;
}
