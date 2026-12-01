"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { Menu, ShoppingBag, Search } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/lib/contexts/CartContext";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/diamonds", label: "Diamonds" },
  { href: "/design-lab", label: "Design Lab" },
  { href: "/product/solitaire-ring", label: "360° Studio" },
  { href: "/checkout", label: "Checkout" },
];

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { cart } = useCart();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-line transition-all duration-300">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2" aria-label="AUREA Home">
          <span className="font-serif text-xl md:text-2xl font-medium tracking-tight text-ink">AUREA</span>
          <span className="hidden sm:inline-block w-px h-4 bg-line mx-1" />
          <span className="text-xs tracking-widest text-muted uppercase">Fine Jewellery</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "text-sm tracking-wide transition-colors relative py-1 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1px] after:bg-gold after:origin-center after:transition-transform",
                pathname === item.href
                  ? "text-ink after:scale-x-100"
                  : "text-ink-soft hover:text-ink after:scale-x-0"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <Link href="/diamonds" aria-label="Search diamonds">
            <Button variant="ghost" size="sm" className="hidden sm:flex" aria-label="Search">
              <Search className="w-5 h-5" />
            </Button>
          </Link>
          <Link
            href="/checkout"
            className="relative p-2 text-ink-soft hover:text-ink transition-colors"
            aria-label={`Cart ${cart.length} items`}
          >
            <ShoppingBag className="w-5 h-5" />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-gold text-white text-[10px] font-medium rounded-full flex items-center justify-center">
                {cart.length > 9 ? "9+" : cart.length}
              </span>
            )}
          </Link>
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Menu"
          >
            <Menu className="w-6 h-6" />
          </Button>
        </div>
      </div>

      <Sheet open={mobileOpen} onClose={() => setMobileOpen(false)} title="Menu" side="right">
        <nav className="flex flex-col gap-2">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="text-left py-3 text-base font-medium text-ink-soft hover:text-ink transition-colors border-b border-line/50"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </Sheet>
    </header>
  );
}
