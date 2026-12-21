const GRADE_STYLES = {
  A: { label: "Grade A · Excellent", classes: "bg-green-100 text-green-800 border-green-300" },
  B: { label: "Grade B · Good", classes: "bg-blue-100 text-blue-800 border-blue-300" },
  C: { label: "Grade C · Fair", classes: "bg-amber-100 text-amber-800 border-amber-300" },
  D: { label: "Grade D · Defects", classes: "bg-orange-100 text-orange-800 border-orange-300" },
  PARTS: { label: "For Parts / Repair", classes: "bg-slate-100 text-slate-700 border-slate-300" },
};

export function ConditionGradeBadge({ grade }) {
  const config = GRADE_STYLES[grade] || GRADE_STYLES.PARTS;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${config.classes}`}>
      {config.label}
    </span>
  );
}
