import { Link } from "react-router-dom";
import { getImageUrl } from "../api/client";
import { LOW_STOCK_THRESHOLD } from "../constants";

export default function ProductTable({ products, onDelete }) {
  if (products.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">📭</div>
        No products found.
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Image</th>
            <th>Name</th>
            <th>SKU</th>
            <th>Price</th>
            <th>Quantity</th>
            <th>Category</th>
            <th>Supplier</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => {
            const imageUrl = getImageUrl(product.image_url);
            const isLowStock = product.quantity <= LOW_STOCK_THRESHOLD;

            return (
              <tr key={product.id}>
                <td>
                  {imageUrl ? (
                    <img src={imageUrl} alt={product.name} className="table-thumb" />
                  ) : (
                    <div className="table-thumb-placeholder">📦</div>
                  )}
                </td>
                <td>{product.name}</td>
                <td>{product.sku}</td>
                <td>${Number(product.price).toFixed(2)}</td>
                <td>
                  {product.quantity}
                  {isLowStock && (
                    <span className="badge badge-warning" style={{ marginLeft: 6 }}>
                      Low
                    </span>
                  )}
                </td>
                <td>{product.category_name || <span className="badge badge-neutral">None</span>}</td>
                <td>{product.supplier_name || <span className="badge badge-neutral">None</span>}</td>
                <td>
                  <div className="row-actions">
                    <Link to={`/products/${product.id}`} className="btn btn-secondary btn-sm" title="View">
                      View
                    </Link>
                    <Link to={`/products/${product.id}/edit`} className="btn btn-secondary btn-sm" title="Edit">
                      Edit
                    </Link>
                    <Link
                      to={`/inventory?productId=${product.id}`}
                      className="btn btn-secondary btn-sm"
                      title="Manage Stock"
                    >
                      Stock
                    </Link>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => onDelete(product)}
                      title="Delete"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
