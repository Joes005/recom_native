export function BrandLogo({ dark = true, subtitle = "Verified Pre-Owned", size = "md" }) {
  const imgSize = size === "sm" ? "h-8 w-8" : "h-9 w-9";
  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <img
        src="/logo.jpg"
        alt="ReCommerce Logo"
        className={`${imgSize} rounded-xl object-cover bg-white p-0.5 shadow-sm border border-slate-200/80`}
      />
      <div className="leading-tight">
        <div className={`font-bold text-lg tracking-tight ${dark ? "text-white" : "text-slate-900"}`}>
          ReCommerce
        </div>
        {subtitle && (
          <div className={`text-[10px] font-medium ${dark ? "text-indigo-300" : "text-primary"}`}>
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
}
