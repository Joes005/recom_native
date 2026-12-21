import { useEffect, useState } from "react";
import { Check, X, ShieldAlert } from "lucide-react";
import api from "../services/api";
import { ConditionGradeBadge } from "../components/ConditionGradeBadge";

export function OpsModerationPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPending = () => {
    setLoading(true);
    api
      .get("/products/", { params: { mine: "true" } })
      .then((res) => {
        const list = res.data.data || [];
        setProducts(list.filter((p) => p.status === "PENDING"));
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPending();
  }, []);

  const handleModerate = async (id, action) => {
    await api.post(`/products/${id}/moderate/`, { action, reason: `Moderated: ${action}` });
    loadPending();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <ShieldAlert className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold text-slate-900">Product Moderation Queue</h1>
      </div>

      {loading ? (
        <div className="h-40 bg-white rounded-xl border border-slate-200 animate-pulse" />
      ) : products.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-600">
          No pending listings awaiting moderation.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
          {products.map((p) => (
            <div key={p.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900">{p.title}</span>
                  <ConditionGradeBadge grade={p.condition_grade} />
                </div>
                <div className="text-xs text-slate-500">
                  Seller: {p.seller_name} · ₹{Number(p.selling_price).toLocaleString("en-IN")}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleModerate(p.id, "APPROVE")}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                >
                  <Check className="h-3.5 w-3.5" /> Approve
                </button>
                <button
                  type="button"
                  onClick={() => handleModerate(p.id, "REJECT")}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
                >
                  <X className="h-3.5 w-3.5" /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
