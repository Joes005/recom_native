import { Link } from "react-router-dom";
import { ShieldCheck, Mail, Phone, Store, Heart, LifeBuoy, PackageCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function BuyerDashboardPage() {
  const { user } = useAuth();
  const isSeller = user?.roles?.some((r) => r === "INDIVIDUAL_SELLER" || r === "BUSINESS_SELLER");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome, {user?.profile?.full_name || user?.email}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Roles: {user?.roles?.join(", ") || "CUSTOMER"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
              user?.is_email_verified
                ? "bg-green-50 text-green-700 border border-green-200"
                : "bg-amber-50 text-amber-700 border border-amber-200"
            }`}
          >
            <Mail className="h-3.5 w-3.5" />
            {user?.is_email_verified ? "Email Verified" : "Email Unverified"}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
              user?.is_phone_verified
                ? "bg-green-50 text-green-700 border border-green-200"
                : "bg-slate-100 text-slate-700 border border-slate-200"
            }`}
          >
            <Phone className="h-3.5 w-3.5" />
            {user?.is_phone_verified ? "Phone Verified" : "Phone Unverified"}
          </span>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <ShieldCheck className="h-4 w-4 text-primary" />
            Account &amp; Addresses
          </div>
          <p className="text-xs text-slate-600 mt-2">
            Manage your buyer profile, verified email/mobile, and saved Tamil Nadu delivery addresses.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Store className="h-4 w-4 text-primary" />
              {isSeller ? "Seller Hub" : "Sell on ReCommerce"}
            </div>
            <p className="text-xs text-slate-600 mt-2">
              {isSeller
                ? "Switch to your Seller Hub to manage your store, verification, and listings."
                : "Register as an Individual C2C seller or create a B2C Business Store with your team."}
            </p>
          </div>
          <Link
            to={isSeller ? "/seller" : "/seller/onboarding"}
            className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold"
          >
            {isSeller ? "Open Seller Hub" : "Start Selling"}
          </Link>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <PackageCheck className="h-4 w-4 text-primary" />
              Orders, Wishlist &amp; Support
            </div>
            <p className="text-xs text-slate-600 mt-2">
              Track your orders, manage saved wishlist items, or raise a customer support ticket.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/orders" className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold hover:bg-slate-50">
              Orders
            </Link>
            <Link to="/wishlist" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold hover:bg-slate-50">
              <Heart className="h-3.5 w-3.5" /> Wishlist
            </Link>
            <Link to="/support" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold hover:bg-slate-50">
              <LifeBuoy className="h-3.5 w-3.5" /> Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
