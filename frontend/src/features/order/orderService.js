import { api } from "../../lib/axios";

export const orderService = {
  async createOrder(orderData) {
    const response = await api.post("/orders", orderData);
    return response.data;
  },

  async getOrders() {
    const response = await api.get("/orders");
    return response.data;
  },

  // Admin only
  async adminGetOrders(status) {
    const params = status ? { status } : {};
    const response = await api.get("/orders/admin", { params });
    return response.data;
  },

  async adminUpdateOrderStatus(id, status) {
    const response = await api.patch(`/orders/admin/${id}/status`, { status });
    return response.data;
  }
};
