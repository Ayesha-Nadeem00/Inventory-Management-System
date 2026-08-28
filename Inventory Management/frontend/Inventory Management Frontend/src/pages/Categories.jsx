import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Loading from "../components/Loading";
import ErrorMessage from "../components/ErrorMessage";
import ConfirmDialog from "../components/ConfirmDialog";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../api/categoryApi";
import { useToast } from "../components/ToastContext";

export default function Categories() {
  const showToast = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [name, setName] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadCategories() {
    setLoading(true);
    setError("");

    try {
      const res = await getCategories();
      setCategories(res.categories);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  function openAddForm() {
    setEditingCategory(null);
    setName("");
    setFormError("");
    setShowForm(true);
  }

  function openEditForm(category) {
    setEditingCategory(category);
    setName(category.name);
    setFormError("");
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!name.trim()) {
      setFormError("Category name is required");
      return;
    }

    setSubmitting(true);
    setFormError("");

    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, { name: name.trim() });
        showToast("Category updated successfully");
      } else {
        await createCategory({ name: name.trim() });
        showToast("Category created successfully");
      }

      setShowForm(false);
      loadCategories();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!categoryToDelete) return;
    setDeleting(true);

    try {
      await deleteCategory(categoryToDelete.id);
      showToast("Category deleted successfully");
      setCategoryToDelete(null);
      loadCategories();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Layout title="Categories">
      <div className="page-header">
        <div>
          <h1>Categories</h1>
          <div className="page-header-subtitle">{categories.length} categories</div>
        </div>
        <button className="btn btn-primary" onClick={openAddForm}>
          + Add Category
        </button>
      </div>

      <ErrorMessage message={error} />

      <div className="card" style={{ padding: 4 }}>
        {loading ? (
          <Loading label="Loading categories..." />
        ) : categories.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🗂️</div>
            No categories yet. Add your first one.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td>{category.name}</td>
                    <td>{new Date(category.created_at).toLocaleDateString()}</td>
                    <td>
                      <div className="row-actions">
                        <button className="btn btn-secondary btn-sm" onClick={() => openEditForm(category)}>
                          Edit
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => setCategoryToDelete(category)}>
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
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editingCategory ? "Edit Category" : "Add Category"}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group" style={{ marginBottom: 20 }}>
                <label>
                  Category Name <span className="required">*</span>
                </label>
                <input
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Electronics"
                  autoFocus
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
        open={!!categoryToDelete}
        title="Delete category"
        message={`Are you sure you want to delete "${categoryToDelete?.name}"?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setCategoryToDelete(null)}
        loading={deleting}
      />
    </Layout>
  );
}
