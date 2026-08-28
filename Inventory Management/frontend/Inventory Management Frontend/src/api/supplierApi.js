import { api } from "./client";


export function getSuppliers() {
  return api.get("/suppliers");
}

export function getSupplierById(id) {
  return api.get(`/suppliers/${id}`);
}

export function createSupplier(supplier) {
  return api.post("/suppliers", supplier);
}


export function updateSupplier(id, supplier) {
  return api.put(`/suppliers/${id}`, supplier);
}


export function deleteSupplier(id) {
  return api.delete(`/suppliers/${id}`);
}
