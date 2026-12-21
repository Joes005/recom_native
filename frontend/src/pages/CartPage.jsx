import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingCart, Trash2, ArrowRight } from "lucide-react";
import { useCart } from "../context/CartContext";
import { shoppingService } from "../services/shoppingService";

export function CartPage() {
  const { cart, removeItem } = useCart();
  const navigate = useNavigate();
  const [couponCode, setCouponCode] = useState("");
  const [couponResult, setCouponResult] = useState(null);
  const [couponError, setCouponError] = useState("");

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    setCouponError("");
    try {
      const res = await shoppingService.applyCoupon(couponCode);
      setCouponResult(res);
    } catch (err) {
      setCouponResult(null);
      setCouponError(err.response?.data?.error?.details?.coupon_code?.[0] || "Invalid coupon code.");
    }
  };

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <ShoppingCart className="h-12 w-12 text-slate-300 mx-auto" />
        <h1 className="text-xl font-bold text-slate-900">Your Cart is Empty</h1>
        <p className="text-sm text-slate-600">Explore verified pre-owned products across Tamil Nadu.</p>
        <Link
          to="/marketplace"
          className="inline-flex items-center px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-sm font-semibold"
        >
          Browse Marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        <h1 className="text-2xl font-bold text-slate-900">Shopping Cart ({cart.item_count})</h1>
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
          {cart.items.map((item) => (
            <div key={item.id} className="p-4 sm:p-5 flex items-center justify-between gap-4">
              <div>
                <Link to={`/products/${item.product}`} className="font-semibold text-slate-900 hover:text-primary">
                  {item.product_detail?.title}
                </Link>
                <div className="text-xs text-slate-500 mt-1">
                  Qty: {item.quantity} · Grade {item.product_detail?.condition_grade}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-bold text-slate-900 tabular-nums">
                  ₹{Number(item.line_total).toLocaleString("en-IN")}
                </span>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                  title="Remove item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 h-fit space-y-5">
        <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

        <form onSubmit={handleApplyCoupon} className="flex gap-2">
          <input
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
            placeholder="Coupon code (e.g. TN10)"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase"
          />
          <button
            type="submit"
            className="px-3.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold"
          >
            Apply
          </button>
        </form>
        {couponError && <p className="text-xs text-red-600">{couponError}</p>}

        <div className="space-y-2 text-sm border-t border-slate-100 pt-4">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span className="tabular-nums">₹{Number(cart.subtotal).toLocaleString("en-IN")}</span>
          </div>
          {couponResult && (
            <div className="flex justify-between text-emerald-700 font-medium">
              <span>Discount ({couponResult.code})</span>
              <span className="tabular-nums">-₹{Number(couponResult.discount_amount).toLocaleString("en-IN")}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-base text-slate-900 pt-2 border-t border-slate-100">
            <span>Total</span>
            <span className="tabular-nums">
              ₹{Number(couponResult ? couponResult.total : cart.subtotal).toLocaleString("en-IN")}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/checkout${couponResult ? `?coupon=${couponResult.code}` : ""}`)}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-primary hover:bg-primary-hover text-white font-semibold text-sm"
        >
          Proceed to Checkout
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
