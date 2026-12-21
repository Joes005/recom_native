import { useEffect, useState } from "react";
import { Truck } from "lucide-react";
import api from "../services/api";

export function OpsLogisticsPage() {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/shipments/")
      .then((res) => setShipments(res.data.data || []))
      .catch(() => setShipments([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Truck className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold text-slate-900">Operations &amp; Shipments</h1>
      </div>

      {loading ? (
        <div className="h-40 bg-white rounded-xl border border-slate-200 animate-pulse" />
      ) : shipments.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-600">
          No active shipments found.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
          {shipments.map((s) => (
            <div key={s.id} className="p-5 flex items-center justify-between text-sm">
              <div>
                <div className="font-mono font-semibold text-slate-900">{s.awb_number}</div>
                <div className="text-xs text-slate-500">{s.partner_name || "Courier"}</div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                {s.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
