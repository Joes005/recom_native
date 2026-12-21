import { Link, Outlet } from "react-router-dom";
import { ShieldCheck, ShoppingBag, ShoppingCart, User, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export function PublicLayout() {
  const { user, logout } = useAuth();
  const { cart } = useCart();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 text-slate-900 font-bold text-xl tracking-tight">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <span>ReCommerce</span>
            <span className="hidden sm:inline-block text-xs font-medium px-2 py-0.5 rounded-full bg-teal-50 text-primary border border-teal-200">
              Tamil Nadu
            </span>
          </Link>

          <nav className="flex items-center gap-3">
            <Link
              to="/marketplace"
              className="px-3 py-2 text-sm font-medium text-slate-700 hover:text-primary rounded-lg hover:bg-slate-100"
            >
              Marketplace
            </Link>
            {user ? (
              <>
                <Link
                  to="/cart"
                  className="relative inline-flex items-center gap-1 px-2.5 py-2 text-sm font-medium text-slate-700 hover:text-primary rounded-lg hover:bg-slate-100"
                >
                  <ShoppingCart className="h-4 w-4" />
                  {cart?.item_count > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-primary text-white">
                      {cart.item_count}
                    </span>
                  )}
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 hover:text-primary rounded-lg hover:bg-slate-100"
                >
                  <User className="h-4 w-4" />
                  <span className="hidden sm:inline">{user.profile?.full_name || user.email}</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-600 hover:text-red-600 rounded-lg hover:bg-slate-100"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-primary"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-primary hover:bg-primary-hover rounded-lg shadow-sm transition-colors"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Get Started
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} ReCommerce Marketplace · Hybrid C2C &amp; B2C · Tamil Nadu, India
      </footer>
    </div>
  );
}
