import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Layout from "../components/Layout";
import ErrorMessage from "../components/ErrorMessage";
import Loading from "../components/Loading";
import ProductForm from "../components/ProductForm";
import { getProductById, updateProduct, uploadProductImage } from "../api/productApi";
import { getCategories } from "../api/categoryApi";
import { getSuppliers } from "../api/supplierApi";
import { useToast } from "../components/ToastContext";

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const showToast = useToast();

  const [product, setProduct] = useState(null);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError("");

      try {
        const [productRes, categoriesRes, suppliersRes] = await Promise.all([
          getProductById(id),
          getCategories(),
          getSuppliers(),
        ]);

        setProduct(productRes.product);
        setCategories(categoriesRes.categories);
        setSuppliers(suppliersRes.suppliers);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [id]);

  async function handleSubmit(values, imageFile) {
    setSubmitting(true);
    setError("");

    try {
      await updateProduct(id, values);

      if (imageFile) {
        try {
          await uploadProductImage(id, imageFile);
        } catch (imgErr) {
          showToast(
            "Product updated, but image upload failed: " + imgErr.message,
            "error"
          );
        }
      }

      showToast("Product updated successfully");
      navigate("/products");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Layout title="Edit Product">
      <div className="page-header">
        <div>
          <h1>Edit Product</h1>
          <div className="page-header-subtitle">Update product information</div>
        </div>
      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <Loading label="Loading product..." />
      ) : product ? (
        <ProductForm
          initialValues={product}
          categories={categories}
          suppliers={suppliers}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitLabel="Update Product"
        />
      ) : null}
    </Layout>
  );
}
