import { Suspense } from "react";
import { DiamondsClient } from "./DiamondsClient";
import { DIAMONDS } from "@/lib/data";
import { Metadata } from "next";

export const metadata: Metadata = { title: "Shop Certified Diamonds | AUREA" };

export default async function DiamondsPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-6 py-12 text-ink-soft">Loading diamonds...</div>}>
      <DiamondsClient initialDiamonds={DIAMONDS} searchParams={searchParams} />
    </Suspense>
  );
}
