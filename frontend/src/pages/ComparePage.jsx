import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { catalogService } from "../services/catalogService";
import { ConditionGradeBadge } from "../components/ConditionGradeBadge";

export function ComparePage() {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ids = (searchParams.get("ids") || "").split(",").filter(Boolean);
    if (ids.length === 0) {
      setLoading(false);
      return;
    }
    catalogService
      .compareProducts(ids)
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [searchParams]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Compare Products</h1>
        <Link to="/marketplace" className="text-sm font-medium text-primary hover:underline">
          Back to Marketplace
        </Link>
      </div>

      {loading ? (
        <div className="h-64 bg-white rounded-xl border border-slate-200 animate-pulse" />
      ) : products.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-600">
          Select 2 to 4 products in the marketplace to compare them side by side.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="p-4 font-semibold text-slate-600 w-44">Feature</th>
                {products.map((p) => (
                  <th key={p.id} className="p-4 font-bold text-slate-900 min-w-[200px]">
                    <Link to={`/products/${p.id}`} className="hover:text-primary">
                      {p.title}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="p-4 font-medium text-slate-600">Price</td>
                {products.map((p) => (
                  <td key={p.id} className="p-4 font-bold tabular-nums">
                    ₹{Number(p.selling_price).toLocaleString("en-IN")}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-slate-600">Condition</td>
                {products.map((p) => (
                  <td key={p.id} className="p-4">
                    <ConditionGradeBadge grade={p.condition_grade} />
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-slate-600">Inspected</td>
                {products.map((p) => (
                  <td key={p.id} className="p-4">{p.is_inspected ? "Yes" : "No"}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-slate-600">Location</td>
                {products.map((p) => (
                  <td key={p.id} className="p-4">{p.location_city}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
