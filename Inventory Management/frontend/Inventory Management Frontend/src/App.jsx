import { Routes, Route } from "react-router-dom";
import { ToastProvider } from "./components/ToastContext";

import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import AddProduct from "./pages/AddProduct";
import EditProduct from "./pages/EditProduct";
import ProductDetails from "./pages/ProductDetails";
import Categories from "./pages/Categories";
import Suppliers from "./pages/Suppliers";
import Inventory from "./pages/Inventory";
import InventoryHistory from "./pages/InventoryHistory";

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/" element={<Dashboard />} />

        <Route path="/products" element={<Products />} />
        <Route path="/products/new" element={<AddProduct />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/products/:id/edit" element={<EditProduct />} />

        <Route path="/categories" element={<Categories />} />
        <Route path="/suppliers" element={<Suppliers />} />

        <Route path="/inventory" element={<Inventory />} />
        <Route path="/inventory/history" element={<InventoryHistory />} />

        <Route path="*" element={<Dashboard />} />
      </Routes>
    </ToastProvider>
  );
}
