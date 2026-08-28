import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Layout from "../components/Layout";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import ConfirmDialog from "../components/ConfirmDialog";
import { getProductById, deleteProduct, uploadProductImage } from "../api/productApi";
import { getProductInventoryHistory } from "../api/inventoryApi";
import { getImageUrl } from "../api/client";
import { useToast } from "../components/ToastContext";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const showToast = useToast();
  const fileInputRef = useRef(null);

  const [product, setProduct] = useState(null);
  const [history, setHistory] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [productRes, historyRes] = await Promise.all([
        getProductById(id),
        getProductInventoryHistory(id),
      ]);

      setProduct(productRes.product);
      setHistory(historyRes.history);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);

    try {
      await uploadProductImage(id, file);
      showToast("Image uploaded successfully");
      await loadData();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleDelete() {
    setDeleting(true);

    try {
      await deleteProduct(id);
      showToast("Product deleted successfully");
      navigate("/products");
    } catch (err) {
      showToast(err.message, "error");
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <Layout title="Product Details">
        <Loading label="Loading product..." />
      </Layout>
    );
  }

  if (error && !product) {
    return (
      <Layout title="Product Details">
        <ErrorMessage message={error} />
      </Layout>
    );
  }

  if (!product) return null;

  const imageUrl = getImageUrl(product.image_url);

  return (
    <Layout title="Product Details">
      <div className="page-header">
        <div>
          <h1>{product.name}</h1>
          <div className="page-header-subtitle">SKU: {product.sku}</div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Link to={`/inventory?productId=${product.id}`} className="btn btn-secondary">
            Manage Stock
          </Link>
          <Link to={`/products/${product.id}/edit`} className="btn btn-secondary">
            Edit
          </Link>
          <button className="btn btn-danger" onClick={() => setConfirmDelete(true)}>
            Delete
          </button>
        </div>
      </div>

      <ErrorMessage message={error} />

      <div className="card" style={{ padding: 22, marginBottom: 20 }}>
        <div className="detail-header">
          {imageUrl ? (
            <img src={imageUrl} alt={product.name} className="detail-image" />
          ) : (
            <div className="detail-image-placeholder">📦</div>
          )}

          <div className="detail-info-grid">
            <div>
              <div className="detail-field-label">Price</div>
              <div className="detail-field-value">${Number(product.price).toFixed(2)}</div>
            </div>
            <div>
              <div className="detail-field-label">Current Quantity</div>
              <div className="detail-field-value">{product.quantity}</div>
            </div>
            <div>
              <div className="detail-field-label">Category</div>
              <div className="detail-field-value">{product.category_name || "—"}</div>
            </div>
            <div>
              <div className="detail-field-label">Supplier</div>
              <div className="detail-field-value">{product.supplier_name || "—"}</div>
            </div>
            <div>
              <div className="detail-field-label">Created</div>
              <div className="detail-field-value">
                {new Date(product.created_at).toLocaleDateString()}
              </div>
            </div>
            <div>
              <div className="detail-field-label">Updated</div>
              <div className="detail-field-value">
                {new Date(product.updated_at).toLocaleDateString()}
              </div>
            </div>
          </div>
        </div>

        <div className="file-input-row">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png, image/jpeg, image/webp"
            onChange={handleImageChange}
            disabled={uploading}
          />
          {uploading && <span>Uploading...</span>}
        </div>
      </div>

      <div className="card" style={{ padding: 20 }}>
        <h2 className="section-title">Inventory History</h2>

        {history.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🕘</div>
            No stock changes recorded for this product yet.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Old Qty</th>
                  <th>Change</th>
                  <th>New Qty</th>
                  <th>Reason</th>
                </tr>
              </thead>
              <tbody>
                {history.map((entry) => (
                  <tr key={entry.id}>
                    <td>{new Date(entry.created_at).toLocaleString()}</td>
                    <td>
                      <span className={`badge ${entry.type === "IN" ? "badge-success" : "badge-danger"}`}>
                        {entry.type}
                      </span>
                    </td>
                    <td>{entry.old_quantity}</td>
                    <td>{entry.change_quantity > 0 ? `+${entry.change_quantity}` : entry.change_quantity}</td>
                    <td>{entry.new_quantity}</td>
                    <td>{entry.reason || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete product"
        message={`Are you sure you want to delete "${product.name}"? This cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
        loading={deleting}
      />
    </Layout>
  );
}
