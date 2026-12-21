import { useEffect, useState } from "react";
import { ClipboardCheck } from "lucide-react";
import api from "../services/api";

export function InspectorPortalPage() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAssignments = () => {
    setLoading(true);
    api
      .get("/inspections/assignments/")
      .then((res) => setAssignments(res.data.data || []))
      .catch(() => setAssignments([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAssignments();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <ClipboardCheck className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold text-slate-900">Inspector Portal</h1>
      </div>

      {loading ? (
        <div className="h-40 bg-white rounded-xl border border-slate-200 animate-pulse" />
      ) : assignments.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-600">
          No assigned product inspections at this time.
        </div>
      ) : (
        <div className="space-y-3">
          {assignments.map((a) => (
            <div key={a.id} className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between">
              <div>
                <div className="font-semibold text-slate-900">{a.product_title}</div>
                <div className="text-xs text-slate-500 mt-0.5">Status: {a.request_status}</div>
              </div>
              {a.result && (
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Graded: {a.result.recommended_grade}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
