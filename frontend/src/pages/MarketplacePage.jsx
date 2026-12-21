import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, Scale } from "lucide-react";
import { catalogService } from "../services/catalogService";
import { ProductCard } from "../components/ProductCard";

export function MarketplacePage() {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryAttrs, setCategoryAttrs] = useState([]);
  const [attrFilters, setAttrFilters] = useState({});
  const [loading, setLoading] = useState(true);
  const [compareIds, setCompareIds] = useState([]);

  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    category: searchParams.get("category") || "",
    condition_grade: searchParams.get("condition_grade") || "",
    min_price: "",
    max_price: "",
    is_inspected: searchParams.get("is_inspected") || "",
    ordering: "-created_at",
  });

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      search: searchParams.get("search") || "",
      category: searchParams.get("category") || "",
      condition_grade: searchParams.get("condition_grade") || "",
      is_inspected: searchParams.get("is_inspected") || "",
    }));
  }, [searchParams]);

  useEffect(() => {
    catalogService.getCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    if (!filters.category) {
      setCategoryAttrs([]);
      setAttrFilters({});
      return;
    }
    catalogService
      .getCategoryAttributes(filters.category)
      .then((attrs) => setCategoryAttrs(attrs.filter((a) => a.is_filterable)))
      .catch(() => setCategoryAttrs([]));
  }, [filters.category]);

  useEffect(() => {
    setLoading(true);
    const params = {
      ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== "")),
      ...Object.fromEntries(
        Object.entries(attrFilters)
          .filter(([, v]) => v !== "")
          .map(([code, v]) => [`attr_${code}`, v])
      ),
    };
    catalogService
      .getProducts(params)
      .then((res) => setProducts(res.data || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [filters, attrFilters]);

  const toggleCompare = (id) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : prev.length < 4 ? [...prev, id] : prev
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Browse Marketplace</h1>
          <p className="text-sm text-slate-600">Pre-owned &amp; refurbished items across Tamil Nadu</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-72">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Search mobiles, laptops, furniture..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 bg-white text-sm focus:border-primary focus:outline-none"
            />
          </div>
          <select
            value={filters.ordering}
            onChange={(e) => setFilters({ ...filters, ordering: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="-created_at">Newest First</option>
            <option value="selling_price">Price: Low to High</option>
            <option value="-selling_price">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <aside className="w-full lg:w-64 shrink-0 bg-white rounded-xl border border-slate-200 p-5 space-y-5 h-fit">
          <div className="flex items-center gap-2 font-semibold text-sm text-slate-900">
            <SlidersHorizontal className="h-4 w-4 text-primary" />
            Filters
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600">Category</label>
            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600">Condition Grade</label>
            <select
              value={filters.condition_grade}
              onChange={(e) => setFilters({ ...filters, condition_grade: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">Any Condition</option>
              <option value="A">Grade A – Excellent</option>
              <option value="B">Grade B – Good</option>
              <option value="C">Grade C – Fair</option>
              <option value="D">Grade D – Defects</option>
              <option value="PARTS">For Parts / Repair</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Min ₹</label>
              <input
                type="number"
                value={filters.min_price}
                onChange={(e) => setFilters({ ...filters, min_price: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Max ₹</label>
              <input
                type="number"
                value={filters.max_price}
                onChange={(e) => setFilters({ ...filters, max_price: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.is_inspected === "true"}
              onChange={(e) => setFilters({ ...filters, is_inspected: e.target.checked ? "true" : "" })}
              className="rounded border-slate-300 text-primary focus:ring-primary"
            />
            ReCommerce Inspected Only
          </label>

          {categoryAttrs.length > 0 && (
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Specs Filter
              </div>
              {categoryAttrs.map((attr) => (
                <div key={attr.id} className="space-y-1">
                  <label className="block text-xs font-medium text-slate-600">{attr.name}</label>
                  {attr.data_type === "SELECT" && attr.options_json?.length > 0 ? (
                    <select
                      value={attrFilters[attr.code] || ""}
                      onChange={(e) => setAttrFilters({ ...attrFilters, [attr.code]: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    >
                      <option value="">Any {attr.name}</option>
                      {attr.options_json.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      value={attrFilters[attr.code] || ""}
                      onChange={(e) => setAttrFilters({ ...attrFilters, [attr.code]: e.target.value })}
                      placeholder={`Filter ${attr.name}`}
                      className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </aside>

        <div className="flex-1">
          {loading ? (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-72 rounded-xl bg-white border border-slate-200 animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
              <h2 className="text-lg font-semibold text-slate-900">No matching products found</h2>
              <p className="text-sm text-slate-600">Try clearing filters or searching another category.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isCompared={compareIds.includes(product.id)}
                  onToggleCompare={toggleCompare}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {compareIds.length >= 2 && (
        <div className="fixed bottom-5 right-5 z-40 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-4">
          <span className="text-sm font-medium flex items-center gap-2">
            <Scale className="h-4 w-4 text-teal-400" />
            {compareIds.length} items selected
          </span>
          <Link
            to={`/compare?ids=${compareIds.join(",")}`}
            className="px-3.5 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-xs font-semibold"
          >
            Compare Now
          </Link>
        </div>
      )}
    </div>
  );
}
