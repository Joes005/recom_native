import { useEffect, useState } from "react";
import { Landmark } from "lucide-react";
import api from "../services/api";

export function OpsFinancePage() {
  const [refunds, setRefunds] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadFinance = () => {
    setLoading(true);
    Promise.all([api.get("/refunds/"), api.get("/settlements/")])
      .then(([rfndRes, stlRes]) => {
        setRefunds(rfndRes.data.data || []);
        setSettlements(stlRes.data.data || []);
      })
      .catch(() => {
        setRefunds([]);
        setSettlements([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadFinance();
  }, []);

  const handleProcessRefund = async (id) => {
    await api.post(`/refunds/${id}/process/`);
    loadFinance();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Landmark className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold text-slate-900">Finance, Refunds &amp; Settlements</h1>
      </div>

      {loading ? (
        <div className="h-40 bg-white rounded-xl border border-slate-200 animate-pulse" />
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Refund Requests</h2>
            {refunds.length === 0 ? (
              <p className="text-sm text-slate-500">No refund requests.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {refunds.map((r) => (
                  <div key={r.id} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <div className="font-semibold tabular-nums">₹{Number(r.amount).toLocaleString("en-IN")}</div>
                      <div className="text-xs text-slate-500">{r.reason} · {r.status}</div>
                    </div>
                    {r.status === "REQUESTED" && (
                      <button
                        type="button"
                        onClick={() => handleProcessRefund(r.id)}
                        className="px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold"
                      >
                        Process
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">Seller Settlements</h2>
            {settlements.length === 0 ? (
              <p className="text-sm text-slate-500">No settlements generated yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {settlements.map((s) => (
                  <div key={s.id} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <div className="font-mono text-xs font-semibold">{s.settlement_reference}</div>
                      <div className="text-xs text-slate-500">Gross: ₹{Number(s.gross_sales).toLocaleString("en-IN")}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold tabular-nums">₹{Number(s.net_payout).toLocaleString("en-IN")}</div>
                      <span className="text-xs text-slate-500">{s.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
