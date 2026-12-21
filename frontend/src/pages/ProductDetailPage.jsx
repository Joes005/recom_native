import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  CheckCircle2,
  MapPin,
  ShieldCheck,
  AlertCircle,
  ShoppingCart,
  Heart,
  Lock,
  RotateCcw,
  Zap,
  Star,
  Truck,
  MessageCircle,
} from "lucide-react";
import api from "../services/api";
import { catalogService } from "../services/catalogService";
import { shoppingService } from "../services/shoppingService";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { ConditionGradeBadge } from "../components/ConditionGradeBadge";
import { addRecentlyViewed } from "../utils/recentlyViewed";

export function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [actionMsg, setActionMsg] = useState("");
  const [offerOpen, setOfferOpen] = useState(false);
  const [offerPrice, setOfferPrice] = useState("");
  const [pincode, setPincode] = useState("600001");
  const [deliveryMsg, setDeliveryMsg] = useState("");
  const [chatMessage, setChatMessage] = useState("");
  const [conversation, setConversation] = useState(null);

  useEffect(() => {
    setLoading(true);
    catalogService
      .getProduct(id)
      .then((data) => {
        setProduct(data);
        addRecentlyViewed(data);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));

    api
      .get(`/reviews/products/${id}/`)
      .then((res) => setReviews(res.data.data || []))
      .catch(() => setReviews([]));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="h-96 bg-white rounded-2xl border border-slate-200 animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-2">
        <AlertCircle className="h-10 w-10 text-slate-400 mx-auto" />
        <h1 className="text-xl font-bold text-slate-900">Product not found</h1>
        <p className="text-sm text-slate-600">This listing may have been sold or removed.</p>
      </div>
    );
  }

  const images = product.images || [];
  const currentImg = images[activeImage]?.image_key || product.primary_image;
  const selling = Number(product.selling_price || 0);
  const original = product.original_price ? Number(product.original_price) : null;
  const savings = original && original > selling ? original - selling : null;
  const emiMonthly = Math.ceil(selling / 6);

  const handleAddToCart = async (goCheckout = false) => {
    if (!user) return navigate("/login");
    await addToCart(product.id, 1);
    if (goCheckout) navigate("/cart");
    else setActionMsg("Added to your cart!");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Breadcrumb */}
      <nav className="text-xs text-slate-500 flex items-center gap-2">
        <Link to="/marketplace" className="hover:text-primary">Marketplace</Link>
        <span>/</span>
        <span className="text-slate-700 font-medium">{product.category_name}</span>
        <span>/</span>
        <span className="text-slate-900 truncate max-w-xs">{product.title}</span>
      </nav>

      {/* Amazon-style 3-Column PDP */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Column 1: Sticky Gallery */}
        <div className="lg:col-span-5 space-y-3">
          <div className="aspect-[4/3] bg-white rounded-2xl border border-slate-200 overflow-hidden flex items-center justify-center shadow-sm">
            {currentImg ? (
              <img src={currentImg} alt={product.title} className="w-full h-full object-cover" />
            ) : (
              <span className="text-sm text-slate-400">No product image uploaded</span>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`h-16 w-20 rounded-lg border overflow-hidden shrink-0 ${
                    idx === activeImage ? "border-primary ring-2 ring-primary/20" : "border-slate-200"
                  }`}
                >
                  <img src={img.image_key} alt={img.alt_text} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Column 2: Product Details & Specifications */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
            <div className="flex items-center gap-2 flex-wrap">
              <ConditionGradeBadge grade={product.condition_grade} />
              {product.is_inspected ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-700 text-white">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  ReCommerce Inspected
                </span>
              ) : (
                <span className="text-xs text-slate-500">Seller-graded (Not physically inspected)</span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug">{product.title}</h1>

            <div className="border-t border-b border-slate-100 py-3 space-y-1">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-slate-900 tabular-nums">
                  ₹{selling.toLocaleString("en-IN")}
                </span>
                {original && original > selling && (
                  <span className="text-sm text-slate-400 line-through tabular-nums">
                    ₹{original.toLocaleString("en-IN")}
                  </span>
                )}
              </div>
              {savings && (
                <div className="text-xs font-semibold text-emerald-700">
                  You save ₹{savings.toLocaleString("en-IN")} vs. original price
                </div>
              )}
              <div className="text-xs text-slate-600">
                EMI starts at <strong className="text-slate-900 tabular-nums">₹{emiMonthly.toLocaleString("en-IN")}/mo</strong> (6 months)
              </div>
            </div>

            {/* Interactive Condition Grade Explainer */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                What Grade {product.condition_grade} Means
              </div>
              <p className="text-xs text-slate-600">
                {product.condition_grade === "A" && "Pristine appearance with minimal to no visible wear. 100% functional."}
                {product.condition_grade === "B" && "Light cosmetic micro-scratches invisible at arm's length. 100% functional."}
                {product.condition_grade === "C" && "Visible signs of regular use. Tested and fully functional."}
                {product.condition_grade === "D" && "Noticeable cosmetic or functional defects disclosed in description."}
                {product.condition_grade === "PARTS" && "Sold strictly for spare parts or repair."}
              </p>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-sky-600 shrink-0" />
                <span>
                  Sold by <strong className="text-slate-900">{product.seller_name}</strong> ·{" "}
                  {product.seller_verified ? (
                    <span className="text-sky-700 font-semibold">Verified Seller</span>
                  ) : (
                    <span>Unverified Seller</span>
                  )}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                <span>
                  Ships from {product.location_city}, {product.location_state} ({product.postal_code})
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line pt-2">
              {product.description}
            </p>
          </div>

          {product.attributes?.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 shadow-sm">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Technical Specifications
              </h2>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                {product.attributes.map((attr) => (
                  <div key={attr.attribute} className="border-b border-slate-100 pb-2">
                    <dt className="text-xs text-slate-500">{attr.attribute_name}</dt>
                    <dd className="font-semibold text-slate-900">
                      {attr.value_text || attr.value_number || String(attr.value_boolean)} {attr.unit}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>

        {/* Column 3: Amazon-Style Buy Box */}
        <div className="lg:col-span-3">
          <div className="sticky top-28 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="text-2xl font-bold text-slate-900 tabular-nums">
              ₹{selling.toLocaleString("en-IN")}
            </div>

            <div className="text-xs font-semibold text-emerald-700">
              {product.available_qty === 1
                ? "Only 1 unit left — order soon"
                : product.available_qty > 1
                ? `In Stock (${product.available_qty} available)`
                : "Currently Out of Stock"}
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                disabled={product.available_qty < 1}
                onClick={() => handleAddToCart(false)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-amber-400 hover:bg-amber-500 disabled:opacity-50 text-slate-950 font-bold text-sm transition-colors"
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </button>
              <button
                type="button"
                disabled={product.available_qty < 1}
                onClick={() => handleAddToCart(true)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-bold text-sm transition-colors"
              >
                <Zap className="h-4 w-4" />
                Buy Now
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!user) return navigate("/login");
                  await shoppingService.addToWishlist(product.id);
                  setActionMsg("Saved to wishlist!");
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs"
              >
                <Heart className="h-4 w-4" />
                Add to Wishlist
              </button>
              {product.is_negotiable && (
                <button
                  type="button"
                  onClick={() => setOfferOpen((v) => !v)}
                  className="w-full py-2 px-4 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold text-xs"
                >
                  Make an Offer (Negotiable)
                </button>
              )}
            </div>

            {offerOpen && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setOfferOpen(false);
                  setActionMsg(`Offer of ₹${Number(offerPrice).toLocaleString("en-IN")} noted for seller review.`);
                }}
                className="flex gap-2 pt-1"
              >
                <input
                  type="number"
                  required
                  min="1"
                  max={selling}
                  value={offerPrice}
                  onChange={(e) => setOfferPrice(e.target.value)}
                  placeholder="Your ₹ offer"
                  className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs tabular-nums"
                />
                <button type="submit" className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold">
                  Send
                </button>
              </form>
            )}

            {actionMsg && (
              <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700 text-center">
                {actionMsg}
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="text-[11px] font-semibold text-slate-700 flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-primary" />
                Check Delivery (Tamil Nadu PIN)
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (/^6\d{5}$/.test(pincode.trim())) {
                    setDeliveryMsg(`Estimated delivery to ${pincode}: 2–3 business days.`);
                  } else {
                    setDeliveryMsg("Standard pan-India delivery: 4–6 business days.");
                  }
                }}
                className="flex gap-1.5"
              >
                <input
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  maxLength={6}
                  placeholder="600001"
                  className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-mono"
                />
                <button type="submit" className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold">
                  Check
                </button>
              </form>
              {deliveryMsg && <p className="text-[11px] text-emerald-700 font-medium">{deliveryMsg}</p>}
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2 text-[11px] text-slate-500">
              <div className="flex items-center gap-2">
                <Lock className="h-3.5 w-3.5 text-slate-400" />
                <span>Secure Razorpay Escrow Payment</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="h-3.5 w-3.5 text-slate-400" />
                <span>{product.return_policy || "7-Day Eligible Return Policy"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ask Seller / Live Chat */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
        <div className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-bold text-slate-900">Ask the Seller</h2>
        </div>

        {conversation?.messages?.length > 0 && (
          <div className="space-y-2 bg-slate-50 rounded-xl p-4 border border-slate-100 max-h-60 overflow-y-auto">
            {conversation.messages.map((m) => (
              <div key={m.id} className="text-xs">
                <span className="font-semibold text-slate-900">{m.sender_email}: </span>
                <span className="text-slate-700">{m.body}</span>
              </div>
            ))}
          </div>
        )}

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!user) return navigate("/login");
            if (!chatMessage.trim()) return;
            const res = await api.post("/conversations/start/", {
              product_id: product.id,
              body: chatMessage.trim(),
            });
            setConversation(res.data.data);
            setChatMessage("");
          }}
          className="flex gap-2"
        >
          <input
            value={chatMessage}
            onChange={(e) => setChatMessage(e.target.value)}
            placeholder="Ask about battery health, bill, accessories, or pickup..."
            className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold"
          >
            Send Message
          </button>
        </form>
      </section>

      {/* Verified Buyer Reviews */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Star className="h-5 w-5 text-amber-500 fill-amber-400" />
          <h2 className="text-lg font-bold text-slate-900">Verified Buyer Reviews ({reviews.length})</h2>
        </div>
        {reviews.length === 0 ? (
          <p className="text-sm text-slate-500">No buyer reviews yet for this listing.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {reviews.map((rev) => (
              <div key={rev.id} className="py-3 space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                  <span className="px-2 py-0.5 rounded bg-emerald-600 text-white">{rev.rating} ★</span>
                  <span>{rev.reviewer_email}</span>
                </div>
                <p className="text-sm text-slate-700">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Mobile Sticky Bottom Buy Bar (Meesho / Flipkart Mobile Pattern) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 px-4 py-3 flex items-center gap-3 shadow-lg">
        <div className="shrink-0">
          <div className="text-xs text-slate-500">Price</div>
          <div className="text-base font-bold text-slate-900 tabular-nums">₹{selling.toLocaleString("en-IN")}</div>
        </div>
        <button
          type="button"
          disabled={product.available_qty < 1}
          onClick={() => handleAddToCart(false)}
          className="flex-1 py-2.5 rounded-lg bg-amber-400 text-slate-950 font-bold text-xs"
        >
          Add to Cart
        </button>
        <button
          type="button"
          disabled={product.available_qty < 1}
          onClick={() => handleAddToCart(true)}
          className="flex-1 py-2.5 rounded-lg bg-primary text-white font-bold text-xs"
        >
          Buy Now
        </button>
      </div>
    </div>
  );
}
