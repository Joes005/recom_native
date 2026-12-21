import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Calculator, ArrowRight, Sparkles } from "lucide-react";

const GRADE_MULTIPLIER = {
  A: { min: 0.68, max: 0.78, label: "Grade A (Excellent)" },
  B: { min: 0.52, max: 0.64, label: "Grade B (Good)" },
  C: { min: 0.36, max: 0.48, label: "Grade C (Fair)" },
  D: { min: 0.22, max: 0.32, label: "Grade D (Defects)" },
  PARTS: { min: 0.1, max: 0.18, label: "For Parts / Repair" },
};

export function ResaleEstimatorWidget() {
  const navigate = useNavigate();
  const [originalPrice, setOriginalPrice] = useState("50000");
  const [ageMonths, setAgeMonths] = useState("12");
  const [grade, setGrade] = useState("A");

  const base = Math.max(0, Number(originalPrice) || 0);
  const ageFactor = Math.max(0.55, 1 - (Number(ageMonths) || 0) * 0.012);
  const mult = GRADE_MULTIPLIER[grade] || GRADE_MULTIPLIER.B;
  const estMin = Math.round((base * mult.min * ageFactor) / 100) * 100;
  const estMax = Math.round((base * mult.max * ageFactor) / 100) * 100;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="h-8 w-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <Calculator className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Instant Resale Estimator</h2>
            <p className="text-[11px] text-slate-500">Know what your item is worth in 5 seconds</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-teal-50 text-primary">
          <Sparkles className="h-3 w-3" /> Smart Quote
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-medium text-slate-600 mb-1">Original Price (₹)</label>
          <input
            type="number"
            min="500"
            value={originalPrice}
            onChange={(e) => setOriginalPrice(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-primary focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-slate-600 mb-1">Age (Months)</label>
          <input
            type="number"
            min="0"
            max="120"
            value={ageMonths}
            onChange={(e) => setAgeMonths(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-medium text-slate-600 mb-1.5">Condition Grade</label>
        <div className="grid grid-cols-5 gap-1.5">
          {Object.keys(GRADE_MULTIPLIER).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGrade(g)}
              className={`py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                grade === g
                  ? "bg-primary text-white border-primary"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {g === "PARTS" ? "Parts" : g}
            </button>
          ))}
        </div>
      </div>

      <div className="p-3.5 rounded-xl bg-slate-950 text-white flex items-center justify-between">
        <div>
          <div className="text-[11px] text-slate-400">Estimated Value</div>
          <div className="text-lg font-bold tabular-nums text-emerald-400">
            ₹{estMin.toLocaleString("en-IN")} – ₹{estMax.toLocaleString("en-IN")}
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate("/seller/products/new")}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors"
        >
          List Now <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
