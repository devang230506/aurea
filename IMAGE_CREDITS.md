# AUREA Imagery Attribution & Client Asset Replacement Guide (`IMAGE_CREDITS.md`)

All storefront photography currently uses Next.js `<Image>` optimization (AVIF/WebP auto-negotiation, explicit `sizes`, `priority` restricted to above-the-fold Hero LCP media, and `loading="lazy"` below the fold). Temporary licensed stock URLs below operate under the **Unsplash License** (free commercial use, no attribution required legally, documented here for provenance tracking) until replaced by client studio photography.

---

## Temporary Stock Photography Registry (Unsplash License)

| Slot / Usage | Source URL (`images.unsplash.com`) | Where Referenced | License |
|---|---|---|---|
| Hero / Solitaire Poster (`RING_MODELS[0]`, Shapes Hero) | `photo-1605100804763-247f67b3557e` | `src/lib/data.ts`, `src/lib/emerald-content.ts`, `src/components/home/HeroDiamond3D.tsx`, `src/components/home/RingConfiguratorTeaser.tsx` | Unsplash License |
| Pavé & Wedding Rings (`RING_MODELS[1]`) | `photo-1607703829739-c05b7beddf60` | `src/lib/emerald-content.ts`, `src/lib/home-data.ts`, `src/lib/data.ts` | Unsplash License |
| Halo Ring Collection | `photo-1603561591411-07134e71a2a9` | `src/lib/emerald-content.ts`, `src/lib/home-data.ts` | Unsplash License |
| Fine Studs & Earrings | `photo-1535632066927-ab7c9ab60908` | `src/lib/emerald-content.ts` | Unsplash License |
| Tennis Bracelets | `photo-1611591437281-460bfbe1220a` | `src/lib/emerald-content.ts` | Unsplash License |
| Solitaire Pendant & Necklaces | `photo-1599643478518-a784e5dc4c8f` | `src/lib/emerald-content.ts`, `src/lib/home-data.ts` | Unsplash License |
| Emerald / Loose Gemstone Highlights | `photo-1599707367072-cd6ada2bc375` | `src/lib/emerald-content.ts`, `src/lib/data.ts`, `src/lib/shapes.ts` | Unsplash License |
| Private Showroom Interior | `photo-1515562141207-7a88fb7ce338` | `src/lib/emerald-content.ts`, `src/lib/viewer-3d/manifest.ts` | Unsplash License |
| Men's Wedding Band | `photo-1584115838497-f317f7455abe` | `src/lib/emerald-content.ts` | Unsplash License |
| Nature-Inspired & Vintage Bands | `photo-1512163143273-bde0e3cc7407`, `photo-1543294001-f7cd5d7fb516`, `photo-1613945407943-59cd755fd69e`, `photo-1598560917807-1bae44bd2be8` | `src/lib/emerald-content.ts` | Unsplash License |
| Loose Diamond Shape Cuts (10 cuts) | `photo-1750767324156-03168af8f8a5` (Round), `photo-1750767323886-164156e82e62` (Oval), `photo-1599707367072-cd6ada2bc375` (Emerald), `photo-1645201233154-80125533a32c` (Cushion), `photo-1750767323908-b596494b8741` (Princess), `photo-1750767323956-a17f166fe46c` (Pear), `photo-1748598603856-a60dcca806cf` (Radiant), `photo-1750767323968-a4214fd67511` (Marquise), `photo-1750767323880-d41653e39552` (Asscher), `photo-1721919850259-2a15f09caeb2` (Heart) | `src/lib/shapes.ts`, `src/lib/data.ts` | Unsplash License |

---

## Photos Needed From Client Studio

Provide consistent macro studio shoots (neutral dark emerald or neutral slate studio background, overhead/45° angle, WebP or PNG source) at these exact paths and dimensions:

1. **Shape Carousel Icons (`/public/images/shapes/`, `400×400` px WebP, `< 40 KB` each)**
   - `shape-round.webp`, `shape-oval.webp`, `shape-emerald.webp`, `shape-cushion.webp`, `shape-princess.webp`, `shape-pear.webp`, `shape-radiant.webp`, `shape-marquise.webp`, `shape-asscher.webp`, `shape-heart.webp`
2. **Hero & Campaign Posters (`/public/images/hero/`, `1200×1320` px WebP, `< 120 KB`)**
   - `hero-solitaire-poster.webp` (primary LCP poster behind interactive 3D hero)
   - `showroom-consultation.webp` (`1000×800` px WebP)
3. **360° Turntable Fallback Sets & Modular GLB Parts (`/public/images/viewer-3d/<slug>/` & `/public/models/design-lab/`)**
   - Optional 36-angle PNG/WebP frames per flagship SKU + production Draco-compressed `.glb` files (replace the `0.5 KB` starter stubs validated via `node scripts/optimize-glb.mjs`).
