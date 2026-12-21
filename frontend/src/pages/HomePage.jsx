import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  CheckCircle2,
  Truck,
  ArrowRight,
  Sparkles,
  Tag,
  TrendingUp,
  Leaf,
  Wallet,
} from "lucide-react";
import api from "../services/api";
import { catalogService } from "../services/catalogService";
import { ProductCard } from "../components/ProductCard";
import { ConditionGradeBadge } from "../components/ConditionGradeBadge";
import { ResaleEstimatorWidget } from "../components/ResaleEstimatorWidget";
import { getRecentlyViewed } from "../utils/recentlyViewed";

const TRENDING_CHIPS = [
  { label: "ReCommerce Inspected", to: "/marketplace?is_inspected=true" },
  { label: "Under ₹15,000", to: "/marketplace?max_price=15000" },
  { label: "Grade A Like-New", to: "/marketplace?condition_grade=A" },
  { label: "Mobiles & Tablets", to: "/marketplace?category=mobiles-and-tablets" },
  { label: "Laptops", to: "/marketplace?category=computers-and-laptops" },
  { label: "Furniture", to: "/marketplace?category=furniture" },
];

export function HomePage() {
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [banners, setBanners] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);

  useEffect(() => {
    setRecentlyViewed(getRecentlyViewed());
    catalogService.getCategories().then(setCategories).catch(() => setCategories([]));
    api.get("/admin/public-banners/").then((r) => setBanners(Array.isArray(r.data) ? r.data : [])).catch(() => setBanners([]));
    catalogService
      .getProducts({ ordering: "-created_at" })
      .then((res) => setFeaturedProducts((res.data || []).slice(0, 8)))
      .catch(() => setFeaturedProducts([]));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      {/* Trending Quick Chips Bar */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
        <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 shrink-0">
          <TrendingUp className="h-3.5 w-3.5 text-amber-600" />
          Trending:
        </span>
        {TRENDING_CHIPS.map((chip) => (
          <Link
            key={chip.label}
            to={chip.to}
            className="shrink-0 px-3 py-1 rounded-full bg-white border border-slate-200 hover:border-primary hover:text-primary text-xs font-medium text-slate-700 transition-colors shadow-sm"
          >
            {chip.label}
          </Link>
        ))}
      </div>

      {/* Flipkart-style Category Quick Strip */}
      {categories.length > 0 && (
        <section className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm overflow-x-auto">
          <div className="flex items-center gap-4 min-w-max">
            {categories.slice(0, 10).map((cat) => (
              <Link
                key={cat.id}
                to={`/marketplace?category=${cat.slug}`}
                className="flex flex-col items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-indigo-50/60 transition-colors min-w-[96px] text-center"
              >
                <div className="h-10 w-10 rounded-full bg-indigo-50 text-primary flex items-center justify-center border border-indigo-100">
                  <Tag className="h-4 w-4" />
                </div>
                <span className="text-xs font-semibold text-slate-700 line-clamp-1">{cat.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Hero Split: Banner + Cashify-style Instant Resale Estimator */}
      <section className="grid lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 rounded-2xl bg-gradient-to-br from-slate-950 via-indigo-950 to-indigo-800 text-white p-8 sm:p-10 flex flex-col justify-between shadow-lg">
          <div className="space-y-4 max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/25 text-indigo-200 border border-indigo-400/30 text-xs font-semibold">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              ReCommerce Assured · Tamil Nadu Launch
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
              Buy Smart. Sell Fast. Trust Every Grade.
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              India&apos;s hybrid C2C + B2C marketplace for verified pre-owned &amp; refurbished
              products—with transparent Condition Grades, optional expert inspection, and Razorpay escrow.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-6">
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
              Open Seller Store
            </Link>
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300 font-medium ml-auto">
              <Leaf className="h-4 w-4" />
              Circular Economy · Zero E-Waste
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          <ResaleEstimatorWidget />
        </div>
      </section>

      {/* Easy-to-Understand 3-Step Visual Explainer */}
      <section className="grid md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-4 shadow-sm">
          <div className="h-10 w-10 rounded-xl bg-indigo-50 text-primary font-bold flex items-center justify-center shrink-0">
            1
          </div>
          <div>
            <div className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Pick Your Condition Grade
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Compare Grade A to Parts clearly—plus filter for ReCommerce Inspected items.
            </p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-4 shadow-sm">
          <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-700 font-bold flex items-center justify-center shrink-0">
            2
          </div>
          <div>
            <div className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <Wallet className="h-4 w-4 text-amber-600" />
              Escrow-Protected Checkout
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Pay safely via Razorpay. Single-stock items are reserved atomically for you.
            </p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start gap-4 shadow-sm">
          <div className="h-10 w-10 rounded-xl bg-sky-50 text-sky-700 font-bold flex items-center justify-center shrink-0">
            3
          </div>
          <div>
            <div className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
              <Truck className="h-4 w-4 text-sky-600" />
              Tracked Delivery &amp; Returns
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Live AWB shipment tracking across Tamil Nadu with 7-day eligible returns.
            </p>
          </div>
        </div>
      </section>

      {/* Back Market-style Condition Grade Guide */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold text-slate-900">Transparent Condition Grading</h2>
          </div>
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

      {/* Server-Driven Promotional Banners (Flipkart SDUI) */}
      {banners.length > 0 && (
        <section className="grid md:grid-cols-2 gap-4">
          {banners.map((b) => (
            <Link
              key={b.id}
              to={b.target_url || "/marketplace"}
              className="rounded-xl overflow-hidden border border-slate-200 bg-white shadow-sm hover:shadow-md transition-shadow block"
            >
              <div className="p-4 flex items-center justify-between bg-gradient-to-r from-indigo-600 to-indigo-800 text-white">
                <span className="font-bold text-sm">{b.title}</span>
                <span className="text-xs font-semibold text-amber-300">Explore →</span>
              </div>
            </Link>
          ))}
        </section>
      )}

      {/* Shopsy-style Budget Slabs */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "Budget Finds", sub: "Under ₹2,999", to: "/marketplace?max_price=2999", bg: "from-indigo-600 to-indigo-700" },
          { label: "Smart Value", sub: "Under ₹9,999", to: "/marketplace?max_price=9999", bg: "from-emerald-600 to-emerald-700" },
          { label: "Refurbished Pro", sub: "Under ₹24,999", to: "/marketplace?max_price=24999", bg: "from-amber-500 to-orange-600" },
          { label: "Inspected Flagships", sub: "Expert Verified", to: "/marketplace?is_inspected=true", bg: "from-slate-800 to-slate-950" },
        ].map((slab) => (
          <Link
            key={slab.label}
            to={slab.to}
            className={`rounded-xl bg-gradient-to-r ${slab.bg} text-white p-4 shadow-sm hover:opacity-95 transition-opacity`}
          >
            <div className="text-xs font-medium text-white/80">{slab.sub}</div>
            <div className="text-base font-bold mt-0.5">{slab.label} →</div>
          </Link>
        ))}
      </section>

      {/* Recently Viewed Strip (Amazon / Flipkart Style) */}
      {recentlyViewed.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Recently Viewed by You</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recentlyViewed.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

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
