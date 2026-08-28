import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import ProductTable from "../components/ProductTable";
import Pagination from "../components/Pagination";
import ConfirmDialog from "../components/ConfirmDialog";
import { getProducts, deleteProduct, exportProductsCsv } from "../api/productApi";
import { getCategories } from "../api/categoryApi";
import { getSuppliers } from "../api/supplierApi";
import { useToast } from "../components/ToastContext";
import { PAGE_SIZE } from "../constants";

export default function Products() {
  const showToast = useToast();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [sort, setSort] = useState("id");
  const [order, setOrder] = useState("asc");

  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Load filter dropdown data once.
  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.categories))
      .catch(() => {});
    getSuppliers()
      .then((res) => setSuppliers(res.suppliers))
      .catch(() => {});
  }, []);

  // Re-fetch products whenever a query parameter changes.
  useEffect(() => {
    let isCancelled = false;

    async function loadProducts() {
      setLoading(true);
      setError("");

      try {
        const res = await getProducts({
          page,
          limit: PAGE_SIZE,
          search,
          category_id: categoryId,
          supplier_id: supplierId,
          sort,
          order,
        });

        if (isCancelled) return;

        setProducts(res.products);
        setTotalPages(res.totalPages);
        setTotalProducts(res.totalProducts);
      } catch (err) {
        if (!isCancelled) setError(err.message);
      } finally {
        if (!isCancelled) setLoading(false);
      }
    }

    // Debounce so we don't fire a request on every keystroke while typing.
    const timeoutId = setTimeout(loadProducts, search ? 350 : 0);

    return () => {
      isCancelled = true;
      clearTimeout(timeoutId);
    };
  }, [page, search, categoryId, supplierId, sort, order]);

  function resetToFirstPage(setter) {
    return (value) => {
      setter(value);
      setPage(1);
    };
  }

  async function handleConfirmDelete() {
    if (!productToDelete) return;
    setDeleting(true);

    try {
      await deleteProduct(productToDelete.id);
      showToast(`"${productToDelete.name}" deleted successfully`);
      setProductToDelete(null);

      // If we deleted the last item on this page, step back a page.
      if (products.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        setProducts((prev) => prev.filter((p) => p.id !== productToDelete.id));
        setTotalProducts((prev) => prev - 1);
      }
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setDeleting(false);
    }
  }

  async function handleExportCsv() {
    setExporting(true);

    try {
      const blob = await exportProductsCsv();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "products.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setExporting(false);
    }
  }

  return (
    <Layout title="Products">
      <div className="page-header">
        <div>
          <h1>Products</h1>
          <div className="page-header-subtitle">{totalProducts} products in inventory</div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-secondary" onClick={handleExportCsv} disabled={exporting}>
            {exporting ? "Exporting..." : "⬇ Export CSV"}
          </button>
          <Link to="/products/new" className="btn btn-primary">
            + Add Product
          </Link>
        </div>
      </div>

      <div className="toolbar">
        <input
          type="text"
          className="form-control toolbar-search"
          placeholder="Search by name or SKU..."
          value={search}
          onChange={(e) => resetToFirstPage(setSearch)(e.target.value)}
        />

        <select
          className="form-control"
          value={categoryId}
          onChange={(e) => resetToFirstPage(setCategoryId)(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          className="form-control"
          value={supplierId}
          onChange={(e) => resetToFirstPage(setSupplierId)(e.target.value)}
        >
          <option value="">All Suppliers</option>
          {suppliers.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <select className="form-control" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="id">Sort: Default</option>
          <option value="name">Sort: Name</option>
          <option value="price">Sort: Price</option>
          <option value="quantity">Sort: Quantity</option>
          <option value="created_at">Sort: Date Added</option>
        </select>

        <select className="form-control" value={order} onChange={(e) => setOrder(e.target.value)}>
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </div>

      <ErrorMessage message={error} />

      <div className="card" style={{ padding: 4 }}>
        {loading ? (
          <Loading label="Loading products..." />
        ) : (
          <ProductTable products={products} onDelete={setProductToDelete} />
        )}
      </div>

      <Pagination page={page} totalPages={totalPages} totalItems={totalProducts} onPageChange={setPage} />

      <ConfirmDialog
        open={!!productToDelete}
        title="Delete product"
        message={`Are you sure you want to delete "${productToDelete?.name}"? This cannot be undone.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setProductToDelete(null)}
        loading={deleting}
      />
    </Layout>
  );
}
