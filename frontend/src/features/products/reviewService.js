import { api } from "../../lib/axios";

const reviewService = {
  async getReviews(productId) {
    const response = await api.get(`/products/${productId}/reviews`);
    return response.data;
  },

  async createReview(productId, reviewData) {
    const response = await api.post(`/products/${productId}/reviews`, reviewData);
    return response.data;
  },

  async deleteReview(productId, reviewId) {
    const response = await api.delete(`/products/${productId}/reviews/${reviewId}`);
    return response.data;
  },
};

export default reviewService;
