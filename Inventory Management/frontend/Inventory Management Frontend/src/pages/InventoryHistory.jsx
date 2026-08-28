import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import { getAllInventoryHistory } from "../api/inventoryApi";

export default function InventoryHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  useEffect(() => {
    getAllInventoryHistory()
      .then((res) => setHistory(res.history))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filteredHistory = typeFilter
    ? history.filter((entry) => entry.type === typeFilter)
    : history;

  return (
    <Layout title="Inventory History">
      <div className="page-header">
        <div>
          <h1>Inventory History</h1>
          <div className="page-header-subtitle">All stock movements across every product</div>
        </div>
      </div>

      <div className="toolbar">
        <select className="form-control" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="">All Types</option>
          <option value="IN">Stock IN</option>
          <option value="OUT">Stock OUT</option>
        </select>
      </div>

      <ErrorMessage message={error} />

      <div className="card" style={{ padding: 4 }}>
        {loading ? (
          <Loading label="Loading history..." />
        ) : filteredHistory.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🕘</div>
            No inventory history found.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Type</th>
                  <th>Old Qty</th>
                  <th>Change</th>
                  <th>New Qty</th>
                  <th>Reason</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.map((entry) => (
                  <tr key={entry.id}>
                    <td>{entry.product_name}</td>
                    <td>
                      <span className={`badge ${entry.type === "IN" ? "badge-success" : "badge-danger"}`}>
                        {entry.type === "IN" ? "▲ IN" : "▼ OUT"}
                      </span>
                    </td>
                    <td>{entry.old_quantity}</td>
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
    </Layout>
  );
}
