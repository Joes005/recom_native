import { Check } from "lucide-react";

const ORDER_STEPS = [
  { key: "PAID", label: "Paid" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "PACKED", label: "Packed" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "DELIVERED", label: "Delivered" },
];

export function OrderStatusTimeline({ status }) {
  if (status === "CANCELLED" || status === "RETURNED") {
    return (
      <div className="px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
        Order {status}
      </div>
    );
  }

  const normalized = status === "COMPLETED" ? "DELIVERED" : status === "OUT_FOR_DELIVERY" ? "SHIPPED" : status;
  const activeIdx = ORDER_STEPS.findIndex((s) => s.key === normalized);

  return (
    <div className="flex items-center justify-between gap-1 pt-2">
      {ORDER_STEPS.map((step, idx) => {
        const done = activeIdx >= idx;
        return (
          <div key={step.key} className="flex-1 flex flex-col items-center gap-1 relative">
            <div
              className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold border ${
                done
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-slate-100 text-slate-400 border-slate-200"
              }`}
            >
              {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
            </div>
            <span className={`text-[10px] font-medium ${done ? "text-slate-900" : "text-slate-400"}`}>
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
