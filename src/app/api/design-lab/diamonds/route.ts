import { NextResponse } from "next/server";
import { DIAMONDS } from "@/lib/data";
import { getGemDimensionsMm } from "@/lib/design-lab/sizing";
import { GemShape } from "@/lib/design-lab/catalog";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const shape = searchParams.get("shape");
  const targetCarat = searchParams.get("carat") ? Number.parseFloat(searchParams.get("carat")!) : null;
  const colorFilter = searchParams.get("color");

  let list = DIAMONDS.slice();

  if (shape) {
    const exactShape = list.filter((d) => d.shape.toLowerCase() === shape.toLowerCase());
    if (exactShape.length > 0) list = exactShape;
  }

  if (targetCarat && Number.isFinite(targetCarat)) {
    list.sort((a, b) => Math.abs(a.carat - targetCarat) - Math.abs(b.carat - targetCarat));
  }

  const enriched = list.map((d) => {
    const dims = getGemDimensionsMm(d.shape as GemShape, d.carat, d.measurements, d.lwRatio);
    return {
      ...d,
      fancyColor: colorFilter && colorFilter !== "White" ? colorFilter : "White",
      lengthMm: dims.lengthMm,
      widthMm: dims.widthMm,
      depthMm: dims.depthMm,
    };
  });

  return NextResponse.json({
    total: enriched.length,
    diamonds: enriched,
  });
}
