"use client";

import type { ReactNode } from "react";
import { CartProvider } from "@/lib/contexts/CartContext";
import { ThemeProvider } from "@/lib/contexts/ThemeContext";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <CartProvider>{children}</CartProvider>
    </ThemeProvider>
  );
}
