import { api } from "../../lib/axios";

const bookingService = {
  async createBooking(bookingData) {
    const response = await api.post("/bookings", bookingData);
    return response.data;
  },

  async getBookings() {
    const response = await api.get("/bookings");
    return response.data;
  },

  async getBooking(id) {
    const response = await api.get(`/bookings/${id}`);
    return response.data;
  },

  async deleteBooking(id) {
    const response = await api.delete(`/bookings/${id}`);
    return response.data;
  },

  // Admin only
  async adminGetBookings(status) {
    const params = status ? { status } : {};
    const response = await api.get("/bookings/admin", { params });
    return response.data;
  },

  async adminUpdateBooking(id, updateData) {
    const response = await api.patch(`/bookings/admin/${id}`, updateData);
    return response.data;
  },
};

export default bookingService;
