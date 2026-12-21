import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import api from "../services/api";

export function OpsAdminDashboardPage() {
  const [kpis, setKpis] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/dashboard/")
      .then((res) => setKpis(res.data.data))
      .catch(() => setKpis(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="h-48 bg-white rounded-xl border border-slate-200 animate-pulse" />;

  if (!kpis) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600">
        Admin / Finance / Operations role required to view platform KPIs.
      </div>
    );
  }

  const chartData = [
    { name: "Users", value: kpis.total_users },
    { name: "Sellers", value: kpis.total_sellers },
    { name: "Listings", value: kpis.active_listings },
    { name: "Orders", value: kpis.total_orders },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Platform Governance &amp; Finance KPIs</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500">Gross Merchandise Value</div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            ₹{Number(kpis.gmv).toLocaleString("en-IN")}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500">Platform Commission</div>
          <div className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">
            ₹{Number(kpis.platform_commission).toLocaleString("en-IN")}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500">Active Listings</div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">{kpis.active_listings}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="text-xs text-slate-500">Pending Moderation</div>
          <div className="text-2xl font-bold text-amber-700 tabular-nums mt-1">{kpis.pending_approvals}</div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="text-base font-bold text-slate-900 mb-4">Ecosystem Overview</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#0F766E" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
