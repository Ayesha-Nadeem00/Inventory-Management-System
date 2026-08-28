import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import ConfirmDialog from "../components/ConfirmDialog";
import {
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} from "../api/supplierApi";
import { useToast } from "../components/ToastContext";

const emptyForm = { name: "", email: "", phone: "", address: "" };

export default function Suppliers() {
  const showToast = useToast();

  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [supplierToDelete, setSupplierToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadSuppliers() {
    setLoading(true);
    setError("");

    try {
      const res = await getSuppliers();
      setSuppliers(res.suppliers);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSuppliers();
  }, []);

  function openAddForm() {
    setEditingSupplier(null);
    setForm(emptyForm);
    setFormError("");
    setShowForm(true);
  }

  function openEditForm(supplier) {
    setEditingSupplier(supplier);
    setForm({
      name: supplier.name || "",
      email: supplier.email || "",
      phone: supplier.phone || "",
      address: supplier.address || "",
    });
    setFormError("");
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.name.trim()) {
      setFormError("Supplier name is required");
      return;
    }

    setSubmitting(true);
    setFormError("");

    try {
      if (editingSupplier) {
        await updateSupplier(editingSupplier.id, form);
        showToast("Supplier updated successfully");
      } else {
        await createSupplier(form);
        showToast("Supplier created successfully");
      }

      setShowForm(false);
      loadSuppliers();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!supplierToDelete) return;
    setDeleting(true);

    try {
      await deleteSupplier(supplierToDelete.id);
      showToast("Supplier deleted successfully");
      setSupplierToDelete(null);
      loadSuppliers();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Layout title="Suppliers">
      <div className="page-header">
        <div>
          <h1>Suppliers</h1>
          <div className="page-header-subtitle">{suppliers.length} suppliers</div>
        </div>
        <button className="btn btn-primary" onClick={openAddForm}>
          + Add Supplier
        </button>
      </div>

      <ErrorMessage message={error} />

      <div className="card" style={{ padding: 4 }}>
        {loading ? (
          <Loading label="Loading suppliers..." />
        ) : suppliers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🚚</div>
            No suppliers yet. Add your first one.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((supplier) => (
                  <tr key={supplier.id}>
                    <td>{supplier.name}</td>
                    <td>{supplier.email || "-"}</td>
                    <td>{supplier.phone || "-"}</td>
                    <td>{supplier.address || "-"}</td>
                    <td>
                      <div className="row-actions">
                        <button className="btn btn-secondary btn-sm" onClick={() => openEditForm(supplier)}>
                          Edit
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => setSupplierToDelete(supplier)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
            <h3>{editingSupplier ? "Edit Supplier" : "Add Supplier"}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>
                  Supplier Name <span className="required">*</span>
                </label>
                <input
                  className="form-control"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  className="form-control"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input
                  className="form-control"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div className="form-group" style={{ marginBottom: 20 }}>
                <label>Address</label>
                <input
                  className="form-control"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                />
                {formError && <span className="form-error">{formError}</span>}
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowForm(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!supplierToDelete}
        title="Delete supplier"
        message={`Are you sure you want to delete "${supplierToDelete?.name}"?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setSupplierToDelete(null)}
        loading={deleting}
      />
    </Layout>
  );
}
