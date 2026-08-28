import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import StatCard from "../components/StatCard";
import { getProducts } from "../api/productApi";
import { getCategories } from "../api/categoryApi";
import { getSuppliers } from "../api/supplierApi";
import { getAllInventoryHistory } from "../api/inventoryApi";
import { LOW_STOCK_THRESHOLD } from "../constants";

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [totalProducts, setTotalProducts] = useState(0);
  const [totalCategories, setTotalCategories] = useState(0);
  const [totalSuppliers, setTotalSuppliers] = useState(0);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    async function loadDashboard() {
      setLoading(true);
      setError("");

      try {
        const [productsRes, categoriesRes, suppliersRes, historyRes] = await Promise.all([
          // A high limit lets us compute the low-stock count on the client,
          // since the backend does not expose a dedicated low-stock endpoint.
          getProducts({ page: 1, limit: 1000 }),
          getCategories(),
          getSuppliers(),
          getAllInventoryHistory(),
        ]);

        setTotalProducts(productsRes.totalProducts);
        setTotalCategories(categoriesRes.categories.length);
        setTotalSuppliers(suppliersRes.suppliers.length);

        const lowStock = productsRes.products.filter(
          (product) => product.quantity <= LOW_STOCK_THRESHOLD
        );
        setLowStockCount(lowStock.length);

        setRecentActivity(historyRes.history.slice(0, 6));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  return (
    <Layout title="Dashboard">
      <div className="page-header">
        <div>
          <h1>Overview</h1>
          <div className="page-header-subtitle">A quick summary of your inventory</div>
        </div>
      </div>

      <div className="quick-actions">
        <Link to="/products/new" className="btn btn-primary">
          + Add Product
        </Link>
        <Link to="/categories" className="btn btn-secondary">
          + Add Category
        </Link>
        <Link to="/suppliers" className="btn btn-secondary">
          + Add Supplier
        </Link>
        <Link to="/inventory" className="btn btn-secondary">
          Manage Stock
        </Link>
      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <Loading label="Loading dashboard..." />
      ) : (
        <>
          <div className="stat-grid">
            <StatCard icon="📦" label="Total Products" value={totalProducts} />
            <StatCard icon="🗂️" label="Total Categories" value={totalCategories} />
            <StatCard icon="🚚" label="Total Suppliers" value={totalSuppliers} />
            <StatCard icon="⚠️" label="Low Stock Products" value={lowStockCount} warning />
          </div>

          <div className="card" style={{ padding: 20 }}>
            <h2 className="section-title">Recent Inventory Activity</h2>

            {recentActivity.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🕘</div>
                No inventory activity yet.
              </div>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Type</th>
                      <th>Change</th>
                      <th>New Qty</th>
                      <th>Reason</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentActivity.map((entry) => (
                      <tr key={entry.id}>
                        <td>{entry.product_name}</td>
                        <td>
                          <span className={`badge ${entry.type === "IN" ? "badge-success" : "badge-danger"}`}>
                            {entry.type}
                          </span>
                        </td>
                        <td>{entry.change_quantity > 0 ? `+${entry.change_quantity}` : entry.change_quantity}</td>
                        <td>{entry.new_quantity}</td>
                        <td>{entry.reason || "-"}</td>
                        <td>{new Date(entry.created_at).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </Layout>
  );
}
