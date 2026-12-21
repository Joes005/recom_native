import { Link, NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, Store, Users, ArrowLeft, ShieldCheck, Package, Truck, IndianRupee } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function SellerLayout() {
  const { user } = useAuth();
  const isBusiness = user?.roles?.includes("BUSINESS_SELLER");

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive ? "bg-teal-50 text-primary" : "text-slate-700 hover:bg-slate-100"
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/seller" className="flex items-center gap-2 font-bold text-slate-900">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
              <Store className="h-4 w-4" />
            </span>
            <span>Seller Hub</span>
          </Link>
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
            {isBusiness ? "B2C Business" : "C2C Individual"}
          </span>
        </div>

        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Switch to Buyer View
        </Link>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col md:flex-row gap-6">
        <aside className="w-full md:w-60 shrink-0 space-y-1">
          <NavLink to="/seller" end className={navLinkClass}>
            <LayoutDashboard className="h-4 w-4" />
            Overview
          </NavLink>
          <NavLink to="/seller/products" className={navLinkClass}>
            <Package className="h-4 w-4" />
            Products
          </NavLink>
          <NavLink to="/seller/orders" className={navLinkClass}>
            <Truck className="h-4 w-4" />
            Orders
          </NavLink>
          <NavLink to="/seller/earnings" className={navLinkClass}>
            <IndianRupee className="h-4 w-4" />
            Earnings
          </NavLink>
          {isBusiness && (
            <NavLink to="/seller/team" className={navLinkClass}>
              <Users className="h-4 w-4" />
              Team &amp; Permissions
            </NavLink>
          )}
          <div className="pt-4 px-3 text-xs text-slate-500 flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            Seller Verification ≠ Product Inspection
          </div>
        </aside>

        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
