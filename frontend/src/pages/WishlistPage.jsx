import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Trash2, ShoppingCart } from "lucide-react";
import { shoppingService } from "../services/shoppingService";
import { useCart } from "../context/CartContext";
import { ConditionGradeBadge } from "../components/ConditionGradeBadge";

export function WishlistPage() {
  const [wishlist, setWishlist] = useState({ items: [] });
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  const loadWishlist = () => {
    setLoading(true);
    shoppingService
      .getWishlist()
      .then(setWishlist)
      .catch(() => setWishlist({ items: [] }))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadWishlist();
  }, []);

  const handleRemove = async (itemId) => {
    const updated = await shoppingService.removeFromWishlist(itemId);
    setWishlist(updated);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">My Wishlist</h1>

      {loading ? (
        <div className="h-40 bg-white rounded-xl border border-slate-200 animate-pulse" />
      ) : !wishlist.items?.length ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <Heart className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="text-sm text-slate-600">No saved items in your wishlist yet.</p>
          <Link
            to="/marketplace"
            className="inline-flex px-4 py-2 rounded-lg bg-primary text-white text-xs font-semibold"
          >
            Browse Marketplace
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {wishlist.items.map((item) => {
            const p = item.product_detail;
            return (
              <div key={item.id} className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <ConditionGradeBadge grade={p?.condition_grade} />
                  <Link to={`/products/${item.product}`} className="block font-semibold text-sm text-slate-900 hover:text-primary">
                    {p?.title}
                  </Link>
                  <div className="text-base font-bold text-slate-900 tabular-nums">
                    ₹{Number(p?.selling_price || 0).toLocaleString("en-IN")}
                  </div>
                </div>
                <div className="flex gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => addToCart(item.product, 1)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(item.id)}
                    className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600"
                    title="Remove"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
