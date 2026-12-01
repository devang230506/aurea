"use client";
import { useSearchParams, useRouter } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { COLORS, CLARITIES, CUTS, CERTS } from "@/lib/data";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";

export function FilterSidebar() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateParams = (params: Record<string, string | undefined>) => {
    const sp = new URLSearchParams(searchParams.toString());
    Object.entries(params).forEach(([k, v]) => (v ? sp.set(k, v) : sp.delete(k)));
    router.push(`/diamonds?${sp.toString()}`, { scroll: false });
  };

  const getArr = (key: string) => searchParams.get(key)?.split(",").filter(Boolean) || [];
  const getStr = (key: string) => searchParams.get(key) || "";

  const toggleArr = (key: string, value: string) => {
    const arr = getArr(key);
    const next = arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
    updateParams({ [key]: next.length ? next.join(",") : undefined });
  };

  const activeCount = Array.from(searchParams.keys()).filter((k) => k !== "filterOpen").length;
  const mobileOpen = searchParams.get("filterOpen") === "true";

  const content = (
    <div className="space-y-6 bg-card border border-line rounded-2xl p-5">
      <div className="border-b border-line pb-4">
        <label className="block text-xs font-semibold text-ink uppercase tracking-wider mb-3">Type</label>
        <div className="space-y-2.5">
          {["all", "Natural", "Lab-Grown"].map((val) => (
            <label key={val} className="flex items-center gap-3 cursor-pointer group">
              <input
                type="radio"
                name="type"
                value={val}
                checked={getStr("type") === val || (!getStr("type") && val === "all")}
                onChange={() => updateParams({ type: val === "all" ? undefined : val })}
                className="w-4 h-4 accent-[#b8965c] cursor-pointer"
              />
              <span className="text-sm text-ink-soft group-hover:text-ink transition-colors">
                {val === "all" ? "All Diamonds" : val}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="border-b border-line pb-4">
        <label className="block text-xs font-semibold text-ink uppercase tracking-wider mb-3">
          Price Range (USD)
        </label>
        <div className="flex items-center gap-2 text-sm">
          <Input
            type="number"
            placeholder="Min"
            value={getStr("priceMin")}
            onChange={(e) => updateParams({ priceMin: e.target.value || undefined })}
          />
          <span className="text-muted">—</span>
          <Input
            type="number"
            placeholder="Max"
            value={getStr("priceMax")}
            onChange={(e) => updateParams({ priceMax: e.target.value || undefined })}
          />
        </div>
      </div>

      <div className="border-b border-line pb-4">
        <label className="block text-xs font-semibold text-ink uppercase tracking-wider mb-3">Carat Weight</label>
        <div className="flex items-center gap-2 text-sm">
          <Input
            type="number"
            step="0.01"
            placeholder="Min"
            value={getStr("caratMin")}
            onChange={(e) => updateParams({ caratMin: e.target.value || undefined })}
          />
          <span className="text-muted">—</span>
          <Input
            type="number"
            step="0.01"
            placeholder="Max"
            value={getStr("caratMax")}
            onChange={(e) => updateParams({ caratMax: e.target.value || undefined })}
          />
        </div>
      </div>

      {[
        { key: "cut", label: "Cut Grade", options: CUTS },
        { key: "color", label: "Color Grade", options: COLORS },
        { key: "clarity", label: "Clarity", options: CLARITIES },
        { key: "cert", label: "Certification", options: CERTS },
      ].map(({ key, label, options }) => (
        <div key={key} className="border-b border-line last:border-b-0 last:pb-0 pb-4">
          <label className="block text-xs font-semibold text-ink uppercase tracking-wider mb-3">{label}</label>
          <div className="space-y-2">
            {options.map((opt) => (
              <label key={opt} className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={getArr(key).includes(opt)}
                  onChange={() => toggleArr(key, opt)}
                  className="w-4 h-4 rounded border-line accent-[#b8965c] cursor-pointer"
                />
                <span className="text-sm text-ink-soft group-hover:text-ink flex items-center transition-colors">
                  {key === "color" && (
                    <span className="mr-2 inline-flex items-center justify-center w-6 h-6 rounded bg-gradient-to-r from-white via-gray-100 to-gray-300 border border-line text-[11px] font-medium">
                      {opt}
                    </span>
                  )}
                  {opt}
                </span>
              </label>
            ))}
          </div>
        </div>
      ))}

      {activeCount > 0 && (
        <Button variant="outline" className="w-full" onClick={() => router.push("/diamonds", { scroll: false })}>
          Clear All Filters
        </Button>
      )}
    </div>
  );

  return (
    <>
      <aside className="lg:w-72 flex-shrink-0 hidden lg:block">{content}</aside>
      <Sheet open={mobileOpen} onClose={() => updateParams({ filterOpen: undefined })} title="Filters" side="left">
        {content}
      </Sheet>
    </>
  );
}
