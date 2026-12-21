import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Store, ShieldCheck, MapPin, Star } from "lucide-react";
import api from "../services/api";
import { catalogService } from "../services/catalogService";
import { ProductCard } from "../components/ProductCard";

export function PublicSellerStorePage() {
  const { slug } = useParams();
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get(`/sellers/stores/${slug}/`).then((r) => r.data),
      catalogService.getProducts({ seller_slug: slug }).then((r) => r.data || []),
    ])
      .then(([storeData, prodList]) => {
        setStore(storeData);
        setProducts(prodList);
      })
      .catch(() => {
        setStore(null);
        setProducts([]);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="h-48 bg-white rounded-2xl border border-slate-200 animate-pulse" />
      </div>
    );
  }

  if (!store) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-2">
        <Store className="h-10 w-10 text-slate-300 mx-auto" />
        <h1 className="text-xl font-bold text-slate-900">Store Not Found</h1>
        <p className="text-sm text-slate-600">This seller storefront is unavailable.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-bold text-slate-900">{store.store_name}</h1>
            {store.verification_status === "VERIFIED" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200">
                <ShieldCheck className="h-3.5 w-3.5" /> Verified Store
              </span>
            )}
          </div>
          {store.description && <p className="text-sm text-slate-600 max-w-2xl">{store.description}</p>}
          <div className="flex flex-wrap gap-4 text-xs text-slate-500 pt-1">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" /> {store.city || "Tamil Nadu"}, {store.state}
            </span>
            <span className="inline-flex items-center gap-1">
              <Star className="h-3.5 w-3.5 text-amber-500" /> {store.rating_avg} Rating · {store.total_sales} Sales
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Store Catalog ({products.length})</h2>
        {products.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
            No active listings from this store yet.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
