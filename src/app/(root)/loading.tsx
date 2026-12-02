export default function GroupLoading() {
  return (
    <div aria-busy="true" aria-label="Loading atelier" className="min-h-screen">
      {/* Hero Skeleton Matching Emerald Silhouette */}
      <section className="bg-theme-emerald pt-36 pb-20 px-4 sm:px-6 border-b border-theme-accent/20">
        <div className="max-w-container mx-auto grid lg:grid-cols-[1.12fr_0.88fr] gap-12 items-center">
          <div className="space-y-6 animate-pulse">
            <div className="h-7 w-52 rounded-pill bg-theme-emerald-soft" />
            <div className="h-16 w-4/5 rounded-btn bg-theme-emerald-soft" />
            <div className="h-16 w-2/3 rounded-btn bg-theme-emerald-soft" />
            <div className="h-5 w-3/4 rounded-btn bg-theme-emerald-soft/70" />
            <div className="flex gap-4 pt-2">
              <div className="h-12 w-44 rounded-pill bg-theme-accent/30" />
              <div className="h-12 w-44 rounded-pill bg-theme-emerald-soft" />
            </div>
          </div>
          <div className="max-w-[460px] w-full mx-auto aspect-[4/4.4] arch-frame bg-theme-emerald-soft border border-theme-accent/25 animate-pulse" />
        </div>
      </section>

      {/* Category Arched Grid Skeleton */}
      <section className="py-16 bg-theme-bg px-4 sm:px-6">
        <div className="max-w-container mx-auto grid grid-cols-2 md:grid-cols-4 gap-5">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="aspect-[4/5] rounded-card bg-theme-elevated border border-theme-border animate-pulse"
            />
          ))}
        </div>
      </section>
    </div>
  );
}
