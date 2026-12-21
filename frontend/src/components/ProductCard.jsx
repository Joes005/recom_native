import { Link } from "react-router-dom";
import { CheckCircle2, MapPin, ShieldCheck, Scale } from "lucide-react";
import { ConditionGradeBadge } from "./ConditionGradeBadge";

export function ProductCard({ product, isCompared = false, onToggleCompare }) {
  const selling = Number(product.selling_price || 0);
  const original = product.original_price ? Number(product.original_price) : null;
  const discountPct = original && original > selling ? Math.round(((original - selling) / original) * 100) : null;

  return (
    <div className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:border-primary/40 hover:shadow-md transition-all flex flex-col">
      <Link to={`/products/${product.id}`} className="relative aspect-[4/3] bg-slate-100 block overflow-hidden">
        {product.primary_image ? (
          <img
            src={product.primary_image}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
            No Image
          </div>
        )}
        <div className="absolute top-2.5 left-2.5">
          <ConditionGradeBadge grade={product.condition_grade} />
        </div>
        {product.is_inspected && (
          <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-700 text-white text-[11px] font-semibold shadow-sm">
            <CheckCircle2 className="h-3 w-3" />
            Inspected
          </div>
        )}
      </Link>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          <Link to={`/products/${product.id}`} className="block font-semibold text-sm text-slate-900 line-clamp-2 hover:text-primary">
            {product.title}
          </Link>

          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-lg font-bold text-slate-900 tabular-nums">
              ₹{selling.toLocaleString("en-IN")}
            </span>
            {original && original > selling && (
              <>
                <span className="text-xs text-slate-400 line-through tabular-nums">
                  ₹{original.toLocaleString("en-IN")}
                </span>
                <span className="text-xs font-semibold text-emerald-700">{discountPct}% off</span>
              </>
            )}
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            {product.location_city}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            {product.seller_verified && (
              <span className="inline-flex items-center gap-0.5 text-sky-700 font-medium" title="Verified Seller">
                <ShieldCheck className="h-3.5 w-3.5" />
                {product.seller_type === "BUSINESS" ? "Store" : "Verified"}
              </span>
            )}
            {onToggleCompare && (
              <button
                type="button"
                onClick={() => onToggleCompare(product.id)}
                className={`p-1 rounded border text-[11px] ${
                  isCompared ? "border-primary bg-teal-50 text-primary" : "border-slate-200 hover:bg-slate-50"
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
