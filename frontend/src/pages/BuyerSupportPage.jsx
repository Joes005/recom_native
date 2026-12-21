import { useEffect, useState } from "react";
import { LifeBuoy } from "lucide-react";
import { shoppingService } from "../services/shoppingService";

export function BuyerSupportPage() {
  const [tickets, setTickets] = useState([]);
  const [subject, setSubject] = useState("");
  const [priority, setPriority] = useState("MEDIUM");
  const [submitting, setSubmitting] = useState(false);

  const loadTickets = () => {
    shoppingService.getSupportTickets().then(setTickets).catch(() => setTickets([]));
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await shoppingService.createSupportTicket({ subject, priority, category: "ORDER_SUPPORT" });
      setSubject("");
      loadTickets();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center gap-2">
        <LifeBuoy className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold text-slate-900">Customer Support</h1>
      </div>

      <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Raise a Support Ticket</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <input
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Describe your issue..."
            className="sm:col-span-2 rounded-lg border border-slate-300 px-3.5 py-2 text-sm"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="LOW">Low Priority</option>
            <option value="MEDIUM">Medium Priority</option>
            <option value="HIGH">High Priority</option>
          </select>
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold"
        >
          {submitting ? "Submitting..." : "Submit Ticket"}
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        {tickets.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No support tickets yet.</p>
        ) : (
          tickets.map((t) => (
            <div key={t.id} className="p-4 flex items-center justify-between text-sm">
              <div>
                <div className="font-semibold text-slate-900">{t.subject}</div>
                <div className="font-mono text-xs text-slate-500">{t.ticket_number} · {t.priority}</div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                {t.status}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
