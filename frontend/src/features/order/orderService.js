import { api } from "../../lib/axios";

export const orderService = {
  async createOrder(orderData) {
    const response = await api.post("/orders", orderData);
    return response.data;
  },

  async getOrders() {
    const response = await api.get("/orders");
    return response.data;
  }
};
