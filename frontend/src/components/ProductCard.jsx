import { Link } from "react-router-dom";
import { CheckCircle2, MapPin, ShieldCheck, Scale, Share2 } from "lucide-react";
import { ConditionGradeBadge } from "./ConditionGradeBadge";

export function ProductCard({ product, isCompared = false, onToggleCompare }) {
  const selling = Number(product.selling_price || 0);
  const original = product.original_price ? Number(product.original_price) : null;
  const discountPct = original && original > selling ? Math.round(((original - selling) / original) * 100) : null;

  const handleShare = (e) => {
    e.preventDefault();
    const url = `${window.location.origin}/products/${product.id}`;
    const text = `Check out ${product.title} for ₹${selling.toLocaleString("en-IN")} on ReCommerce: ${url}`;
    if (navigator.share) {
      navigator.share({ title: product.title, text, url }).catch(() => {});
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:border-primary/50 hover:shadow-lg transition-all flex flex-col">
      <Link to={`/products/${product.id}`} className="relative aspect-[4/3] bg-slate-50 block overflow-hidden">
        {product.primary_image ? (
          <img
            src={product.primary_image}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-xs text-slate-400">
            <span>{product.category_name || "Pre-Owned"}</span>
          </div>
        )}
        <div className="absolute top-2.5 left-2.5">
          <ConditionGradeBadge grade={product.condition_grade} />
        </div>
        {discountPct && (
          <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-emerald-600 text-white text-[11px] font-bold shadow-sm">
            {discountPct}% OFF
          </div>
        )}
        {product.is_inspected && (
          <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-900/90 text-teal-300 text-[11px] font-semibold shadow">
            <CheckCircle2 className="h-3 w-3 text-teal-400" />
            ReCommerce Inspected
          </div>
        )}
      </Link>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">
            {product.category_name}
          </div>
          <Link to={`/products/${product.id}`} className="block font-semibold text-sm text-slate-900 line-clamp-2 hover:text-primary leading-snug">
            {product.title}
          </Link>

          <div className="flex items-baseline gap-2 flex-wrap pt-1">
            <span className="text-lg font-bold text-slate-900 tabular-nums">
              ₹{selling.toLocaleString("en-IN")}
            </span>
            {original && original > selling && (
              <span className="text-xs text-slate-400 line-through tabular-nums">
                ₹{original.toLocaleString("en-IN")}
              </span>
            )}
          </div>
        </div>

        <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            {product.location_city}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            {product.seller_verified && (
              <span className="inline-flex items-center gap-0.5 text-sky-700 font-semibold" title="Verified Seller">
                <ShieldCheck className="h-3.5 w-3.5" />
                {product.seller_type === "BUSINESS" ? "Store" : "Verified"}
              </span>
            )}
            <button
              type="button"
              onClick={handleShare}
              className="p-1 rounded border border-slate-200 hover:bg-emerald-50 hover:text-emerald-700"
              title="Share on WhatsApp"
            >
              <Share2 className="h-3.5 w-3.5" />
            </button>
            {onToggleCompare && (
              <button
                type="button"
                onClick={() => onToggleCompare(product.id)}
                className={`p-1 rounded border text-[11px] ${
                  isCompared ? "border-primary bg-indigo-50 text-primary" : "border-slate-200 hover:bg-slate-50"
                }`}
                title="Compare product"
              >
                <Scale className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
