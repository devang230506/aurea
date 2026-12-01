import { NextResponse } from "next/server";
import { DIAMONDS } from "@/lib/data";
import { validateDesignConfig } from "@/lib/design-lab/schema";
import { calculateDesignPricing } from "@/lib/design-lab/pricing";
import { getGemDimensionsMm } from "@/lib/design-lab/sizing";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!checkRateLimit(getClientKey(request, "cart"), 60, 60_000)) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment." }, { status: 429 });
  }
  try {
    const body = await request.json();
    const config = validateDesignConfig(body?.config ?? body);
    const pricing = calculateDesignPricing(config);

    // Resolve canonical diamond from inventory if stockId provided, otherwise require a matching stone
    let stockDiamond = config.diamond.stockId
      ? DIAMONDS.find((d) => d.id === config.diamond.stockId)
      : undefined;

    if (!stockDiamond) {
      // Match closest available stone in requested shape so stone is always real & server-priced
      const candidates = DIAMONDS.filter(
        (d) => d.shape.toLowerCase() === config.diamond.shape.toLowerCase()
      ).sort((a, b) => Math.abs(a.carat - config.diamond.carat) - Math.abs(b.carat - config.diamond.carat));
      stockDiamond = candidates[0] ?? DIAMONDS[0];
    }

    const syncedConfig = {
      ...config,
      diamond: {
        ...config.diamond,
        stockId: stockDiamond.id,
      },
    };
    const canonicalPricing = calculateDesignPricing(syncedConfig);
    const dims = getGemDimensionsMm(
      syncedConfig.diamond.shape,
      stockDiamond.carat,
      stockDiamond.measurements,
      stockDiamond.lwRatio
    );

    const sku = [
      "AUREA",
      stockDiamond.id,
      syncedConfig.head.style.replace(/\s+/g, "").slice(0, 6).toUpperCase(),
      syncedConfig.band.style.replace(/\s+/g, "").slice(0, 6).toUpperCase(),
      `${syncedConfig.band.widthMm}MM`,
      syncedConfig.band.metal.toUpperCase(),
      `US${syncedConfig.ringSize}`,
    ].join("-");

    const lineItem = {
      id: `dl-${stockDiamond.id}-${syncedConfig.head.style}-${syncedConfig.band.style}-${syncedConfig.band.widthMm}-${syncedConfig.band.metal}-${syncedConfig.band.metalColor ?? "std"}-${syncedConfig.ringSize}`,
      sku,
      type: "custom-ring" as const,
      title: `${stockDiamond.carat.toFixed(2)} CT ${stockDiamond.shape} ${stockDiamond.color} ${stockDiamond.clarity} ${stockDiamond.type}`,
      subtitle: `${syncedConfig.head.style} · ${syncedConfig.band.style} (${syncedConfig.band.widthMm}mm) · ${syncedConfig.band.metal} ${syncedConfig.band.metalColor ?? ""} · US ${syncedConfig.ringSize}`.replace(/\s+/g, " ").trim(),
      image: stockDiamond.image,
      quantity: 1,
      unitPrice: canonicalPricing.totalPrice,
      settingPrice: canonicalPricing.settingPrice,
      diamondPrice: canonicalPricing.diamondPrice,
      shipByDate: canonicalPricing.shipByDate,
      dimensionsMm: `${dims.lengthMm} × ${dims.widthMm} × ${dims.depthMm} mm`,
      diamond: stockDiamond,
      ring: {
        config: syncedConfig,
        metal: `${syncedConfig.band.metal} ${syncedConfig.band.metalColor ?? ""}`.trim(),
        price: canonicalPricing.settingPrice,
        ringSize: syncedConfig.ringSize,
      },
      breakdown: canonicalPricing.breakdown,
    };

    return NextResponse.json({
      ok: true,
      item: lineItem,
      pricing: canonicalPricing,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to validate custom ring configuration for cart." },
      { status: 400 }
    );
  }
}
