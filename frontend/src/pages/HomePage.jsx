import { Link } from "react-router-dom";
import { ShieldCheck, CheckCircle2, Store, ArrowRight } from "lucide-react";

export function HomePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <section className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 shadow-sm">
        <div className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 text-primary text-xs font-semibold border border-teal-200">
            <ShieldCheck className="h-4 w-4" />
            Verified Sellers · Inspected Pre-Owned Products
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Buy, Sell &amp; Discover Pre-Owned Products with Confidence across Tamil Nadu.
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            ReCommerce unites individual C2C sellers and verified B2C refurbishers in one trusted
            marketplace—with category-specific condition grading, optional expert inspections, and
            escrow-backed payments.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-white font-semibold text-sm transition-colors"
            >
              Browse Marketplace
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm transition-colors"
            >
              Create Account
            </Link>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-6 mt-10 pt-8 border-t border-slate-100">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              Dual-Layer Verification
            </div>
            <p className="text-xs text-slate-600">
              Independent seller KYC/GST verification and optional inspector-graded product reports.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
              <Store className="h-4 w-4 text-primary" />
              Hybrid C2C + B2C
            </div>
            <p className="text-xs text-slate-600">
              One account to shop, list personal items, or run a multi-employee refurbished store.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Protected Transactions
            </div>
            <p className="text-xs text-slate-600">
              Atomic single-stock reservation, Razorpay verification, and dispute resolution.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
