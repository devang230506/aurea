"use client";
import { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { Diamond } from "@/lib/data";

interface CartItem { id: string; diamond: Diamond; ring?: any; }

const CartContext = createContext<{ cart: CartItem[]; add: (item: CartItem) => void; remove: (id: string) => void; clear: () => void } | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
    const [cart, setCart] = useState<CartItem[]>([]);
    useEffect(() => { const saved = localStorage.getItem("aurea_cart"); if (saved) setCart(JSON.parse(saved)); }, []);
    useEffect(() => { localStorage.setItem("aurea_cart", JSON.stringify(cart)); }, [cart]);

    const add = (item: CartItem) => setCart(c => [...c, item]);
    const remove = (id: string) => setCart(c => c.filter(i => i.id !== id));
    const clear = () => setCart([]);

    return <CartContext.Provider value={{ cart, add, remove, clear }}>{children}</CartContext.Provider>;
}

export function useCart() { const ctx = useContext(CartContext); if (!ctx) throw new Error("useCart must be used within CartProvider"); return ctx; }