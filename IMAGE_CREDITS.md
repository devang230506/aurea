# AUREA Imagery Attribution & Client Asset Replacement Guide (`IMAGE_CREDITS.md`)

All storefront imagery renders through Next.js `<Image>` optimization (AVIF/WebP auto-negotiation, explicit `sizes`, `priority` restricted to above-the-fold Hero LCP media, `loading="lazy"` below the fold, and `getImage(item)` resolution in [`src/lib/images.ts`](file:///Users/user/Desktop/code/aurea/src/lib/images.ts)).

---

## 1. Local Verified Studio WebP Assets (Committed in Repo)

| Asset Path | Dimensions | Usage | Status |
|---|---|---|---|
| `/public/images/shapes/shape-round.webp` | `400×400` | Canonical `Round` shape carousel & loose-diamond tiles | Optical studio plate (replace when macro shoot arrives) |
| `/public/images/shapes/shape-princess.webp` | `400×400` | Canonical `Princess` shape | Optical studio plate (replace when macro shoot arrives) |
| `/public/images/shapes/shape-emerald.webp` | `400×400` | Canonical `Emerald` step-cut diamond (`D004`, `D015`, Carousel) | Optical studio plate (replace when macro shoot arrives) |
| `/public/images/shapes/shape-oval.webp` | `400×400` | Canonical `Oval` shape | Optical studio plate (replace when macro shoot arrives) |
| `/public/images/shapes/shape-pear.webp` | `400×400` | Canonical `Pear` shape | Optical studio plate (replace when macro shoot arrives) |
| `/public/images/shapes/shape-cushion.webp` | `400×400` | Canonical `Cushion` shape | Optical studio plate (replace when macro shoot arrives) |
| `/public/images/shapes/shape-radiant.webp` | `400×400` | Canonical `Radiant` shape (`D009`, Carousel) | Optical studio plate (replace when macro shoot arrives) |
| `/public/images/shapes/shape-marquise.webp` | `400×400` | Canonical `Marquise` shape | Optical studio plate (replace when macro shoot arrives) |
| `/public/images/shapes/shape-asscher.webp` | `400×400` | Canonical `Asscher` shape | Optical studio plate (replace when macro shoot arrives) |
| `/public/images/shapes/shape-heart.webp` | `400×400` | Canonical `Heart` shape | Optical studio plate (replace when macro shoot arrives) |
| `/public/images/placeholders/aurea-studio-placeholder.webp` | `800×800` | Branded neutral fallback when an item has no valid or approved image | Active permanent fallback |

---

## 2. Temporary Stock Photography Registry (Unsplash License)

Temporary editorial & category photos operate under the **Unsplash License** (free commercial use, no attribution required legally) until client studio jewellery photography is delivered:

| Category / Slot | Unsplash Photo ID | Where Referenced | License |
|---|---|---|---|
| Engagement Solitaire & Hero Poster | `photo-1605100804763-247f67b3557e` | `HeroSection.tsx`, `HeroDiamond3D.tsx`, `CATEGORY_PHOTO_TILES`, `POPULAR_STYLES`, `RingConfiguratorTeaser.tsx` | Unsplash License |
| Women's Wedding & Pavé Bands | `photo-1607703829739-c05b7beddf60` | `CATEGORY_PHOTO_TILES`, `GIFTING_CATEGORIES`, `POPULAR_STYLES`, `ENGAGEMENT_RING_STYLES` | Unsplash License |
| Halo Rings | `photo-1603561591411-07134e71a2a9` | `CATEGORY_PHOTO_TILES`, `POPULAR_STYLES`, `MISSION_SLIDES` | Unsplash License |
| Earrings (Studs & Hoops) | `photo-1535632066927-ab7c9ab60908` | `CATEGORY_PHOTO_TILES`, `GIFTING_CATEGORIES`, `POPULAR_STYLES` | Unsplash License |
| Bracelets (Tennis & Station) | `photo-1611591437281-460bfbe1220a` | `CATEGORY_PHOTO_TILES`, `POPULAR_STYLES`, `INSTAGRAM_GALLERY` | Unsplash License |
| Necklaces & Pendants | `photo-1599643478518-a784e5dc4c8f` | `CATEGORY_PHOTO_TILES`, `GIFTING_CATEGORIES`, `POPULAR_STYLES` | Unsplash License |
| Men's Comfort Wedding Band | `photo-1584115838497-f317f7455abe` | `CATEGORY_PHOTO_TILES`, `POPULAR_STYLES`, `RING_MODELS` | Unsplash License |
| Nature / Vintage / Three-Stone / Bezel Rings | `photo-1512163143273-bde0e3cc7407`, `photo-1543294001-f7cd5d7fb516`, `photo-1613945407943-59cd755fd69e`, `photo-1598560917807-1bae44bd2be8` | `ENGAGEMENT_RING_STYLES`, `POPULAR_STYLES` | Unsplash License |
| Private Showroom Interior | `photo-1515562141207-7a88fb7ce338` | `SHOWROOM_CONTENT`, `MEGA_MENU_ITEMS` | Unsplash License |

---

## 3. Photos Still Needed From Client Studio (Exact File Names & Sizes)

Drop replacement `.webp` files at the exact paths below (`scripts/qa-images.mjs` & `npm run build` automatically validate every file on disk):

1. **Macro Loose-Diamond Shape Photography (`/public/images/shapes/`, `400×400` px square crop, WebP `< 40 KB`, overhead/45° angle on consistent dark emerald `#071A15` or dark neutral velvet)**:
   - `shape-round.webp` (`400×400`)
   - `shape-princess.webp` (`400×400`)
   - `shape-emerald.webp` (`400×400`) — colorless step-cut diamond (do not use green emerald stone)
   - `shape-oval.webp` (`400×400`)
   - `shape-pear.webp` (`400×400`)
   - `shape-cushion.webp` (`400×400`)
   - `shape-radiant.webp` (`400×400`)
   - `shape-marquise.webp` (`400×400`)
   - `shape-asscher.webp` (`400×400`)
   - `shape-heart.webp` (`400×400`)
2. **Hero & Showroom Campaign Photography (`/public/images/hero/`, WebP `< 120 KB`)**:
   - `hero-solitaire-poster.webp` (`1200×1320` px) — primary LCP poster behind interactive 3D hero
   - `showroom-consultation.webp` (`1000×800` px) — Surat / concierge appointment room
3. **Finished Fine Jewellery Category Shoots (`/public/images/categories/`, `800×800` px square or `800×1000` `4:5` WebP, uniform warm ivory or dark velvet studio backdrop)**:
   - `cat-engagement.webp`, `cat-womens-wedding.webp`, `cat-mens-wedding.webp`, `cat-earrings.webp`, `cat-necklaces.webp`, `cat-bracelets.webp`, `cat-milestone-anniversary.webp`, `cat-milestone-birth.webp`
4. **360° Turntable Fallback Frames & Production GLB Meshes**:
   - `/public/images/viewer-3d/<slug>/` (`800×800` px WebP frames) and `/public/models/design-lab/` Draco `.glb` meshes.
