import { api } from "./client";


export function updateStock(productId, stockChange) {
  return api.patch(`/inventory/${productId}`, stockChange);
}


export function getAllInventoryHistory() {
  return api.get("/inventory/history");
}


export function getProductInventoryHistory(productId) {
  return api.get(`/inventory/${productId}/history`);
}
