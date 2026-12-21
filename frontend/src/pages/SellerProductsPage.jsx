import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Send, Package } from "lucide-react";
import { catalogService } from "../services/catalogService";
import { ConditionGradeBadge } from "../components/ConditionGradeBadge";

export function SellerProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadProducts = () => {
    setLoading(true);
    catalogService
      .getProducts({ mine: "true" })
      .then((res) => setProducts(res.data || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleSubmitModeration = async (id) => {
    await catalogService.submitForModeration(id);
    loadProducts();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Product Listings</h1>
          <p className="text-sm text-slate-600">Create, manage, and submit products for moderation.</p>
        </div>
        <Link
          to="/seller/products/new"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white text-sm font-semibold"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </Link>
      </div>

      {loading ? (
        <div className="h-40 bg-white rounded-xl border border-slate-200 animate-pulse" />
      ) : products.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <Package className="h-10 w-10 text-slate-400 mx-auto" />
          <h2 className="text-lg font-semibold text-slate-900">No listings yet</h2>
          <p className="text-sm text-slate-600">List your first pre-owned or refurbished item.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
          {products.map((p) => (
            <div key={p.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-slate-900">{p.title}</span>
                  <ConditionGradeBadge grade={p.condition_grade} />
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                    {p.status}
                  </span>
                </div>
                <div className="text-xs text-slate-500">
                  {p.category_name} · ₹{Number(p.selling_price).toLocaleString("en-IN")} · Stock: {p.available_qty ?? 1}
                </div>
              </div>

              {p.status === "DRAFT" && (
                <button
                  type="button"
                  onClick={() => handleSubmitModeration(p.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-primary text-primary hover:bg-teal-50 text-xs font-semibold"
                >
                  <Send className="h-3.5 w-3.5" />
                  Submit for Approval
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
