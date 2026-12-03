"use client";

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import type { OrderItem, Product } from "@/db/schema";

type CartItem = OrderItem & { key: string };
type StoreContextType = {
  cart: CartItem[]; count: number; cartOpen: boolean; setCartOpen: (open: boolean) => void;
  searchOpen: boolean; setSearchOpen: (open: boolean) => void;
  addItem: (product: Product, size: string, color: string, quantity?: number, open?: boolean) => void;
  updateQuantity: (key: string, quantity: number) => void; removeItem: (key: string) => void; clearCart: () => void;
  wishlist: string[]; toggleWishlist: (id: string) => void;
  toast: (message: string) => void; ready: boolean;
};
const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [notification, setNotification] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("aurev-cart") || "[]");
      const savedWishlist = JSON.parse(localStorage.getItem("aurev-wishlist") || "[]");
      if (Array.isArray(saved)) setCart(saved.filter((item) => item && typeof item.key === "string" && typeof item.productId === "string" && Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 10));
      if (Array.isArray(savedWishlist)) setWishlist(savedWishlist.filter((id) => typeof id === "string"));
    } catch { /* A fresh bag is used if local storage is unavailable. */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem("aurev-cart", JSON.stringify(cart));
      localStorage.setItem("aurev-wishlist", JSON.stringify(wishlist));
    } catch { /* Shopping remains available without local storage. */ }
  }, [cart, wishlist, ready]);

  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(() => setNotification(""), 3200);
    return () => clearTimeout(timer);
  }, [notification]);

  const toast = useCallback((message: string) => setNotification(message), []);
  const addItem = (product: Product, size: string, color: string, quantity = 1, open = true) => {
    const key = `${product.id}-${size}-${color}`;
    const image = product.colors.find((variant) => variant.name === color)?.image || product.image;
    setCart((current) => {
      const existing = current.find((item) => item.key === key);
      if (existing) return current.map((item) => item.key === key ? { ...item, quantity: Math.min(10, item.quantity + quantity) } : item);
      return [...current, { key, productId: product.id, name: product.name, image, size, color, quantity: Math.min(10, quantity) }];
    });
    if (open) setCartOpen(true);
  };
  const toggleWishlist = (id: string) => {
    setWishlist((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  };

  return <StoreContext.Provider value={{
    cart, count: cart.reduce((sum, item) => sum + item.quantity, 0), cartOpen, setCartOpen,
    searchOpen, setSearchOpen, addItem,
    updateQuantity: (key, quantity) => setCart((current) => current.map((item) => item.key === key ? { ...item, quantity: Math.max(1, Math.min(10, quantity)) } : item)),
    removeItem: (key) => setCart((current) => current.filter((item) => item.key !== key)),
    clearCart: () => setCart([]), wishlist, toggleWishlist, toast, ready,
  }}>
    {children}
    <div className={`toast ${notification ? "visible" : ""}`} role="status">{notification}</div>
  </StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("StoreProvider is required");
  return context;
}
