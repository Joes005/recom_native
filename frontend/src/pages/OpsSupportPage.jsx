import { useEffect, useState } from "react";
import { MessageSquareWarning } from "lucide-react";
import api from "../services/api";

export function OpsSupportPage() {
  const [disputes, setDisputes] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    setLoading(true);
    Promise.all([api.get("/disputes/"), api.get("/support/tickets/")])
      .then(([dRes, tRes]) => {
        setDisputes(dRes.data.data || []);
        setTickets(tRes.data.data || []);
      })
      .catch(() => {
        setDisputes([]);
        setTickets([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleResolveDispute = async (id) => {
    await api.post(`/disputes/${id}/resolve/`, { resolution_notes: "Resolved by support team" });
    loadData();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <MessageSquareWarning className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold text-slate-900">Support Tickets &amp; Disputes</h1>
      </div>

      {loading ? (
        <div className="h-40 bg-white rounded-xl border border-slate-200 animate-pulse" />
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <h2 className="text-base font-bold text-slate-900">Order Disputes</h2>
            {disputes.length === 0 ? (
              <p className="text-sm text-slate-500">No active disputes.</p>
            ) : (
              disputes.map((d) => (
                <div key={d.id} className="p-3 rounded-xl border border-slate-100 flex items-center justify-between text-sm">
                  <div>
                    <div className="font-semibold">{d.reason}</div>
                    <div className="text-xs text-slate-500">{d.status}</div>
                  </div>
                  {d.status !== "RESOLVED" && (
                    <button
                      type="button"
                      onClick={() => handleResolveDispute(d.id)}
                      className="px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold"
                    >
                      Resolve
                    </button>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <h2 className="text-base font-bold text-slate-900">Support Tickets</h2>
            {tickets.length === 0 ? (
              <p className="text-sm text-slate-500">No support tickets.</p>
            ) : (
              tickets.map((t) => (
                <div key={t.id} className="p-3 rounded-xl border border-slate-100 flex items-center justify-between text-sm">
                  <div>
                    <div className="font-semibold">{t.subject}</div>
                    <div className="font-mono text-xs text-slate-500">{t.ticket_number}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-xs bg-slate-100">{t.status}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
