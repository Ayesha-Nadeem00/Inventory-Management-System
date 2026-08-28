import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import ErrorMessage from "../components/ErrorMessage";
import ProductForm from "../components/ProductForm";
import { createProduct, uploadProductImage } from "../api/productApi";
import { getCategories } from "../api/categoryApi";
import { getSuppliers } from "../api/supplierApi";
import { useToast } from "../components/ToastContext";

export default function AddProduct() {
  const navigate = useNavigate();
  const showToast = useToast();

  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getCategories().then((res) => setCategories(res.categories)).catch(() => {});
    getSuppliers().then((res) => setSuppliers(res.suppliers)).catch(() => {});
  }, []);

  async function handleSubmit(values, imageFile) {
    setSubmitting(true);
    setError("");

    try {
      const res = await createProduct(values);

      if (imageFile && res?.product?.id) {
        try {
          await uploadProductImage(res.product.id, imageFile);
        } catch (imgErr) {
          showToast(
            "Product created, but image upload failed: " + imgErr.message,
            "error"
          );
        }
      }

      showToast("Product created successfully");
      navigate("/products");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Layout title="Add Product">
      <div className="page-header">
        <div>
          <h1>Add Product</h1>
          <div className="page-header-subtitle">Create a new product in your inventory</div>
        </div>
      </div>

      <ErrorMessage message={error} />

      <ProductForm
        categories={categories}
        suppliers={suppliers}
        onSubmit={handleSubmit}
        submitting={submitting}
        submitLabel="Create Product"
      />
    </Layout>
  );
}
