"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, ReactNode } from "react";
import { Diamond } from "@/lib/data";

export interface CartRingMeta {
  config?: unknown;
  model?: { id?: string; name?: string; image?: string };
  variant?: { id?: string; name?: string };
  metal?: string | { name?: string };
  ringSize?: string | null;
  price?: number;
  ringPrice?: number;
}

export interface CartItem {
  id: string;
  sku?: string;
  type?: "custom-ring" | "diamond";
  title?: string;
  subtitle?: string;
  image?: string;
  quantity?: number;
  unitPrice?: number;
  settingPrice?: number;
  diamondPrice?: number;
  shipByDate?: string;
  diamond: Diamond;
  ring?: CartRingMeta;
}

interface CartContextValue {
  cart: CartItem[];
  itemCount: number;
  subtotal: number;
  isHydrated: boolean;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  add: (item: CartItem) => void;
  updateQuantity: (id: string, quantity: number) => void;
  remove: (id: string) => void;
  clear: () => void;
}

const CART_STORAGE_KEY = "aurea_cart";
const CartContext = createContext<CartContextValue | null>(null);

export function getCartItemUnitPrice(item: CartItem): number {
  if (typeof item.unitPrice === "number" && Number.isFinite(item.unitPrice)) {
    return item.unitPrice;
  }
  const ringCost = item.ring?.price ?? item.ring?.ringPrice ?? 0;
  return (item.diamond?.price ?? 0) + ringCost;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const hydratedRef = useRef(false);

  // Hydrate from localStorage ONCE before allowing writes back
  useEffect(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setCart(parsed);
        }
      }
    } catch {
      // ignore corrupted storage
    } finally {
      hydratedRef.current = true;
      setIsHydrated(true);
    }
  }, []);

  // Only persist after initial hydration so mount never wipes existing cart
  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore quota errors
    }
  }, [cart]);

  const add = useCallback((item: CartItem) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex((x) => x.id === item.id);
      if (existingIdx >= 0) {
        const updated = [...prev];
        const currentQty = updated[existingIdx].quantity ?? 1;
        updated[existingIdx] = {
          ...item,
          quantity: Math.min(10, currentQty + (item.quantity ?? 1)),
        };
        return updated;
      }
      return [...prev, { ...item, quantity: item.quantity ?? 1 }];
    });
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    const clamped = Math.max(0, Math.min(10, Math.floor(quantity)));
    setCart((prev) => {
      if (clamped === 0) return prev.filter((i) => i.id !== id);
      return prev.map((i) => (i.id === id ? { ...i, quantity: clamped } : i));
    });
  }, []);

  const remove = useCallback((id: string) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const clear = useCallback(() => setCart([]), []);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const itemCount = cart.reduce((sum, i) => sum + (i.quantity ?? 1), 0);
  const subtotal = cart.reduce((sum, i) => sum + getCartItemUnitPrice(i) * (i.quantity ?? 1), 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        itemCount,
        subtotal,
        isHydrated,
        drawerOpen,
        openDrawer,
        closeDrawer,
        add,
        updateQuantity,
        remove,
        clear,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
