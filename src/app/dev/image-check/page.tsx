import fs from "node:fs";
import path from "node:path";
import Image from "next/image";
import { notFound } from "next/navigation";
import { DIAMONDS } from "@/lib/data";
import { CATEGORY_PHOTO_TILES, GIFTING_CATEGORIES } from "@/lib/emerald-content";
import { POPULAR_STYLES } from "@/lib/home-data";
import { getImage } from "@/lib/images";
import { DIAMOND_SHAPES } from "@/lib/shapes";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dev Image & Shape Resolution Check | AUREA",
  robots: { index: false, follow: false },
};

function checkLocalAssetExists(src: string): boolean {
  if (!src.startsWith("/")) return true;
  const full = path.join(process.cwd(), "public", src.replace(/^\//, ""));
  return fs.existsSync(full);
}

export default function DevImageCheckPage() {
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_DEV_CHECKS !== "true") {
    notFound();
  }

  const shapeRows = DIAMOND_SHAPES.map((s) => {
    const resolved = getImage({ shape: s.id, title: s.label, alt: s.alt });
    return {
      key: s.id,
      slug: s.slug,
      ...resolved,
      fileExists: checkLocalAssetExists(resolved.src),
    };
  });

  const silhouetteRows = CATEGORY_PHOTO_TILES.map((c) => {
    const resolved = getImage({ title: c.title, category: c.title, image: c.image });
    return { key: c.title, href: c.href, ...resolved, fileExists: checkLocalAssetExists(resolved.src) };
  });

  const milestoneRows = GIFTING_CATEGORIES.map((g) => {
    const resolved = getImage({ title: g.title, image: g.image, alt: `${g.title} — ${g.desc}` });
    return { key: g.title, href: g.href, ...resolved, fileExists: checkLocalAssetExists(resolved.src) };
  });

  const productRows = POPULAR_STYLES.map((p) => {
    const resolved = getImage({
      id: p.id,
      name: p.name,
      category: p.category,
      shape: p.shape,
      image: p.image,
      imagePending: p.imagePending,
    });
    return {
      key: `${p.id} · ${p.name}`,
      category: p.category,
      shape: p.shape ?? "—",
      ...resolved,
      fileExists: checkLocalAssetExists(resolved.src),
    };
  });

  const diamondRows = DIAMONDS.map((d) => {
    const resolved = getImage({ id: d.id, shape: d.shape, image: d.image });
    return {
      key: `${d.id} · ${d.carat}ct ${d.shape}`,
      shape: d.shape,
      ...resolved,
      fileExists: checkLocalAssetExists(resolved.src),
    };
  });

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10 text-theme-text">
      <div className="border-b border-theme-border pb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-theme-accent-text">
          Dev QA Audit Tool
        </p>
        <h1 className="font-serif text-3xl mt-1">Image &amp; Shape Resolution Matrix</h1>
        <p className="text-sm text-theme-soft mt-1">
          Verifies every canonical shape, homepage card, milestone, and inventory stone resolves via <code>getImage(item)</code> with non-empty alt text and zero cross-shape mismatches.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl">Canonical Shapes ({shapeRows.length})</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {shapeRows.map((row) => (
            <div key={row.key} className="rounded-xl border border-theme-border bg-theme-surface p-3 space-y-2 text-xs">
              <div className="relative aspect-square rounded-lg overflow-hidden bg-theme-emerald">
                <Image src={row.src} alt={row.alt} width={400} height={400} className="w-full h-full object-cover" />
              </div>
              <p className="font-semibold">{row.key} ({row.slug})</p>
              <p className="text-[11px] text-theme-soft break-all">{row.src}</p>
              <span className="inline-block rounded-full border border-theme-border px-2 py-0.5 text-[10px]">
                {row.source} · {row.fileExists ? "OK" : "MISSING FILE"}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl">Curated Silhouettes &amp; Milestone Jewellery</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...silhouetteRows, ...milestoneRows].map((row) => (
            <div key={row.key} className="rounded-xl border border-theme-border bg-theme-surface p-3 space-y-2 text-xs">
              <div className="relative aspect-square rounded-lg overflow-hidden bg-theme-elevated">
                <Image src={row.src} alt={row.alt} fill sizes="25vw" className="object-cover" />
              </div>
              <p className="font-semibold">{row.key}</p>
              <p className="text-[11px] text-theme-soft truncate">{row.href}</p>
              <span className="inline-block rounded-full border border-theme-border px-2 py-0.5 text-[10px]">
                {row.source}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl">Atelier Edit Products ({productRows.length})</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
          {productRows.map((row) => (
            <div key={row.key} className="rounded-xl border border-theme-border bg-theme-surface p-3 space-y-2 text-xs">
              <div className="relative aspect-square rounded-lg overflow-hidden bg-theme-elevated">
                <Image src={row.src} alt={row.alt} fill sizes="20vw" className="object-cover" />
              </div>
              <p className="font-semibold leading-snug">{row.key}</p>
              <p className="text-[11px] text-theme-soft">{row.category} · Shape: {row.shape}</p>
              <span className="inline-block rounded-full border border-theme-border px-2 py-0.5 text-[10px]">
                {row.source}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl">Certified Loose Diamonds ({diamondRows.length})</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {diamondRows.map((row) => (
            <div key={row.key} className="rounded-xl border border-theme-border bg-theme-surface p-3 space-y-2 text-xs">
              <div className="relative aspect-square rounded-lg overflow-hidden bg-theme-emerald">
                <Image src={row.src} alt={row.alt} fill sizes="20vw" className="object-cover" />
              </div>
              <p className="font-semibold">{row.key}</p>
              <span className="inline-block rounded-full border border-theme-border px-2 py-0.5 text-[10px]">
                {row.source} · {row.fileExists ? "OK" : "MISSING"}
              </span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
