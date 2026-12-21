import { useEffect, useState } from "react";
import { IndianRupee } from "lucide-react";
import { paymentService } from "../services/paymentService";

export function SellerEarningsPage() {
  const [commissions, setCommissions] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([paymentService.getCommissions(), paymentService.getSettlements()])
      .then(([comms, stls]) => {
        setCommissions(comms);
        setSettlements(stls);
      })
      .finally(() => setLoading(false));
  }, []);

  const totalNet = commissions
    .filter((c) => !c.is_reversed)
    .reduce((acc, c) => acc + Number(c.net_seller_amount), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Earnings &amp; Settlements</h1>
        <p className="text-sm text-slate-600">Gross sales, platform commission deductions, and payout history.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center justify-between">
        <div>
          <div className="text-xs font-medium text-slate-500">Net Eligible Earnings</div>
          <div className="text-3xl font-bold text-slate-900 tabular-nums mt-1">
            ₹{totalNet.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </div>
        </div>
        <div className="h-12 w-12 rounded-xl bg-teal-50 text-primary flex items-center justify-center">
          <IndianRupee className="h-6 w-6" />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Commission Ledger</h2>
        {loading ? (
          <div className="h-24 bg-slate-100 rounded-lg animate-pulse" />
        ) : commissions.length === 0 ? (
          <p className="text-sm text-slate-500">No completed sales commissions yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-2">Order</th>
                  <th className="py-2">Gross</th>
                  <th className="py-2">Commission + GST</th>
                  <th className="py-2">Net Payout</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {commissions.map((c) => (
                  <tr key={c.id}>
                    <td className="py-2.5 font-mono text-xs">{c.order_number}</td>
                    <td className="py-2.5 tabular-nums">₹{Number(c.gross_amount).toLocaleString("en-IN")}</td>
                    <td className="py-2.5 tabular-nums text-red-600">
                      -₹{(Number(c.commission_amount) + Number(c.tax_on_commission)).toLocaleString("en-IN")}
                    </td>
                    <td className="py-2.5 tabular-nums font-semibold text-emerald-700">
                      ₹{Number(c.net_seller_amount).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {settlements.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
          <h2 className="text-base font-bold text-slate-900">Settlement Batches</h2>
          {settlements.map((s) => (
            <div key={s.id} className="flex justify-between items-center text-sm border-b border-slate-100 pb-2">
              <span className="font-mono text-xs">{s.settlement_reference}</span>
              <span className="font-semibold tabular-nums">₹{Number(s.net_payout).toLocaleString("en-IN")}</span>
              <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100">{s.status}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
