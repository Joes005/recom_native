import { useEffect, useState } from "react";
import { PackageCheck, Star, FileText, AlertTriangle, XCircle } from "lucide-react";
import api from "../services/api";
import { shoppingService } from "../services/shoppingService";
import { OrderStatusTimeline } from "../components/OrderStatusTimeline";

export function BuyerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewingItem, setReviewingItem] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [disputeOrder, setDisputeOrder] = useState(null);
  const [disputeReason, setDisputeReason] = useState("");
  const [disputeDesc, setDisputeDesc] = useState("");
  const [invoiceData, setInvoiceData] = useState(null);
  const [statusMsg, setStatusMsg] = useState("");

  const loadOrders = () => {
    setLoading(true);
    shoppingService
      .getMyOrders()
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const submitReview = async (e) => {
    e.preventDefault();
    if (!reviewingItem) return;
    try {
      await api.post(`/reviews/products/${reviewingItem.product}/`, {
        order_item: reviewingItem.id,
        rating: Number(rating),
        comment,
      });
      setStatusMsg("Thank you! Your verified review has been published.");
      setReviewingItem(null);
      setComment("");
    } catch (err) {
      setStatusMsg(err.response?.data?.error?.message || "Could not submit review.");
    }
  };

  const handleCancelOrder = async (orderId) => {
    await api.post(`/orders/${orderId}/cancel/`, { reason: "Cancelled by buyer" });
    setStatusMsg("Order cancelled and stock released.");
    loadOrders();
  };

  const submitDispute = async (e) => {
    e.preventDefault();
    if (!disputeOrder) return;
    await api.post("/disputes/", {
      order: disputeOrder.id,
      reason: disputeReason,
      description: disputeDesc,
    });
    setStatusMsg("Return / Dispute ticket opened. Support will review shortly.");
    setDisputeOrder(null);
    setDisputeReason("");
    setDisputeDesc("");
  };

  const viewInvoice = async (orderId) => {
    const res = await api.get(`/orders/${orderId}/invoice/`);
    setInvoiceData(res.data.data);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">My Orders &amp; Tracking</h1>

      {statusMsg && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
          {statusMsg}
        </div>
      )}

      {loading ? (
        <div className="h-40 bg-white rounded-xl border border-slate-200 animate-pulse" />
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <PackageCheck className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="text-sm text-slate-600">You have not placed any orders yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const canReview = order.status === "DELIVERED" || order.status === "COMPLETED";
            const canCancel = ["PENDING_PAYMENT", "PAID", "CONFIRMED"].includes(order.status);
            return (
              <div key={order.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="font-mono text-sm font-bold text-slate-900">{order.order_number}</div>
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-primary border border-indigo-200">
                      {order.status}
                    </span>
                    <span className="font-bold text-slate-900 tabular-nums">
                      ₹{Number(order.total_amount).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                <OrderStatusTimeline status={order.status} />

                <div className="space-y-2 text-sm text-slate-700 pt-2">
                  {order.items?.map((item) => (
                    <div key={item.id} className="flex flex-wrap items-center justify-between gap-2">
                      <span>
                        {item.product_title_snapshot} × {item.quantity}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="tabular-nums font-medium">
                          ₹{Number(item.total_price).toLocaleString("en-IN")}
                        </span>
                        {canReview && (
                          <button
                            type="button"
                            onClick={() => setReviewingItem(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-primary text-primary hover:bg-indigo-50 text-xs font-semibold"
                          >
                            <Star className="h-3.5 w-3.5" /> Write Review
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => viewInvoice(order.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700"
                  >
                    <FileText className="h-3.5 w-3.5" /> View Invoice
                  </button>
                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => handleCancelOrder(order.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-xs font-semibold text-red-700"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Cancel Order
                    </button>
                  )}
                  {order.status !== "CANCELLED" && (
                    <button
                      type="button"
                      onClick={() => setDisputeOrder(order)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-300 hover:bg-amber-50 text-xs font-semibold text-amber-800"
                    >
                      <AlertTriangle className="h-3.5 w-3.5" /> Return / Report Issue
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {reviewingItem && (
        <form onSubmit={submitReview} className="bg-white rounded-2xl border border-primary/40 p-6 space-y-4 shadow-md">
          <h2 className="text-base font-bold text-slate-900">Review: {reviewingItem.product_title_snapshot}</h2>
          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold text-slate-700">Rating:</label>
            <select value={rating} onChange={(e) => setRating(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>{r} ★</option>
              ))}
            </select>
          </div>
          <textarea
            required
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share condition accuracy, packaging, and seller experience..."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
          />
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 rounded-lg bg-primary text-white text-xs font-semibold">Submit Review</button>
            <button type="button" onClick={() => setReviewingItem(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold">Cancel</button>
          </div>
        </form>
      )}

      {disputeOrder && (
        <form onSubmit={submitDispute} className="bg-white rounded-2xl border border-amber-300 p-6 space-y-4 shadow-md">
          <h2 className="text-base font-bold text-slate-900">Return / Dispute for {disputeOrder.order_number}</h2>
          <input
            required
            value={disputeReason}
            onChange={(e) => setDisputeReason(e.target.value)}
            placeholder="Reason (e.g., Item damaged, wrong grade, missing accessory)"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
          />
          <textarea
            required
            rows={3}
            value={disputeDesc}
            onChange={(e) => setDisputeDesc(e.target.value)}
            placeholder="Provide details for our support team..."
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
          />
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold">Submit Request</button>
            <button type="button" onClick={() => setDisputeOrder(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold">Cancel</button>
          </div>
        </form>
      )}

      {invoiceData && (
        <div className="bg-white rounded-2xl border border-slate-300 p-6 space-y-3 shadow-md">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Tax Invoice Summary</h2>
              <div className="font-mono text-xs text-slate-500">{invoiceData.invoice_number}</div>
            </div>
            <button
              type="button"
              onClick={() => setInvoiceData(null)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-900"
            >
              Close
            </button>
          </div>
          <div className="text-sm space-y-1">
            {invoiceData.items?.map((i) => (
              <div key={i.id} className="flex justify-between">
                <span>{i.product_title_snapshot} × {i.quantity}</span>
                <span className="tabular-nums">₹{Number(i.total_price).toLocaleString("en-IN")}</span>
              </div>
            ))}
          </div>
          <div className="pt-2 border-t border-slate-100 flex justify-between font-bold text-sm">
            <span>Total Paid</span>
            <span className="tabular-nums">₹{Number(invoiceData.total_amount).toLocaleString("en-IN")}</span>
          </div>
        </div>
      )}
    </div>
  );
}
