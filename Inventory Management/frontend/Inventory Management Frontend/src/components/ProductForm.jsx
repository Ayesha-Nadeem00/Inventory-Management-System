import { useEffect, useState } from "react";
import { getImageUrl } from "../api/client";

const emptyForm = {
  name: "",
  sku: "",
  price: "",
  quantity: "",
  category_id: "",
  supplier_id: "",
};

export default function ProductForm({
  initialValues,
  categories,
  suppliers,
  onSubmit,
  submitting,
  submitLabel = "Save Product",
}) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    if (initialValues) {
      setForm({
        name: initialValues.name ?? "",
        sku: initialValues.sku ?? "",
        price: initialValues.price ?? "",
        quantity: initialValues.quantity ?? "",
        category_id: initialValues.category_id ?? "",
        supplier_id: initialValues.supplier_id ?? "",
      });

      if (initialValues.image_url) {
        setImagePreview(getImageUrl(initialValues.image_url));
      }
    }
  }, [initialValues]);

  function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function validate() {
    const newErrors = {};

    if (!form.name.trim()) newErrors.name = "Product name is required";
    if (!form.sku.trim()) newErrors.sku = "SKU is required";

    if (form.price === "" || form.price === null) {
      newErrors.price = "Price is required";
    } else if (Number(form.price) < 0) {
      newErrors.price = "Price cannot be negative";
    }

    if (form.quantity === "" || form.quantity === null) {
      newErrors.quantity = "Quantity is required";
    } else if (Number(form.quantity) < 0) {
      newErrors.quantity = "Quantity cannot be negative";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    onSubmit(
      {
        name: form.name.trim(),
        sku: form.sku.trim(),
        price: Number(form.price),
        quantity: Number(form.quantity),
        category_id: form.category_id ? Number(form.category_id) : null,
        supplier_id: form.supplier_id ? Number(form.supplier_id) : null,
      },
      imageFile
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card" style={{ padding: 22, maxWidth: 720 }}>
      <div className="form-group" style={{ marginBottom: 18 }}>
        <label>Product Image</label>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {imagePreview ? (
            <img src={imagePreview} alt="Preview" className="table-thumb" style={{ width: 64, height: 64 }} />
          ) : (
            <div className="table-thumb-placeholder" style={{ width: 64, height: 64, fontSize: 22 }}>
              📦
            </div>
          )}
          <input
            className="form-control"
            type="file"
            accept="image/png, image/jpeg, image/webp"
            onChange={handleImageChange}
          />
        </div>
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label>
            Product Name <span className="required">*</span>
          </label>
          <input
            className="form-control"
            value={form.name}
            onChange={(e) => handleChange("name", e.target.value)}
            placeholder="e.g. Wireless Mouse"
          />
          {errors.name && <span className="form-error">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label>
            SKU <span className="required">*</span>
          </label>
          <input
            className="form-control"
            value={form.sku}
            onChange={(e) => handleChange("sku", e.target.value)}
            placeholder="e.g. WM-1001"
          />
          {errors.sku && <span className="form-error">{errors.sku}</span>}
        </div>

        <div className="form-group">
          <label>
            Price ($) <span className="required">*</span>
          </label>
          <input
            className="form-control"
            type="number"
            step="0.01"
            min="0"
            value={form.price}
            onChange={(e) => handleChange("price", e.target.value)}
            placeholder="0.00"
          />
          {errors.price && <span className="form-error">{errors.price}</span>}
        </div>

        <div className="form-group">
          <label>
            Quantity <span className="required">*</span>
          </label>
          <input
            className="form-control"
            type="number"
            min="0"
            value={form.quantity}
            onChange={(e) => handleChange("quantity", e.target.value)}
            placeholder="0"
          />
          {errors.quantity && <span className="form-error">{errors.quantity}</span>}
        </div>

        <div className="form-group">
          <label>Category</label>
          <select
            className="form-control"
            value={form.category_id ?? ""}
            onChange={(e) => handleChange("category_id", e.target.value)}
          >
            <option value="">-- Select category --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Supplier</label>
          <select
            className="form-control"
            value={form.supplier_id ?? ""}
            onChange={(e) => handleChange("supplier_id", e.target.value)}
          >
            <option value="">-- Select supplier --</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
