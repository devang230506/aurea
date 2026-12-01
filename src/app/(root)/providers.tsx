"use client";
import type { ReactNode } from "react";
import { CartProvider } from "@/lib/contexts/CartContext";

export function Providers({ children }: { children: ReactNode }) {
  return <CartProvider>{children}</CartProvider>;
}
