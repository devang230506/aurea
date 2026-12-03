"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import {
  Calendar,
  ChevronDown,
  Heart,
  HelpCircle,
  Menu,
  Save,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { MEGA_MENU_ITEMS } from "@/lib/emerald-content";
import { BRAND_CONFIG } from "@/lib/brand";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { useCart } from "@/lib/contexts/CartContext";
import { GemModeToggle } from "@/components/motion/GemModeToggle";
import { AnnouncementBar } from "./AnnouncementBar";
import { MegaMenu } from "./MegaMenu";
import { CartDrawer } from "./CartDrawer";

function HeaderFocusBridge({
  onFocusChange,
}: {
  onFocusChange: (focus: boolean, step: number) => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isV2 = pathname === "/design-lab" && searchParams.get("builder") === "v2";
  const stepParam = Number(searchParams.get("step") || "1");
  const safeStep = stepParam === 2 || stepParam === 3 ? stepParam : 1;

  useEffect(() => {
    onFocusChange(isV2, safeStep);
  }, [isV2, safeStep, onFocusChange]);

  return null;
}

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount, drawerOpen, openDrawer, closeDrawer } = useCart();

  const isHome = pathname === "/";
  const [focusMode, setFocusMode] = useState(false);
  const [focusStep, setFocusStep] = useState(1);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedMobileId, setExpandedMobileId] = useState<string | null>(
    null
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [activeMegaId, setActiveMegaId] = useState<string | null>(null);
  const activeMegaIdRef = useRef(activeMegaId);
  activeMegaIdRef.current = activeMegaId;

  const headerRef = useRef<HTMLElement>(null);
  const lastY = useRef(0);
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const y = window.scrollY;
        setIsScrolled(y > 24);
        if (y > 160 && y > lastY.current + 8) {
          setIsHidden(true);
          setActiveMegaId(null);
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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        const openMenuId = activeMegaIdRef.current;
        if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
        if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
        setActiveMegaId(null);
        setSearchOpen(false);
        if (openMenuId) document.getElementById(`nav-${openMenuId}-trigger`)?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    setActiveMegaId(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onOutsidePointer = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setActiveMegaId(null);
    };
    document.addEventListener("pointerdown", onOutsidePointer);
    return () => document.removeEventListener("pointerdown", onOutsidePointer);
  }, []);

  useEffect(() => {
    return () => {
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const cancelTimers = useCallback(() => {
    if (openTimerRef.current) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const handleOpenMega = useCallback(
    (id: string) => {
      cancelTimers();
      openTimerRef.current = window.setTimeout(() => {
        setActiveMegaId(id);
      }, 120);
    },
    [cancelTimers]
  );

  const handleCloseMegaDelayed = useCallback(() => {
    cancelTimers();
    closeTimerRef.current = window.setTimeout(() => {
      setActiveMegaId(null);
      }, 200);
  }, [cancelTimers]);

  const activeMegaItem =
    MEGA_MENU_ITEMS.find((item) => item.id === activeMegaId && item.hasMenu) ?? null;

  const overDarkHero = isHome && !isScrolled && activeMegaId === null;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(q ? `/diamonds?q=${encodeURIComponent(q)}` : "/diamonds");
  };

  return (
    <>
      {activeMegaId && <button type="button" aria-label="Close navigation menu" onClick={() => setActiveMegaId(null)} className="fixed inset-0 z-40 cursor-default bg-theme-emerald/20 backdrop-blur-[1px]" />}
      <Suspense fallback={null}>
        <HeaderFocusBridge
          onFocusChange={useCallback((focus: boolean, step: number) => {
            setFocusMode(focus);
            setFocusStep(step);
          }, [])}
        />
      </Suspense>

      <header
        ref={headerRef}
        onMouseLeave={handleCloseMegaDelayed}
        onBlur={(event) => {
          const openId = activeMegaIdRef.current;
          const next = event.relatedTarget;
          const menu = openId ? document.getElementById(`mega-menu-${openId}`) : null;
          const nextInsideMenu = Boolean(menu && next instanceof Node && menu.contains(next));
          const nextIsTrigger = Boolean(openId && next instanceof Element && next.id === `nav-${openId}-trigger`);
          const leavingMenuGroup = Boolean(openId && event.target instanceof Element && (
            menu?.contains(event.target) || event.target.id === `nav-${openId}-trigger`
          ) && !nextInsideMenu && !nextIsTrigger);
          if (leavingMenuGroup || !event.currentTarget.contains(next as Node | null)) setActiveMegaId(null);
        }}
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-transform duration-300",
          !focusMode && isHidden && !mobileOpen && !searchOpen && activeMegaId === null
            ? "-translate-y-full"
            : "translate-y-0"
        )}
      >
      {!focusMode && <AnnouncementBar />}

      {focusMode ? (
        <div className="bg-theme-surface/95 backdrop-blur-md border-b border-theme-border text-theme-text shadow-sm">
          <div className="max-w-container mx-auto px-4 sm:px-6 min-h-[56px] flex items-center justify-between gap-3">
            <Link
              href="/"
              className="flex items-center gap-2 shrink-0 min-h-[44px]"
              aria-label="AUREA Home — exit focus mode"
            >
              <span className="font-serif text-xl sm:text-2xl font-normal tracking-tight">AUREA</span>
              <span className="hidden md:inline-block text-[10px] tracking-[0.14em] uppercase font-semibold text-theme-accent-text border-l border-theme-border pl-2">
                Focus Studio
              </span>
            </Link>

            <nav aria-label="Builder steps" className="hidden sm:flex items-center gap-1.5 text-xs">
              {[
                { id: 1, label: "1 Setting" },
                { id: 2, label: "2 Diamond" },
                { id: 3, label: "3 Review" },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  disabled={s.id > focusStep}
                  onClick={() =>
                    window.dispatchEvent(new CustomEvent("aurea-builder-v2-goto-step", { detail: s.id }))
                  }
                  className={cn(
                    "min-h-[36px] px-3 rounded-pill font-medium cursor-pointer",
                    focusStep === s.id
                      ? "bg-theme-emerald text-theme-emerald-fg"
                      : s.id < focusStep
                      ? "text-theme-accent-text hover:bg-theme-elevated"
                      : "text-theme-soft cursor-default"
                  )}
                >
                  {s.label}
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  window.dispatchEvent(new CustomEvent("aurea-builder-v2-action", { detail: "save" }))
                }
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-pill border border-theme-border text-xs font-medium text-theme-text hover:border-theme-accent cursor-pointer"
              >
                <Save className="w-3.5 h-3.5 text-theme-accent-text" aria-hidden="true" />
                <span className="hidden sm:inline">Save</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  window.dispatchEvent(new CustomEvent("aurea-builder-v2-action", { detail: "help" }))
                }
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-pill border border-theme-border text-xs font-medium text-theme-text hover:border-theme-accent cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5 text-theme-accent-text" aria-hidden="true" />
                <span className="hidden sm:inline">Not sure?</span>
              </button>
              <button
                type="button"
                onClick={openDrawer}
                aria-label={`Open shopping bag, ${itemCount} items`}
                className="relative min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full hover:text-theme-accent-text transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
                {itemCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-theme-accent text-theme-accent-fg text-[10px] font-semibold flex items-center justify-center tabular-nums">
                    {itemCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : (
      <div
        className={cn(
          "relative transition-colors duration-300 border-b",
          overDarkHero
            ? "bg-theme-emerald/95 backdrop-blur-md border-theme-accent/25 text-theme-emerald-fg"
            : "bg-theme-surface/95 backdrop-blur-md border-theme-border text-theme-text shadow-sm"
        )}
      >
        <div
          className={cn(
            "max-w-container mx-auto px-4 sm:px-6 flex items-center justify-between gap-3 transition-all duration-300",
            isScrolled ? "py-1.5" : "py-2.5"
          )}
        >
          <Link
            href="/"
            onClick={() => setActiveMegaId(null)}
            className="flex items-center gap-2 shrink-0 min-h-[44px]"
            aria-label="AUREA Home"
          >
            <span className="font-serif text-xl sm:text-2xl font-normal tracking-tight">
              {BRAND_CONFIG.name}
            </span>
            <span className="hidden 2xl:inline-block w-px h-4 mx-1 bg-current opacity-20" />
            <span
              className={cn(
                "hidden 2xl:inline-block text-[10px] tracking-[0.16em] uppercase font-sans font-semibold",
                overDarkHero ? "text-theme-champagne-soft" : "text-theme-accent-text"
              )}
            >
              Fine Jewellery
            </span>
          </Link>

          <nav
            id="primary-navigation"
            onKeyDown={(event) => {
              const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("[data-nav-item]"));
              const currentIndex = items.indexOf(document.activeElement as HTMLElement);
              let nextIndex: number | null = null;
              if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % items.length;
              if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + items.length) % items.length;
              if (event.key === "Home") nextIndex = 0;
              if (event.key === "End") nextIndex = items.length - 1;
              if (nextIndex !== null && items.length) {
                event.preventDefault();
                items[nextIndex].focus();
              }
            }}
            className="hidden lg:flex items-center gap-2 xl:gap-3"
            aria-label="Main navigation"
          >
            {MEGA_MENU_ITEMS.map((item) => {
              const active = activeMegaId === item.id;
              return (
                item.hasMenu ? (
                  <button
                    key={item.id}
                    id={`nav-${item.id}-trigger`}
                    type="button"
                    data-nav-item
                    aria-expanded={active}
                    aria-controls={`mega-menu-${item.id}`}
                    onMouseEnter={() => handleOpenMega(item.id)}
                    onKeyDown={(event) => {
                      if (event.key === "ArrowDown") {
                        event.preventDefault();
                        setActiveMegaId(item.id);
                        window.requestAnimationFrame(() => document.getElementById(`mega-menu-${item.id}`)?.querySelector<HTMLElement>("a")?.focus());
                      }
                    }}
                    onClick={() => {
                      cancelTimers();
                      setActiveMegaId(active ? null : item.id);
                    }}
                    className={cn("relative inline-flex items-center gap-1 min-h-[44px] px-1 text-[11px] xl:text-xs font-medium tracking-[0.04em] whitespace-nowrap transition-colors", active ? overDarkHero ? "text-theme-champagne-soft" : "text-theme-accent-text" : overDarkHero ? "text-theme-emerald-fg/95 hover:text-theme-champagne-soft" : "text-theme-soft hover:text-theme-text")}
                  >
                    {item.label}<ChevronDown className={cn("h-3 w-3 transition-transform", active && "rotate-180")} aria-hidden="true" />
                    <span aria-hidden="true" className={cn("absolute bottom-1.5 left-0 right-0 h-[1.5px] bg-theme-accent origin-left transition-transform duration-200", active ? "scale-x-100" : "scale-x-0")} />
                  </button>
                ) : (
                  <Link key={item.id} href={item.href} data-nav-item onFocus={() => setActiveMegaId(null)} className={cn("relative inline-flex items-center min-h-[44px] px-1 text-[11px] xl:text-xs font-medium tracking-[0.04em] whitespace-nowrap transition-colors", overDarkHero ? "text-theme-emerald-fg/95 hover:text-theme-champagne-soft" : "text-theme-soft hover:text-theme-text")}>
                    {item.label}
                  </Link>
                )
              );
            })}
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
            <Link
              href="/#showroom"
              className={cn(
                "hidden xl:inline-flex items-center gap-1.5 mr-1 px-3.5 py-2 rounded-pill border text-[11px] font-medium tracking-[0.04em] transition-colors whitespace-nowrap min-h-[44px]",
                overDarkHero
                  ? "border-theme-accent/60 text-theme-emerald-fg hover:bg-theme-accent hover:text-theme-accent-fg"
                  : "border-theme-border text-theme-text hover:border-theme-accent hover:text-theme-accent-text"
              )}
            >
              <Calendar className={cn("w-3.5 h-3.5", overDarkHero ? "text-theme-accent" : "text-theme-accent-text")} aria-hidden="true" />
              Book appointment
            </Link>

            {searchOpen ? (
              <form onSubmit={handleSearchSubmit} className="hidden sm:flex items-center gap-1">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search GIA, Oval, Solitaire..."
                  aria-label="Search diamonds and jewelry"
                  autoFocus
                  className="w-44 px-3 py-1.5 text-xs rounded-btn border border-theme-border bg-theme-bg text-theme-text placeholder:text-theme-muted focus:border-theme-accent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="p-2 hover:text-theme-accent"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                className="hidden sm:flex min-h-[44px] min-w-[44px] text-current hover:text-theme-accent"
                onClick={() => setSearchOpen(true)}
                aria-label="Open search"
              >
                <Search className="w-4 h-4" />
              </Button>
            )}

            <Link
              href="/design-lab"
              className="hidden md:inline-flex items-center justify-center min-h-[44px] min-w-[44px] hover:text-theme-accent transition-colors"
              aria-label="Saved designs and Design Lab"
            >
              <Heart className="w-4 h-4" />
            </Link>

            <GemModeToggle />

            <Link
              href="/#newsletter"
              className="hidden sm:inline-flex items-center justify-center min-h-[44px] min-w-[44px] hover:text-theme-accent transition-colors"
              aria-label="Private client account and offers"
            >
              <User className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              className="relative inline-flex items-center justify-center min-h-[44px] min-w-[44px] hover:text-theme-accent transition-colors"
              aria-label={`Open bag (${itemCount} items)`}
            >
              <ShoppingBag className="w-4 h-4" />
              {itemCount > 0 && (
                <span className="absolute top-1.5 right-1 w-4 h-4 bg-theme-accent text-theme-accent-fg text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums">
                  {itemCount > 9 ? "9+" : itemCount}
                </span>
              )}
            </button>

            <Button
              variant="ghost"
              size="sm"
              className="lg:hidden min-h-[44px] min-w-[44px] text-current"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <MegaMenu
          item={activeMegaItem}
          onMouseEnter={cancelTimers}
          onMouseLeave={handleCloseMegaDelayed}
          onClose={() => setActiveMegaId(null)}
        />
      </div>
      )}
    </header>

      <CartDrawer open={drawerOpen} onClose={closeDrawer} />

      <Sheet
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        title="AUREA Menu"
        side="right"
      >
        <form onSubmit={handleSearchSubmit} className="mb-5">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search diamonds, shapes, rings..."
            aria-label="Search diamonds"
            className="w-full px-3 py-2.5 text-sm rounded-btn border border-theme-border bg-theme-surface text-theme-text placeholder:text-theme-muted focus:border-theme-accent focus:outline-none"
          />
        </form>

        <nav className="flex flex-col divide-y divide-theme-border/60" aria-label="Mobile navigation">
          {MEGA_MENU_ITEMS.map((item) => {
            const expanded = expandedMobileId === item.id;
            if (!item.hasMenu) {
              return <Link key={item.id} href={item.href} onClick={() => setMobileOpen(false)} className="flex min-h-[48px] items-center py-2 text-sm font-medium text-theme-text hover:text-theme-accent">{item.label}</Link>;
            }
            return (
              <div key={item.id} className="py-1">
                <button
                  id={`mobile-nav-${item.id}-trigger`}
                  type="button"
                  onClick={() =>
                    setExpandedMobileId(expanded ? null : item.id)
                  }
                  aria-expanded={expanded}
                  className="w-full min-h-[44px] flex items-center justify-between py-2.5 text-left text-sm font-medium text-theme-text hover:text-theme-accent transition-colors"
                >
                  <span>{item.label}</span>
                  <ChevronDown
                    className={cn(
                      "w-4 h-4 text-theme-muted transition-transform duration-200",
                      expanded && "rotate-180 text-theme-accent"
                    )}
                    aria-hidden="true"
                  />
                </button>
                {expanded && (
                  <div className="pb-3 pl-2 space-y-3">
                    {item.columns.map((col) => (
                      <div key={col.heading} className="space-y-1">
                        <p className="text-[10px] uppercase tracking-[0.12em] font-semibold text-theme-accent">
                          {col.heading}
                        </p>
                        <ul className="space-y-1">
                          {col.links.map((link) => (
                            <li key={link.label}>
                              <Link
                                href={link.href}
                                onClick={() => setMobileOpen(false)}
                                className="flex min-h-[44px] items-center py-2 text-sm text-theme-soft hover:text-theme-text"
                              >
                                {link.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="mt-6 pt-5 border-t border-theme-border space-y-2.5">
          <Link
            href="/#showroom"
            onClick={() => setMobileOpen(false)}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-btn bg-theme-emerald text-theme-emerald-fg text-xs font-medium uppercase tracking-[0.1em]"
          >
            <Calendar className="w-4 h-4 text-theme-accent" aria-hidden="true" />
            Book Appointment
          </Link>
          <Link
            href="/design-lab"
            onClick={() => setMobileOpen(false)}
            className="w-full min-h-[44px] inline-flex items-center justify-center rounded-btn border border-theme-border text-xs font-medium uppercase tracking-[0.1em] text-theme-text"
          >
            Open 3D Design Lab
          </Link>
        </div>
      </Sheet>
    </>
  );
}
