import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Layout from "../components/Layout";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import { getProducts, getProductById } from "../api/productApi";
import { updateStock, getProductInventoryHistory } from "../api/inventoryApi";
import { useToast } from "../components/ToastContext";

export default function Inventory() {
  const [searchParams, setSearchParams] = useSearchParams();
  const showToast = useToast();

  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [error, setError] = useState("");

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loadingProduct, setLoadingProduct] = useState(false);

  const [quantity, setQuantity] = useState("");
  const [type, setType] = useState("IN");
  const [reason, setReason] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Load a light-weight product list for the selector.
  useEffect(() => {
    getProducts({ page: 1, limit: 1000 })
      .then((res) => setProducts(res.products))
      .catch((err) => setError(err.message))
      .finally(() => setLoadingProducts(false));
  }, []);

  // If the page was opened with ?productId=, preselect that product.
  useEffect(() => {
    const productId = searchParams.get("productId");
    if (productId) {
      loadSelectedProduct(productId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  async function loadSelectedProduct(productId) {
    setLoadingProduct(true);

    try {
      const [productRes, historyRes] = await Promise.all([
        getProductById(productId),
        getProductInventoryHistory(productId),
      ]);
      setSelectedProduct(productRes.product);
      setHistory(historyRes.history);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoadingProduct(false);
    }
  }

  function handleSelectProduct(id) {
    setQuantity("");
    setReason("");
    setFormError("");
    if (id) {
      setSearchParams({ productId: id });
    } else {
      setSelectedProduct(null);
      setHistory([]);
      setSearchParams({});
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const qty = Number(quantity);

    if (!quantity || qty <= 0) {
      setFormError("Quantity must be greater than zero");
      return;
    }

    setSubmitting(true);
    setFormError("");

    try {
      await updateStock(selectedProduct.id, { quantity: qty, type, reason });
      showToast("Stock updated successfully");
      setQuantity("");
      setReason("");

      // Refresh product stock and history.
      setLoadingHistory(true);
      const [productRes, historyRes] = await Promise.all([
        getProductById(selectedProduct.id),
        getProductInventoryHistory(selectedProduct.id),
      ]);
      setSelectedProduct(productRes.product);
      setHistory(historyRes.history);
      setLoadingHistory(false);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Layout title="Inventory">
      <div className="page-header">
        <div>
          <h1>Inventory / Stock Management</h1>
          <div className="page-header-subtitle">Record stock received or sold for a product</div>
        </div>
      </div>

      <ErrorMessage message={error} />

      <div className="card" style={{ padding: 22, maxWidth: 640, marginBottom: 24 }}>
        <div className="form-group">
          <label>Select Product</label>
          {loadingProducts ? (
            <Loading label="Loading products..." />
          ) : (
            <select
              className="form-control"
              value={selectedProduct?.id ?? ""}
              onChange={(e) => handleSelectProduct(e.target.value)}
            >
              <option value="">-- Choose a product --</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku})
                </option>
              ))}
            </select>
          )}
        </div>

        {loadingProduct ? (
          <Loading label="Loading product..." />
        ) : selectedProduct ? (
          <>
            <div className="stat-grid" style={{ gridTemplateColumns: "1fr", marginBottom: 20 }}>
              <div className="card stat-card">
                <div className="stat-icon">📦</div>
                <div>
                  <div className="stat-value">{selectedProduct.quantity}</div>
                  <div className="stat-label">Current Stock</div>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>
                    Quantity <span className="required">*</span>
                  </label>
                  <input
                    className="form-control"
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="e.g. 10"
                  />
                </div>

                <div className="form-group">
                  <label>Type</label>
                  <select className="form-control" value={type} onChange={(e) => setType(e.target.value)}>
                    <option value="IN">Stock IN</option>
                    <option value="OUT">Stock OUT</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Reason</label>
                <input
                  className="form-control"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. New stock received"
                />
                {formError && <span className="form-error">{formError}</span>}
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "Updating..." : "Update Stock"}
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="empty-state">Select a product above to manage its stock.</div>
        )}
      </div>

      {selectedProduct && (
        <div className="card" style={{ padding: 20 }}>
          <h2 className="section-title">History for {selectedProduct.name}</h2>

          {loadingHistory ? (
            <Loading label="Refreshing history..." />
          ) : history.length === 0 ? (
            <div className="empty-state">No stock changes recorded yet.</div>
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
      )}
    </Layout>
  );
}
