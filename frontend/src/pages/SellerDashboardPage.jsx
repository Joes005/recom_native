import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, Clock, Store, FileText } from "lucide-react";
import { sellerService } from "../services/sellerService";

export function SellerDashboardPage() {
  const [seller, setSeller] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notSeller, setNotSeller] = useState(false);

  useEffect(() => {
    sellerService
      .getMySellerProfile()
      .then(setSeller)
      .catch(() => setNotSeller(true))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="bg-white rounded-xl border border-slate-200 p-8 animate-pulse h-48" />;
  }

  if (notSeller || !seller) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
        <Store className="h-10 w-10 text-primary mx-auto" />
        <h2 className="text-xl font-bold text-slate-900">No Seller Profile Yet</h2>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Register as an Individual C2C Seller or create a B2C Business Store to start listing products.
        </p>
        <Link
          to="/seller/onboarding"
          className="inline-flex items-center px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-white font-semibold text-sm"
        >
          Complete Seller Onboarding
        </Link>
      </div>
    );
  }

  const isVerified = seller.verification_status === "VERIFIED";

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{seller.display_name}</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {seller.seller_type === "BUSINESS" ? "B2C Business Store" : "C2C Individual Seller"} ·{" "}
            {seller.city || "Tamil Nadu"}, {seller.state}
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
            isVerified
              ? "bg-green-50 text-green-700 border border-green-200"
              : "bg-amber-50 text-amber-700 border border-amber-200"
          }`}
        >
          {isVerified ? <BadgeCheck className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
          {seller.verification_status}
        </span>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Total Sales</div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">{seller.total_sales}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500">Seller Rating</div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">{seller.rating_avg} / 5.0</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" />
            Storefront
          </div>
          <div className="text-sm font-semibold text-primary mt-2 truncate">
            {seller.store ? `/stores/${seller.store.slug}` : "Individual Seller"}
          </div>
        </div>
      </div>
    </div>
  );
}
