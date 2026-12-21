import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, MapPin } from "lucide-react";
import { shoppingService } from "../services/shoppingService";
import { useCart } from "../context/CartContext";

export function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const couponCode = searchParams.get("coupon") || "";
  const navigate = useNavigate();
  const { cart, refreshCart } = useCart();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [newAddr, setNewAddr] = useState({
    recipient_name: "",
    phone: "",
    line1: "",
    city: "Chennai",
    state: "Tamil Nadu",
    postal_code: "",
  });

  useEffect(() => {
    shoppingService.getAddresses().then((list) => {
      const items = Array.isArray(list) ? list : [];
      setAddresses(items);
      if (items.length > 0) setSelectedAddress(items[0].id);
    });
  }, []);

  const handleAddAddress = async (e) => {
    e.preventDefault();
    const created = await shoppingService.createAddress(newAddr);
    setAddresses((prev) => [created, ...prev]);
    setSelectedAddress(created.id);
    setNewAddr({ recipient_name: "", phone: "", line1: "", city: "Chennai", state: "Tamil Nadu", postal_code: "" });
  };

  const handleConfirmOrder = async () => {
    if (!selectedAddress) {
      setError("Please select or add a delivery address.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await shoppingService.confirmCheckout(selectedAddress, couponCode);
      await refreshCart();
      navigate("/orders", { replace: true });
    } catch (err) {
      setError(err.response?.data?.error?.message || "Checkout failed. Item may no longer be available.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
        <span className="inline-flex items-center gap-1 text-primary">
          <CheckCircle2 className="h-4 w-4" /> 1. Delivery Address
        </span>
        <span>→</span>
        <span>2. Order Review &amp; Stock Reservation</span>
        <span>→</span>
        <span>3. Payment</span>
      </div>

      {error && (
        <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              Select Delivery Address
            </h2>
            {addresses.map((addr) => (
              <label
                key={addr.id}
                className={`block p-4 rounded-xl border cursor-pointer ${
                  selectedAddress === addr.id ? "border-primary bg-teal-50/40" : "border-slate-200"
                }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="address"
                    checked={selectedAddress === addr.id}
                    onChange={() => setSelectedAddress(addr.id)}
                  />
                  <span className="font-semibold text-sm text-slate-900">{addr.recipient_name}</span>
                  <span className="text-xs text-slate-500">{addr.phone}</span>
                </div>
                <p className="text-xs text-slate-600 mt-1 ml-6">
                  {addr.line1}, {addr.city}, {addr.state} - {addr.postal_code}
                </p>
              </label>
            ))}

            <form onSubmit={handleAddAddress} className="pt-4 border-t border-slate-100 space-y-3">
              <div className="text-xs font-semibold text-slate-700">Add New Tamil Nadu Address</div>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Recipient Name"
                  value={newAddr.recipient_name}
                  onChange={(e) => setNewAddr({ ...newAddr, recipient_name: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Phone (+91...)"
                  value={newAddr.phone}
                  onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <input
                required
                placeholder="Street Address"
                value={newAddr.line1}
                onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="City"
                  value={newAddr.city}
                  onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="PIN Code"
                  value={newAddr.postal_code}
                  onChange={(e) => setNewAddr({ ...newAddr, postal_code: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold"
              >
                Save Address
              </button>
            </form>
          </div>

          {/* Step 2: Payment Method (Amazon / Flipkart / Meesho UPI Priority) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <h2 className="text-lg font-bold text-slate-900">2. Select Payment Method (Razorpay)</h2>
            {[
              { id: "UPI", label: "UPI (GPay, PhonePe, Paytm)", badge: "Instant & Recommended" },
              { id: "CARD", label: "Credit / Debit Card", badge: "Visa, Mastercard, RuPay" },
              { id: "NETBANKING", label: "NetBanking", badge: "All Major Indian Banks" },
            ].map((pm) => (
              <label
                key={pm.id}
                className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer ${
                  paymentMethod === pm.id ? "border-primary bg-indigo-50/40" : "border-slate-200"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === pm.id}
                    onChange={() => setPaymentMethod(pm.id)}
                  />
                  <span className="text-sm font-semibold text-slate-900">{pm.label}</span>
                </div>
                <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                  {pm.badge}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 h-fit space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Checkout Summary</h2>
          <div className="text-sm text-slate-600 flex justify-between">
            <span>Items ({cart.item_count})</span>
            <span className="font-semibold text-slate-900 tabular-nums">
              ₹{Number(cart.subtotal).toLocaleString("en-IN")}
            </span>
          </div>
          {couponCode && (
            <div className="text-xs text-emerald-700 font-medium">Coupon applied: {couponCode}</div>
          )}
          <button
            type="button"
            disabled={submitting || !cart.items?.length}
            onClick={handleConfirmOrder}
            className="w-full py-2.5 px-4 rounded-lg bg-primary hover:bg-primary-hover disabled:opacity-60 text-white font-semibold text-sm"
          >
            {submitting ? "Reserving Stock..." : "Reserve & Place Order"}
          </button>
        </div>
      </div>
    </div>
  );
}
