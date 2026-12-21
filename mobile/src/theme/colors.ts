export const COLORS = {
  primary: "#4F46E5",
  primaryDark: "#4338CA",
  secondary: "#0B1120",
  accent: "#F59E0B",
  emerald: "#059669",
  bg: "#F8FAFC",
  surface: "#FFFFFF",
  border: "#E2E8F0",
  text: "#0F172A",
  textMuted: "#475569",
  danger: "#DC2626",
};

export const GRADE_BADGE_COLORS: Record<
  string,
  { label: string; bg: string; text: string; border: string }
> = {
  A: { label: "Grade A · Excellent", bg: "#DCFCE7", text: "#166534", border: "#86EFAC" },
  B: { label: "Grade B · Good", bg: "#DBEAFE", text: "#1E40AF", border: "#93C5FD" },
  C: { label: "Grade C · Fair", bg: "#FEF3C7", text: "#92400E", border: "#FCD34D" },
  D: { label: "Grade D · Defects", bg: "#FFEDD5", text: "#9A3412", border: "#FDBA74" },
  PARTS: { label: "For Parts / Repair", bg: "#F1F5F9", text: "#334155", border: "#CBD5E1" },
};
