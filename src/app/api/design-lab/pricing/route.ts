import { NextResponse } from "next/server";
import { validateDesignConfig } from "@/lib/design-lab/schema";
import { calculateDesignPricing } from "@/lib/design-lab/pricing";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const config = validateDesignConfig(body);
    const pricing = calculateDesignPricing(config);
    return NextResponse.json({ config, pricing });
  } catch {
    return NextResponse.json({ error: "Invalid design configuration payload" }, { status: 400 });
  }
}
