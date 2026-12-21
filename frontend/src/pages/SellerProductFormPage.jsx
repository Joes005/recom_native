import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { catalogService } from "../services/catalogService";

export function SellerProductFormPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [attributes, setAttributes] = useState([]);
  const [attrValues, setAttrValues] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    category: "",
    title: "",
    brand_name: "",
    model_name: "",
    description: "",
    condition_grade: "B",
    selling_price: "",
    original_price: "",
    quantity: 1,
    location_city: "Chennai",
    location_state: "Tamil Nadu",
    postal_code: "600001",
    is_negotiable: false,
  });

  useEffect(() => {
    catalogService.getCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  const handleCategoryChange = async (catId) => {
    setForm((prev) => ({ ...prev, category: catId }));
    setAttrValues({});
    const cat = categories.find((c) => c.id === catId);
    if (cat) {
      const attrs = await catalogService.getCategoryAttributes(cat.slug);
      setAttributes(attrs);
    } else {
      setAttributes([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    setSubmitting(true);
    try {
      const formattedAttributes = attributes
        .filter((a) => attrValues[a.id] !== undefined && attrValues[a.id] !== "")
        .map((a) => ({
          attribute: a.id,
          value_text: String(attrValues[a.id]),
        }));

      await catalogService.createProduct({
        ...form,
        original_price: form.original_price || null,
        quantity: Number(form.quantity),
        attributes: formattedAttributes,
      });
      navigate("/seller/products", { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.error?.message || "Failed to create product.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">List a Pre-Owned Product</h1>
        <p className="text-sm text-slate-600">Select a category to load category-specific specifications.</p>
      </div>

      {serverError && (
        <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">Category</label>
            <select
              required
              value={form.category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            >
              <option value="">Select category...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">Condition Grade</label>
            <select
              value={form.condition_grade}
              onChange={(e) => setForm({ ...form, condition_grade: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            >
              <option value="A">Grade A – Excellent</option>
              <option value="B">Grade B – Good</option>
              <option value="C">Grade C – Fair</option>
              <option value="D">Grade D – Significant Defects</option>
              <option value="PARTS">For Parts / Repair</option>
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium text-slate-700">Product Title</label>
          <input
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
            placeholder="Apple iPhone 14 128GB Blue"
          />
        </div>

        {attributes.length > 0 && (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Category Specifications
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {attributes.map((attr) => (
                <div key={attr.id} className="space-y-1">
                  <label className="block text-xs font-medium text-slate-700">
                    {attr.name} {attr.is_required ? "*" : ""}
                  </label>
                  {attr.data_type === "SELECT" && attr.options_json?.length > 0 ? (
                    <select
                      required={attr.is_required}
                      value={attrValues[attr.id] || ""}
                      onChange={(e) => setAttrValues({ ...attrValues, [attr.id]: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                    >
                      <option value="">Select...</option>
                      {attr.options_json.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      required={attr.is_required}
                      value={attrValues[attr.id] || ""}
                      onChange={(e) => setAttrValues({ ...attrValues, [attr.id]: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">Selling Price (₹)</label>
            <input
              required
              type="number"
              min="1"
              value={form.selling_price}
              onChange={(e) => setForm({ ...form, selling_price: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm tabular-nums"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">Original Price (₹, optional)</label>
            <input
              type="number"
              value={form.original_price}
              onChange={(e) => setForm({ ...form, original_price: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm tabular-nums"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">Stock Quantity</label>
            <input
              required
              type="number"
              min="1"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium text-slate-700">Description</label>
          <textarea
            required
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
            placeholder="Describe condition, included accessories, and any defects..."
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">City</label>
            <input
              required
              value={form.location_city}
              onChange={(e) => setForm({ ...form, location_city: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">PIN Code</label>
            <input
              required
              value={form.postal_code}
              onChange={(e) => setForm({ ...form, postal_code: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm font-mono"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-white font-semibold text-sm"
        >
          {submitting ? "Saving..." : "Save Product Draft"}
        </button>
      </form>
    </div>
  );
}
