import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Gem, Truck, Shield, RotateCcw } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col items-center justify-center px-6 py-20 text-center">
      <span className="text-xs font-medium text-gold tracking-widest uppercase mb-6 block">
        Certified • Bespoke • Timeless
      </span>
      <h1 className="font-serif text-5xl md:text-7xl font-medium text-ink tracking-tight mb-6">
        Discover <br />
        <span className="text-gold">Timeless Brilliance</span>
      </h1>
      <p className="text-lg text-ink-soft max-w-2xl mx-auto mb-10 leading-relaxed">
        Natural &amp; laboratory-grown diamonds, GIA/IGI/GCAL certified. Design your engagement ring in our Design Lab
        with live price calculation.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center w-full max-w-md">
        <Link href="/diamonds" className="w-full sm:w-auto">
          <Button size="lg" className="w-full sm:w-auto">
            Shop Diamonds
          </Button>
        </Link>
        <Link href="/design-lab" className="w-full sm:w-auto">
          <Button variant="secondary" size="lg" className="w-full sm:w-auto">
            Design Lab
          </Button>
        </Link>
      </div>

      <div className="mt-16 flex flex-wrap items-center justify-center gap-6 text-sm text-muted border-y border-line py-12 w-full max-w-4xl">
        <span className="flex items-center gap-2">
          <Shield className="w-4 h-4" /> Lifetime Warranty
        </span>
        <span className="flex items-center gap-2">
          <Truck className="w-4 h-4" /> Free Shipping
        </span>
        <span className="flex items-center gap-2">
          <RotateCcw className="w-4 h-4" /> 30-Day Returns
        </span>
        <span className="flex items-center gap-2">
          <Gem className="w-4 h-4" /> Certified Diamonds
        </span>
      </div>
    </div>
  );
}
