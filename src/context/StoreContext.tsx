"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { Product } from "@/data/products";

export interface CartItem {
  product: Product;
  size: string;
  color: string;
  colorHex: string;
  quantity: number;
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[];
  currency: "BDT" | "USD";
  setCurrency: (c: "BDT" | "USD") => void;
  formatPrice: (bdt: number, usd: number) => string;
  addToCart: (
    product: Product,
    options?: { size?: string; color?: string; colorHex?: string; quantity?: number }
  ) => void;
  updateQuantity: (productId: string, size: string, color: string, delta: number) => void;
  removeFromCart: (productId: string, size: string, color: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  cartCount: number;
  hydrated: boolean;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const DEFAULT_CART: CartItem[] = [];

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [currency, setCurrency] = useState<"BDT" | "USD">("BDT");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Hydration from localStorage is intentionally a one-time sync in an effect.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("han_cart");
      const savedWishlist = localStorage.getItem("han_wishlist");
      const savedCurrency = localStorage.getItem("han_currency");
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          setCart(parsed);
        } else {
          setCart(DEFAULT_CART);
        }
      } else {
        setCart(DEFAULT_CART);
      }
      if (savedWishlist) {
        const parsedW = JSON.parse(savedWishlist);
        if (Array.isArray(parsedW)) setWishlist(parsedW);
      }
      if (savedCurrency === "BDT" || savedCurrency === "USD") {
        setCurrency(savedCurrency);
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("han_cart", JSON.stringify(cart));
      localStorage.setItem("han_wishlist", JSON.stringify(wishlist));
      localStorage.setItem("han_currency", currency);
    } catch {
      // ignore
    }
  }, [cart, wishlist, currency, hydrated]);

  const formatPrice = (bdt: number, usd: number) => {
    if (currency === "USD") {
      return `$${usd.toFixed(2)}`;
    }
    return `৳ ${bdt.toLocaleString("en-IN")}`;
  };

  const addToCart = (
    product: Product,
    options?: { size?: string; color?: string; colorHex?: string; quantity?: number }
  ) => {
    const size = options?.size || product.sizes[0] || "One Size";
    const colorObj = product.colors[0] || { name: "Natural", hex: "#DDD3C2" };
    const color = options?.color || colorObj.name;
    const colorHex = options?.colorHex || colorObj.hex;
    const qty = options?.quantity || 1;

    setCart((prev) => {
      const existing = prev.find(
        (item) =>
          item.product.id === product.id &&
          item.size === size &&
          item.color === color
      );
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id &&
          item.size === size &&
          item.color === color
            ? { ...item, quantity: item.quantity + qty }
            : item
        );
      }
      return [...prev, { product, size, color, colorHex, quantity: qty }];
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (
    productId: string,
    size: string,
    color: string,
    delta: number
  ) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId &&
          item.size === size &&
          item.color === color
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId: string, size: string, color: string) => {
    setCart((prev) =>
      prev.filter(
        (item) =>
          !(
            item.product.id === productId &&
            item.size === size &&
            item.color === color
          )
      )
    );
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const isWishlisted = (productId: string) => wishlist.includes(productId);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        currency,
        setCurrency,
        formatPrice,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isWishlisted,
        cartCount,
        hydrated,
        isCartOpen,
        setIsCartOpen,
        isSearchOpen,
        setIsSearchOpen,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used within StoreProvider");
  }
  return ctx;
}
