import { api } from "../../lib/axios";

export async function getProducts(params = {}) {
  const response = await api.get("/products", { params });

  return response.data; // { products, total, page, totalPages }
}

// Admin only — includes inactive products
export async function adminGetProducts(params = {}) {
  const response = await api.get("/products/admin", { params });

  return response.data; // { products, total, page, totalPages }
}

// Admin only — toggle a product between active and inactive
export async function toggleProductStatus(id) {
  const response = await api.patch(`/products/admin/${id}/status`);

  return response.data; // { status, data: { id, name, is_active } }
}

// Admin only — active products at or below the stock threshold
export async function getLowStockProducts(threshold) {
  const params = threshold !== undefined ? { threshold } : {};
  const response = await api.get("/products/admin/low-stock", { params });

  return response.data; // { status, data: [...] }
}

export async function getProduct(id) {
  const response = await api.get(`products/${id}`);

  return response.data;
}

export async function createProduct(data) {
  const response = await api.post("/products", data);

  return response.data;
}

export async function updateProduct(id, data) {
  const response = await api.patch(`/products/${id}`, data);

  return response.data;
}

export async function deleteProduct(id) {
  const response = await api.delete(`products/${id}`);

  return response.data;
}
