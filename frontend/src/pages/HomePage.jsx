import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  CheckCircle2,
  Truck,
  RotateCcw,
  ArrowRight,
  Sparkles,
  Tag,
} from "lucide-react";
import { catalogService } from "../services/catalogService";
import { ProductCard } from "../components/ProductCard";
import { ConditionGradeBadge } from "../components/ConditionGradeBadge";

export function HomePage() {
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);

  useEffect(() => {
    catalogService.getCategories().then(setCategories).catch(() => setCategories([]));
    catalogService
      .getProducts({ ordering: "-created_at" })
      .then((res) => setFeaturedProducts((res.data || []).slice(0, 8)))
      .catch(() => setFeaturedProducts([]));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      {/* Flipkart-style Category Quick Strip */}
      {categories.length > 0 && (
        <section className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm overflow-x-auto">
          <div className="flex items-center gap-4 min-w-max">
            {categories.slice(0, 10).map((cat) => (
              <Link
                key={cat.id}
                to={`/marketplace?category=${cat.slug}`}
                className="flex flex-col items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors min-w-[96px] text-center"
              >
                <div className="h-10 w-10 rounded-full bg-teal-50 text-primary flex items-center justify-center border border-teal-100">
                  <Tag className="h-4 w-4" />
                </div>
                <span className="text-xs font-semibold text-slate-700 line-clamp-1">{cat.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Hero Split Banner (Amazon/Flipkart + Back Market Aesthetic) */}
      <section className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-teal-900 text-white p-8 sm:p-10 flex flex-col justify-between shadow-md">
          <div className="space-y-4 max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/30 text-xs font-semibold">
              <Sparkles className="h-3.5 w-3.5" />
              ReCommerce Assured · Tamil Nadu Launch
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
              Refurbished &amp; Pre-Owned Tech, Graded Like New.
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Save up to 60% on certified phones, laptops, electronics &amp; home essentials—with
              transparent Condition Grades (A–Parts), optional expert inspection, and Razorpay escrow.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 pt-6">
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-colors"
            >
              Shop Verified Deals
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/seller/onboarding"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/20 transition-colors"
            >
              Sell Your Item
            </Link>
          </div>
        </div>

        {/* Right Trust Highlights Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between gap-4 shadow-sm">
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Why ReCommerce Beats Classifieds
            </h2>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-slate-900">Expert Product Inspection</div>
                <p className="text-xs text-slate-600">Independent grade verification before you buy.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-slate-900">Verified C2C &amp; B2C Sellers</div>
                <p className="text-xs text-slate-600">KYC &amp; GSTIN checked sellers with public ratings.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Truck className="h-5 w-5 text-sky-600 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-slate-900">Managed Pickup &amp; Delivery</div>
                <p className="text-xs text-slate-600">Tracked doorstep fulfillment across Tamil Nadu.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <RotateCcw className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-slate-900">Escrow &amp; Easy Returns</div>
                <p className="text-xs text-slate-600">Your payment is protected until delivery.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Back Market-style Condition Grade Guide */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900">Transparent Condition Grading</h2>
          <Link to="/marketplace" className="text-xs font-semibold text-primary hover:underline">
            Filter by grade →
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            { grade: "A", desc: "Minimal to no signs of use. 100% functional." },
            { grade: "B", desc: "Light micro-scratches. 100% functional." },
            { grade: "C", desc: "Visible cosmetic wear. Fully working." },
            { grade: "D", desc: "Significant defects explicitly disclosed." },
            { grade: "PARTS", desc: "Non-working units for spare parts or repair." },
          ].map((item) => (
            <Link
              key={item.grade}
              to={`/marketplace?condition_grade=${item.grade}`}
              className="p-3.5 rounded-xl border border-slate-200 hover:border-primary/40 hover:bg-slate-50 transition-all space-y-2"
            >
              <ConditionGradeBadge grade={item.grade} />
              <p className="text-xs text-slate-600">{item.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Live Marketplace Listings */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Latest Verified Listings</h2>
          <Link to="/marketplace" className="text-sm font-semibold text-primary hover:underline">
            View All →
          </Link>
        </div>
        {featuredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
            <p className="text-sm text-slate-600">
              No active listings yet. Be the first seller in Tamil Nadu to list a product!
            </p>
            <Link
              to="/seller/onboarding"
              className="inline-flex px-4 py-2 rounded-lg bg-primary text-white text-xs font-semibold"
            >
              Start Selling
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
