import { api, BASE_URL } from "./client";

function buildQuery(params) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.append(key, value);
    }
  });

  const queryString = query.toString();
  return queryString ? `?${queryString}` : "";
}


export function getProducts(params = {}) {
  return api.get(`/products${buildQuery(params)}`);
}


export function getProductById(id) {
  return api.get(`/products/${id}`);
}

export function createProduct(product) {
  return api.post("/products", product);
}

export function updateProduct(id, product) {
  return api.put(`/products/${id}`, product);
}


export function deleteProduct(id) {
  return api.delete(`/products/${id}`);
}


export function uploadProductImage(id, file) {
  const formData = new FormData();
  formData.append("image", file);
  return api.post(`/products/${id}/image`, formData);
}

export async function exportProductsCsv() {
  const response = await fetch(`${BASE_URL}/export/products/csv`);

  if (!response.ok) {
    throw new Error("Failed to export products as CSV");
  }

  return response.blob();
}
