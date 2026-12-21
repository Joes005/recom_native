import { useEffect, useState } from "react";
import { Truck } from "lucide-react";
import { paymentService } from "../services/paymentService";

const NEXT_STATUS = {
  PAID: "CONFIRMED",
  CONFIRMED: "PACKED",
  PACKED: "SHIPPED",
};

export function SellerOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = () => {
    setLoading(true);
    paymentService
      .getSellerOrders()
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleAdvance = async (orderId, nextStatus) => {
    await paymentService.updateOrderStatus(orderId, nextStatus, "Updated by seller");
    loadOrders();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Seller Orders</h1>
        <p className="text-sm text-slate-600">Confirm, pack, and dispatch customer orders.</p>
      </div>

      {loading ? (
        <div className="h-40 bg-white rounded-xl border border-slate-200 animate-pulse" />
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <Truck className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="text-sm text-slate-600">No orders received yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const nextStatus = NEXT_STATUS[order.status];
            return (
              <div key={order.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="font-mono text-sm font-bold text-slate-900">{order.order_number}</div>
                  <div className="text-xs text-slate-500">
                    Status: <span className="font-semibold text-slate-800">{order.status}</span> · Total:{" "}
                    <span className="tabular-nums font-semibold">₹{Number(order.total_amount).toLocaleString("en-IN")}</span>
                  </div>
                </div>
                {nextStatus && (
                  <button
                    type="button"
                    onClick={() => handleAdvance(order.id, nextStatus)}
                    className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold"
                  >
                    Mark as {nextStatus}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
