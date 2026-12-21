import { useEffect, useState } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  ShoppingCart,
  User,
  LogOut,
  Search,
  MapPin,
  Heart,
  Store,
  Sparkles,
  Bell,
  Shield,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { catalogService } from "../services/catalogService";
import api from "../services/api";

export function PublicLayout() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);

  const isStaff = user?.roles?.some((r) =>
    ["ADMIN", "SUPER_ADMIN", "MODERATOR", "INSPECTOR", "OPERATIONS", "FINANCE", "SUPPORT"].includes(r)
  );

  useEffect(() => {
    catalogService.getCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return;
    }
    api
      .get("/notifications/")
      .then((res) => {
        const list = res.data.data || [];
        setUnreadCount(list.filter((n) => !n.is_read).length);
      })
      .catch(() => setUnreadCount(0));
  }, [user]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set("search", searchQuery.trim());
    if (selectedCat) params.set("category", selectedCat);
    navigate(`/marketplace?${params.toString()}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100">
      {/* Amazon / Flipkart Style Primary Header */}
      <header className="sticky top-0 z-40 bg-slate-900 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-3 sm:gap-5">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white shadow">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <div className="font-bold text-lg tracking-tight text-white">ReCommerce</div>
              <div className="text-[10px] text-teal-300 font-medium hidden sm:block">
                Verified Pre-Owned
              </div>
            </div>
          </Link>

          {/* Delivery Location Pill */}
          <div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-300 shrink-0 px-2 py-1 rounded hover:bg-slate-800">
            <MapPin className="h-4 w-4 text-teal-400" />
            <div className="leading-tight">
              <div className="text-[10px] text-slate-400">Delivering to</div>
              <div className="font-semibold text-white">Tamil Nadu</div>
            </div>
          </div>

          {/* Global Search Bar */}
          <form onSubmit={handleSearch} className="flex-1 flex items-center max-w-2xl">
            <select
              aria-label="Category"
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
              className="hidden sm:block h-10 rounded-l-lg bg-slate-100 text-slate-800 text-xs font-medium px-2.5 border-r border-slate-300 focus:outline-none max-w-[140px]"
            >
              <option value="">All</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pre-owned phones, laptops, furniture..."
              className="w-full h-10 px-3.5 text-sm text-slate-900 bg-white rounded-l-lg sm:rounded-l-none focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search"
              className="h-10 px-4 rounded-r-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold flex items-center justify-center transition-colors"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          {/* Right Actions */}
          <nav className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <Link
              to={user?.roles?.some((r) => r.includes("SELLER")) ? "/seller" : "/seller/onboarding"}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-teal-300 border border-slate-700"
            >
              <Store className="h-3.5 w-3.5" />
              Sell Now
            </Link>

            {isStaff && (
              <Link
                to="/ops"
                className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-teal-900/60 hover:bg-teal-900 text-xs font-semibold text-teal-300 border border-teal-700"
              >
                <Shield className="h-3.5 w-3.5" />
                Ops
              </Link>
            )}

            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className="relative hidden sm:inline-flex p-2 text-slate-300 hover:text-white rounded-lg hover:bg-slate-800"
                  title="Notifications"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-amber-400" />
                  )}
                </Link>
                <Link
                  to="/wishlist"
                  className="hidden sm:inline-flex p-2 text-slate-300 hover:text-white rounded-lg hover:bg-slate-800"
                  title="Wishlist"
                >
                  <Heart className="h-5 w-5" />
                </Link>
                <Link
                  to="/cart"
                  className="relative inline-flex items-center gap-1 px-2.5 py-2 text-sm font-semibold text-white hover:bg-slate-800 rounded-lg"
                >
                  <ShoppingCart className="h-5 w-5" />
                  <span className="hidden sm:inline text-xs">Cart</span>
                  {cart?.item_count > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-500 text-slate-950">
                      {cart.item_count}
                    </span>
                  )}
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:text-white rounded-lg hover:bg-slate-800"
                >
                  <User className="h-4 w-4" />
                  <span className="hidden lg:inline max-w-[100px] truncate">
                    {user.profile?.full_name || "Account"}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="p-2 text-slate-400 hover:text-red-400 rounded-lg hover:bg-slate-800"
                  title="Logout"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-200 hover:text-white"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-slate-950 bg-amber-500 hover:bg-amber-400 rounded-lg transition-colors"
                >
                  Join Free
                </Link>
              </>
            )}
          </nav>
        </div>

        {/* Secondary Category Bar (Flipkart / Amazon Sub-nav) */}
        <div className="bg-slate-800 border-t border-slate-700/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-10 flex items-center gap-5 overflow-x-auto text-xs font-medium text-slate-200 whitespace-nowrap">
            <Link to="/marketplace" className="hover:text-teal-300 font-semibold text-white">
              All Products
            </Link>
            <Link
              to="/marketplace?is_inspected=true"
              className="inline-flex items-center gap-1 text-teal-300 hover:text-teal-200 font-semibold"
            >
              <Sparkles className="h-3.5 w-3.5" />
              ReCommerce Inspected
            </Link>
            {categories.slice(0, 8).map((cat) => (
              <Link
                key={cat.id}
                to={`/marketplace?category=${cat.slug}`}
                className="hover:text-white text-slate-300 transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-slate-900 text-slate-400 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid sm:grid-cols-3 gap-6 text-xs">
          <div>
            <div className="text-white font-bold text-sm mb-2">ReCommerce India</div>
            <p className="leading-relaxed">
              Hybrid C2C + B2C pre-owned &amp; refurbished marketplace launching across Tamil Nadu.
            </p>
          </div>
          <div>
            <div className="text-white font-semibold mb-2">Trust &amp; Safety</div>
            <ul className="space-y-1">
              <li>Dual-Layer Seller &amp; Product Verification</li>
              <li>Condition Grades A, B, C, D &amp; Parts</li>
              <li>Escrow-Backed Razorpay Payments</li>
            </ul>
          </div>
          <div>
            <div className="text-white font-semibold mb-2">Quick Links</div>
            <div className="flex flex-col space-y-1">
              <Link to="/marketplace" className="hover:text-white">Browse Marketplace</Link>
              <Link to="/seller/onboarding" className="hover:text-white">Sell on ReCommerce</Link>
              <Link to="/support" className="hover:text-white">Customer Support</Link>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-800 py-4 text-center text-[11px] text-slate-500">
          © {new Date().getFullYear()} ReCommerce Marketplace · Tamil Nadu, India
        </div>
      </footer>
    </div>
  );
}
