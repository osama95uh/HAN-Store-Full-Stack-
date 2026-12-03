"use client";

import React from "react";
import Link from "next/link";
import { Heart, ShoppingBag, ShoppingCart } from "lucide-react";
import { Product } from "@/data/products";
import { useStore } from "@/context/StoreContext";

export function ProductCard({
  product,
  variant = "compact",
}: {
  product: Product;
  variant?: "featured" | "compact";
}) {
  const { addToCart, toggleWishlist, isWishlisted, formatPrice } = useStore();
  const wishlisted = isWishlisted(product.id);

  return (
    <div className="group flex flex-col rounded-2xl bg-[#FAF6F0] p-2.5 sm:p-3 border border-[#E5D9C8]/80 shadow-[0_6px_20px_-8px_rgba(61,43,31,0.12)] transition-transform duration-200 hover:-translate-y-0.5">
      {/* Image Container */}
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#EFE7DC]">
        <Link href={`/shop/${product.slug}`} className="block h-full w-full">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover scale-[1.04] transition-transform duration-500 group-hover:scale-110"
          />
        </Link>

        {/* Badge (New / Best Seller) */}
        {product.badge && (
          <span className="absolute left-1.5 top-1.5 rounded-full bg-[#FAF6F0] px-3.5 py-1 text-[10px] font-semibold text-[#2C221E] shadow-sm border border-[#E5D9C8]">
            {product.badge}
          </span>
        )}

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute right-1.5 top-1.5 flex h-9 w-9 items-center justify-center rounded-full shadow-sm border transition-colors ${
            wishlisted
              ? "bg-[#A65E3E] border-[#A65E3E] text-white"
              : "bg-[#FAF6F0] border-[#E5D9C8] text-[#4E4039] hover:bg-[#A65E3E] hover:border-[#A65E3E] hover:text-white"
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${wishlisted ? "fill-current" : ""}`} />
        </button>
      </div>

      {/* Info */}
      <div className="mt-2.5 flex flex-1 flex-col justify-between px-0.5">
        <Link href={`/shop/${product.slug}`} className="min-h-[2.4rem] flex items-start">
          <h3 className="text-[13px] sm:text-sm font-medium text-[#2C221E] leading-snug line-clamp-2 group-hover:text-[#A65E3E] transition-colors">
            {product.name}
          </h3>
        </Link>

        {variant === "featured" ? (
          <div className="mt-1.5 space-y-2.5">
            <p className="text-sm font-semibold text-[#2C221E]">
              {formatPrice(product.priceBDT, product.priceUSD)}
            </p>
            <button
              type="button"
              onClick={() => addToCart(product)}
              className="flex w-full items-center justify-center gap-1.5 rounded-md btn-terracotta py-2 text-xs font-medium"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              Add to Cart
            </button>
          </div>
        ) : (
          <div className="mt-auto pt-2 flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-[#2C221E]">
              {formatPrice(product.priceBDT, product.priceUSD)}
            </p>
            <button
              type="button"
              onClick={() => addToCart(product)}
              aria-label={`Add ${product.name} to bag`}
              className="flex h-8 w-8 items-center justify-center rounded-lg sm:rounded-full bg-[#3D2B1F] sm:bg-[#A65E3E] text-white hover:bg-[#8F4E31] transition-colors shrink-0"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
