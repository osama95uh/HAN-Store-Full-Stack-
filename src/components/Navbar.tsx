"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
  Minus,
  Plus,
  Trash2,
  Heart,
  ArrowRight,
} from "lucide-react";
import { HNLogo } from "./BrandMark";
import { useStore } from "@/context/StoreContext";
import { useStoreProducts } from "@/hooks/useStoreProducts";

const NAV_LINKS = [
  { label: "HOME", href: "/" },
  { label: "SHOP", href: "/shop" },
  { label: "OUR STORY", href: "/our-story" },
  { label: "COLLECTIONS", href: "/collections" },
  { label: "CONTACT", href: "/contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    cart,
    cartCount,
    hydrated,
    isCartOpen,
    setIsCartOpen,
    isSearchOpen,
    setIsSearchOpen,
    updateQuantity,
    removeFromCart,
    formatPrice,
    currency,
    setCurrency,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { products } = useStoreProducts();

  const isHome = pathname === "/";

  const filteredSearch = searchQuery.trim()
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : products.slice(0, 4);

  const cartSubtotalBDT = cart.reduce(
    (sum, item) => sum + item.product.priceBDT * item.quantity,
    0
  );
  const cartSubtotalUSD = cart.reduce(
    (sum, item) => sum + item.product.priceUSD * item.quantity,
    0
  );

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-colors ${
          isHome ? "glass-nav-hero" : "glass-nav"
        }`}
      >
        <div className="mx-auto flex h-16 md:h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
          {/* Left: Mobile hamburger OR Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-1.5 text-[#2C221E] hover:text-[#A65E3E]"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5 stroke-[1.6]" />
            </button>
            <Link href="/" aria-label="Hook & Needles Home">
              <HNLogo showSubtitle={!isHome} />
            </Link>
          </div>

          {/* Center Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7 lg:gap-9">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-[12px] tracking-[0.16em] uppercase transition-colors ${
                    active
                      ? "font-semibold text-[#2C221E] border-b border-[#2C221E] pb-0.5"
                      : "font-normal text-[#4E4039] hover:text-[#A65E3E]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Utility Icons */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setCurrency(currency === "BDT" ? "USD" : "BDT")}
              className="hidden sm:inline-flex items-center rounded-full border border-[#D8CBB8] bg-[#FAF6F0]/80 px-2.5 py-0.5 text-[11px] font-medium text-[#5B4B42] hover:border-[#A65E3E]"
              title="Switch Currency"
            >
              {currency === "BDT" ? "৳ BDT" : "$ USD"}
            </button>

            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="p-1.5 text-[#2C221E] hover:text-[#A65E3E] transition-colors"
              aria-label="Search products"
            >
              <Search className="h-[19px] w-[19px] stroke-[1.5]" />
            </button>

            <Link
              href="/wishlist"
              className="hidden sm:inline-flex p-1.5 text-[#2C221E] hover:text-[#A65E3E] transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="h-[19px] w-[19px] stroke-[1.5]" />
            </Link>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative p-1.5 text-[#2C221E] hover:text-[#A65E3E] transition-colors"
              aria-label="Shopping Bag"
            >
              <ShoppingBag className="h-[19px] w-[19px] stroke-[1.5]" />
              {hydrated && cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#A65E3E] px-1 text-[10px] font-semibold text-white">
                  {cartCount}
                </span>
              )}
            </button>

            <Link
              href="/account"
              className="p-1.5 text-[#2C221E] hover:text-[#A65E3E] transition-colors"
              aria-label="Account"
            >
              <User className="h-[19px] w-[19px] stroke-[1.5]" />
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-[#2C221E]/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[82vw] flex-col bg-[#FAF6F0] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5D9C8] pb-4">
              <HNLogo showSubtitle />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-[#5B4B42]"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-6 flex flex-col gap-4">
              {NAV_LINKS.map((link) => {
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`text-sm tracking-[0.16em] uppercase py-1.5 ${
                      active
                        ? "font-semibold text-[#A65E3E]"
                        : "text-[#2C221E]"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                href="/wishlist"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm tracking-[0.16em] uppercase py-1.5 text-[#2C221E]"
              >
                WISHLIST
              </Link>
              <Link
                href="/checkout"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm tracking-[0.16em] uppercase py-1.5 text-[#2C221E]"
              >
                CHECKOUT
              </Link>
            </nav>
            <div className="mt-auto border-t border-[#E5D9C8] pt-4 flex items-center justify-between">
              <span className="text-xs text-[#6E5D53]">Currency</span>
              <button
                type="button"
                onClick={() => setCurrency(currency === "BDT" ? "USD" : "BDT")}
                className="rounded-full border border-[#D8CBB8] bg-[#EFE7DC] px-3 py-1 text-xs font-medium text-[#2C221E]"
              >
                {currency === "BDT" ? "৳ BDT" : "$ USD"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search Modal */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-[#2C221E]/45 backdrop-blur-xs pt-20 px-4">
          <div className="w-full max-w-xl rounded-2xl bg-[#FAF6F0] p-5 shadow-2xl border border-[#E2D6C6]">
            <div className="flex items-center gap-3 border-b border-[#E2D6C6] pb-3">
              <Search className="h-5 w-5 text-[#6E5D53]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sweaters, mufflers, beanies, shawls..."
                className="w-full bg-transparent text-sm text-[#2C221E] placeholder-[#9B8B7E] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="p-1 text-[#6E5D53] hover:text-[#2C221E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5 max-h-80 overflow-y-auto">
              {filteredSearch.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => {
                    setIsSearchOpen(false);
                    router.push(`/shop/${product.slug}`);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-[#EFE7DC] transition-colors"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-12 w-12 rounded-lg object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#2C221E] truncate">
                      {product.name}
                    </p>
                    <p className="text-xs text-[#6E5D53]">{product.category}</p>
                  </div>
                  <span className="text-sm font-medium text-[#A65E3E]">
                    {formatPrice(product.priceBDT, product.priceUSD)}
                  </span>
                </button>
              ))}
              {filteredSearch.length === 0 && (
                <p className="py-6 text-center text-sm text-[#6E5D53]">
                  No handmade pieces found for &ldquo;{searchQuery}&rdquo;.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Slide-over Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-[#2C221E]/40 backdrop-blur-xs"
            onClick={() => setIsCartOpen(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF6F0] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5D9C8] px-6 py-4">
              <h2 className="font-serif text-xl font-medium text-[#2C221E]">
                Your Bag ({cartCount})
              </h2>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="p-1 text-[#6E5D53] hover:text-[#2C221E]"
                aria-label="Close bag"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <ShoppingBag className="h-10 w-10 text-[#B7A392] mb-3 stroke-[1.3]" />
                  <p className="font-serif text-lg text-[#2C221E]">
                    Your bag is empty
                  </p>
                  <p className="mt-1 text-xs text-[#6E5D53]">
                    Discover hand-woven pieces crafted with care.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setIsCartOpen(false)}
                    className="mt-5 rounded-full btn-terracotta px-6 py-2.5 text-xs font-medium uppercase tracking-wider"
                  >
                    Explore Shop
                  </Link>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={`${item.product.id}-${item.size}-${item.color}`}
                    className="flex gap-3.5 rounded-2xl bg-[#EFE7DC]/65 p-3 border border-[#E5D9C8]"
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="h-20 w-20 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/shop/${item.product.slug}`}
                            onClick={() => setIsCartOpen(false)}
                            className="text-sm font-medium text-[#2C221E] hover:text-[#A65E3E] line-clamp-1"
                          >
                            {item.product.name}
                          </Link>
                          <p className="mt-0.5 text-xs text-[#6E5D53]">
                            Size: {item.size} · Color: {item.color}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            removeFromCart(
                              item.product.id,
                              item.size,
                              item.color
                            )
                          }
                          className="text-[#8E7C70] hover:text-[#A65E3E]"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center gap-2 rounded-full border border-[#D8CBB8] bg-[#FAF6F0] px-2 py-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.size,
                                item.color,
                                -1
                              )
                            }
                            className="p-0.5 text-[#5B4B42] hover:text-[#2C221E]"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="text-xs font-medium w-4 text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.size,
                                item.color,
                                1
                              )
                            }
                            className="p-0.5 text-[#5B4B42] hover:text-[#2C221E]"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-[#2C221E]">
                          {formatPrice(
                            item.product.priceBDT * item.quantity,
                            item.product.priceUSD * item.quantity
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-[#E5D9C8] bg-[#F5EFE6] p-6 space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#6E5D53]">Subtotal</span>
                  <span className="font-semibold text-[#2C221E]">
                    {formatPrice(cartSubtotalBDT, cartSubtotalUSD)}
                  </span>
                </div>
                <Link
                  href="/checkout"
                  onClick={() => setIsCartOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-full btn-espresso py-3 text-sm font-medium shadow-md"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
