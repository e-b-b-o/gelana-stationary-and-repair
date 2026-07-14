import { api } from "../../lib/axios";

const adminService = {
  async getStats() {
    const response = await api.get("/admin/stats");
    return response.data;
  },

  async getRevenue() {
    const response = await api.get("/admin/stats/revenue");
    return response.data;
  },

  async getUsers(page = 1) {
    const response = await api.get("/admin/users", { params: { page } });
    return response.data;
  },

  async updateUserStatus(id, isActive) {
    const response = await api.patch(`/admin/users/${id}/status`, { isActive });
    return response.data;
  },
};

export default adminService;
