import { Link, NavLink, Outlet } from "react-router-dom";
import {
  Shield,
  LayoutDashboard,
  ClipboardCheck,
  ShieldAlert,
  Landmark,
  Truck,
  MessageSquareWarning,
  ArrowLeft,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function OpsAdminLayout() {
  const { user } = useAuth();
  const roles = user?.roles || [];

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive ? "bg-teal-50 text-primary" : "text-slate-700 hover:bg-slate-100"
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="h-16 bg-slate-900 text-white px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/ops" className="flex items-center gap-2 font-bold">
            <Shield className="h-5 w-5 text-teal-400" />
            <span>ReCommerce Ops &amp; Governance</span>
          </Link>
          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-teal-300 border border-slate-700">
            {roles.join(", ") || "STAFF"}
          </span>
        </div>
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-white">
          <ArrowLeft className="h-4 w-4" />
          Marketplace
        </Link>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col md:flex-row gap-6">
        <aside className="w-full md:w-60 shrink-0 space-y-1">
          <NavLink to="/ops" end className={navLinkClass}>
            <LayoutDashboard className="h-4 w-4" />
            Admin &amp; Finance KPIs
          </NavLink>
          <NavLink to="/ops/moderation" className={navLinkClass}>
            <ShieldAlert className="h-4 w-4" />
            Moderation Queue
          </NavLink>
          <NavLink to="/ops/inspections" className={navLinkClass}>
            <ClipboardCheck className="h-4 w-4" />
            Inspector Portal
          </NavLink>
          <NavLink to="/ops/logistics" className={navLinkClass}>
            <Truck className="h-4 w-4" />
            Logistics &amp; Shipments
          </NavLink>
          <NavLink to="/ops/finance" className={navLinkClass}>
            <Landmark className="h-4 w-4" />
            Finance &amp; Settlements
          </NavLink>
          <NavLink to="/ops/support" className={navLinkClass}>
            <MessageSquareWarning className="h-4 w-4" />
            Support &amp; Disputes
          </NavLink>
        </aside>

        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
