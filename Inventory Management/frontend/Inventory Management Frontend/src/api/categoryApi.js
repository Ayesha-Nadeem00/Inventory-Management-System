import { api } from "./client";

// GET /api/categories
export function getCategories() {
  return api.get("/categories");
}

// GET /api/categories/:id
export function getCategoryById(id) {
  return api.get(`/categories/${id}`);
}

// POST /api/categories
export function createCategory(category) {
  return api.post("/categories", category);
}

// PUT /api/categories/:id
export function updateCategory(id, category) {
  return api.put(`/categories/${id}`, category);
}

// DELETE /api/categories/:id
export function deleteCategory(id) {
  return api.delete(`/categories/${id}`);
}
