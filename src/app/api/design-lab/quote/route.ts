import { NextResponse } from "next/server";
import { validateDesignConfig } from "@/lib/design-lab/schema";
import { checkRateLimit, getClientKey } from "@/lib/rate-limit";

export async function POST(request: Request) {
  if (!checkRateLimit(getClientKey(request, "quote"), 15, 60_000)) {
    return NextResponse.json({ error: "Too many quote requests. Please try again shortly." }, { status: 429 });
  }
  try {
    const body = await request.json();
    const {
      name,
      email,
      phone,
      diamondType,
      jewelleryType,
      shape,
      metal,
      carat,
      metalColor,
      attachmentName,
      notes,
      captchaExpected,
      captchaAnswer,
      config,
    } = body ?? {};

    if (!name || typeof name !== "string" || !email || typeof email !== "string") {
      return NextResponse.json({ error: "Name and email are required." }, { status: 400 });
    }

    if (
      typeof captchaExpected !== "number" ||
      Number.parseInt(String(captchaAnswer), 10) !== captchaExpected
    ) {
      return NextResponse.json({ error: "Verification check did not match." }, { status: 400 });
    }

    const validatedConfig = config ? validateDesignConfig(config) : null;
    const referenceId = `AUREA-Q-${Date.now().toString(36).toUpperCase()}`;

    return NextResponse.json({
      ok: true,
      referenceId,
      receivedAt: new Date().toISOString(),
      summary: {
        name: name.trim(),
        email: email.trim(),
        phone: typeof phone === "string" ? phone.trim() : "",
        diamondType,
        jewelleryType,
        shape,
        metal,
        carat,
        metalColor,
        attachmentName: attachmentName || null,
        notes: typeof notes === "string" ? notes.trim() : "",
        config: validatedConfig,
      },
    });
  } catch {
    return NextResponse.json({ error: "Could not process quote request." }, { status: 400 });
  }
}
