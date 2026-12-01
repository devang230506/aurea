"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { useCart } from "@/lib/contexts/CartContext";
import { AmbientSoundToggle } from "@/components/motion/AmbientSoundToggle";
import { GemModeToggle } from "@/components/motion/GemModeToggle";
import { CartDrawer } from "./CartDrawer";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/diamonds", label: "Diamonds" },
  { href: "/design-lab", label: "Design Lab" },
  { href: "/product/solitaire-ring", label: "360° Studio" },
  { href: "/#popular-styles", label: "Popular Styles" },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount, drawerOpen, openDrawer, closeDrawer } = useCart();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const y = window.scrollY;
        setIsScrolled(y > 24);
        if (y > 140 && y > lastY.current + 8) {
          setIsHidden(true);
        } else if (y < lastY.current - 8 || y <= 80) {
          setIsHidden(false);
        }
        lastY.current = y;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    router.push(q ? `/diamonds?q=${encodeURIComponent(q)}` : "/diamonds");
  };

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isHidden && !mobileOpen && !searchOpen ? "-translate-y-full" : "translate-y-0",
        isScrolled
          ? "bg-theme-overlay backdrop-blur-md border-b border-theme-border shadow-sm"
          : "bg-transparent border-b border-transparent"
      )}
    >
      <div
        className={cn(
          "max-w-container mx-auto px-6 flex items-center justify-between gap-4 transition-all duration-300",
          isScrolled ? "py-2.5" : "py-4"
        )}
      >
        <Link href="/" className="flex items-center gap-2 shrink-0" aria-label="AUREA Home">
          <span className="font-serif text-xl md:text-2xl font-medium tracking-tight text-theme-text">
            AUREA
          </span>
          <span className="hidden sm:inline-block w-px h-4 mx-1 bg-theme-border" />
          <span className="text-fluid-label tracking-[0.12em] uppercase font-sans font-medium text-theme-accent">
            Fine Jewellery
          </span>
        </Link>

        {/* Nav Links with Animated Underline + Hover Swap-Text */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative py-1 text-fluid-label uppercase tracking-[0.12em] font-medium transition-colors overflow-hidden",
                  active
                    ? "text-theme-accent font-medium"
                    : "text-theme-soft hover:text-theme-text"
                )}
              >
                <span className="block transition-transform duration-300 group-hover:-translate-y-full">
                  {item.label}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1 block translate-y-full transition-transform duration-300 group-hover:translate-y-0 text-theme-accent"
                >
                  {item.label}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute bottom-0 left-0 right-0 h-[1px] bg-theme-accent origin-left transition-transform duration-300",
                    active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  )}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          {searchOpen ? (
            <form onSubmit={handleSearchSubmit} className="hidden sm:flex items-center gap-1.5">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search GIA, Oval, Solitaire..."
                aria-label="Search diamonds and jewelry"
                autoFocus
                className="w-52 px-3 py-1.5 text-xs rounded-btn border border-theme-border bg-theme-surface text-theme-text placeholder:text-theme-muted focus:border-theme-accent focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="p-2 text-theme-soft hover:text-theme-text"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="hidden sm:flex min-h-[44px] min-w-[44px] text-theme-soft hover:text-theme-text hover:bg-theme-elevated"
              onClick={() => setSearchOpen(true)}
              aria-label="Open search"
            >
              <Search className="w-5 h-5" />
            </Button>
          )}

          <AmbientSoundToggle />
          <GemModeToggle />

          <Link
            href="/#newsletter"
            className="hidden sm:inline-flex items-center justify-center min-h-[44px] min-w-[44px] text-theme-soft hover:text-theme-text transition-colors"
            aria-label="Account and member offers"
          >
            <User className="w-5 h-5" />
          </Link>

          <button
            type="button"
            onClick={openDrawer}
            className="relative inline-flex items-center justify-center min-h-[44px] min-w-[44px] text-theme-soft hover:text-theme-text transition-colors"
            aria-label={`Open bag (${itemCount} items)`}
          >
            <ShoppingBag className="w-5 h-5" />
            {itemCount > 0 && (
              <span className="absolute top-1 right-1 w-5 h-5 bg-theme-accent text-theme-accent-fg text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums">
                {itemCount > 9 ? "9+" : itemCount}
              </span>
            )}
          </button>

          <Button
            variant="ghost"
            size="sm"
            className="lg:hidden min-h-[44px] min-w-[44px] text-theme-text hover:bg-theme-elevated"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu className="w-6 h-6" />
          </Button>
        </div>
      </div>

      <CartDrawer open={drawerOpen} onClose={closeDrawer} />

      <Sheet open={mobileOpen} onClose={() => setMobileOpen(false)} title="Menu" side="right">
        <form onSubmit={handleSearchSubmit} className="mb-5">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search diamonds, shapes, rings..."
            aria-label="Search diamonds"
            className="w-full px-3 py-2.5 text-sm rounded-btn border border-line bg-bg text-ink focus:border-gold focus:outline-none"
          />
        </form>
        <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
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
