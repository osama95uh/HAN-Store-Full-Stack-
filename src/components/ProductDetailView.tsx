"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Star, Truck, X } from "lucide-react";
import { Product } from "@/data/products";
import { useStore } from "@/context/StoreContext";
import { BotanicalCorner } from "@/components/BrandMark";

export function ProductDetailView({ product }: { product: Product & { stock?: number } }) {
  const { addToCart, toggleWishlist, isWishlisted, formatPrice } = useStore();
  const gallery = product.gallery?.length
    ? [product.image, ...product.gallery.filter((g) => g !== product.image)].slice(0, 5)
    : [product.image];

  const [activeImage, setActiveImage] = useState(gallery[0]);
  const [selectedColor, setSelectedColor] = useState(
    product.colors?.[0] ?? { name: "Natural", hex: "#DDD3C2" }
  );
  const [selectedSize, setSelectedSize] = useState(
    product.sizes.includes("M") ? "M" : product.sizes[0] || "One Size"
  );
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const outOfStock = typeof product.stock === "number" && product.stock <= 0;

  const wishlisted = isWishlisted(product.id);

  return (
    <div className="relative overflow-hidden bg-[#F5EFE6] min-h-[82vh] py-6 sm:py-10">
      <BotanicalCorner position="top-left" />
      <BotanicalCorner position="top-right" />
      <BotanicalCorner position="bottom-left" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">
        {/* Mobile Breadcrumb */}
        <nav className="mb-4 text-xs text-[#6E5D53] lg:hidden">
          <Link href="/shop" className="hover:text-[#A65E3E]">
            Shop
          </Link>{" "}
          &gt;{" "}
          <Link href="/collections" className="hover:text-[#A65E3E]">
            {product.collectionGroup}
          </Link>{" "}
          &gt; <span className="text-[#2C221E]">{product.category}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Gallery (Desktop vertical thumbnails + main framed image) */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4 items-center sm:items-start">
            {/* Thumbnails */}
            <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-visible pb-1 sm:pb-0 no-scrollbar">
              {gallery.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  aria-label={`View photo ${i + 1}`}
                  className={`h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-[#FAF6F0] p-1 transition-all ${
                    activeImage === img
                      ? "border-[#5B402D] shadow-sm"
                      : "border-white/70 opacity-80 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} photo ${i + 1}`}
                    className="h-full w-full rounded-lg object-cover"
                  />
                </button>
              ))}
            </div>

            {/* Main Framed Image */}
            <div className="w-full flex-1 rounded-2xl bg-white/75 p-3 shadow-[0_14px_34px_-12px_rgba(61,43,31,0.18)] border border-white/90">
              <div className="aspect-square w-full overflow-hidden rounded-xl bg-[#EFE7DC]">
                <img
                  src={activeImage}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Right: Product Info Card */}
          <div className="lg:col-span-5 glass-card rounded-3xl p-6 sm:p-8">
            <nav className="hidden lg:block mb-3 text-xs text-[#6E5D53]">
              <Link href="/shop" className="hover:text-[#A65E3E]">
                Shop
              </Link>{" "}
              &gt;{" "}
              <Link href="/collections" className="hover:text-[#A65E3E]">
                {product.collectionGroup}
              </Link>{" "}
              &gt; <span className="text-[#2C221E]">{product.category}</span>
            </nav>

            {/* Brand & Rating */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B4B42]">
              <span className="font-medium">H&amp;N (Handmade &amp; Natural)</span>
              <span className="inline-flex items-center gap-0.5 text-[#3D2B1F]">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                ))}
              </span>
              <span className="text-[#6E5D53]">({product.reviewsCount} reviews)</span>
            </div>

            {/* Title & Subtitle */}
            <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-normal text-[#2C221E] leading-[1.12]">
              {product.name}
            </h1>
            <p className="mt-2 text-sm italic text-[#5B4B42]">
              {product.subtitle}
            </p>

            {/* Price */}
            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-bold text-[#7D4B32]">
                {formatPrice(product.priceBDT, product.priceUSD)}
              </span>
              <span className="text-xs text-[#5B4B42]">
                VAT included / Free shipping
              </span>
            </div>

            <p className="mt-4 text-xs sm:text-sm text-[#5B4B42] leading-relaxed">
              {product.description}
            </p>

            {/* Color / Variant Swatches */}
            <div className="mt-6">
              <p className="text-xs font-medium text-[#2C221E]">
                Select Color / Variant:{" "}
                <span className="text-[#6E5D53]">{selectedColor.name}</span>
              </p>
              <div className="mt-2.5 flex items-center gap-3">
                {product.colors.map((color) => {
                  const active = selectedColor.name === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      aria-label={color.name}
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-all ${
                        active
                          ? "border-[#5B402D] ring-1 ring-[#5B402D] bg-white/70"
                          : "border-[#DDD0BF] bg-[#FAF6F0]/70 hover:border-[#A65E3E]"
                      }`}
                    >
                      <span
                        className="h-6 w-6 rounded-full border border-black/10 shadow-inner"
                        style={{ backgroundColor: color.hex }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector */}
            <div className="mt-6">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[#2C221E]">Select Size</p>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="text-xs underline text-[#5B4B42] hover:text-[#A65E3E]"
                >
                  Size Guide
                </button>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[52px] rounded-xl border px-3.5 py-2 text-xs font-medium transition-all ${
                        active
                          ? "border-[#3D2B1F] bg-[#EFE7DC] text-[#2C221E] shadow-xs"
                          : "border-[#DDD0BF] bg-[#FAF6F0]/75 text-[#5B4B42] hover:border-[#A65E3E]"
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Add to Bag & Wishlist */}
            <div className="mt-7 flex items-center gap-3">
              <button
                type="button"
                disabled={outOfStock}
                onClick={() =>
                  addToCart(product, {
                    size: selectedSize,
                    color: selectedColor.name,
                    colorHex: selectedColor.hex,
                    quantity: 1,
                  })
                }
                className="flex flex-1 items-center justify-center gap-2.5 rounded-xl btn-espresso py-3.5 text-sm font-medium shadow-md disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>{outOfStock ? "Out of Stock" : "Add to Bag"}</span>
                <ShoppingBag className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Save to wishlist"
                className={`flex h-12 w-12 items-center justify-center rounded-xl border transition-colors ${
                  wishlisted
                    ? "border-[#A65E3E] bg-[#A65E3E] text-white"
                    : "border-[#DDD0BF] bg-[#FAF6F0]/80 text-[#2C221E] hover:border-[#A65E3E]"
                }`}
              >
                <Heart className={`h-5 w-5 ${wishlisted ? "fill-current" : ""}`} />
              </button>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-[#5B4B42]">
              <Truck className="h-4 w-4 shrink-0" />
              <span>Free delivery &amp; Gift wrapping available</span>
            </div>
          </div>
        </div>
      </div>

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2C221E]/45 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#FAF6F0] p-6 border border-[#E2D6C6] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5D9C8] pb-3">
              <h3 className="font-serif text-xl text-[#2C221E]">Size Guide</h3>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                className="p-1 text-[#6E5D53] hover:text-[#2C221E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs text-[#2C221E]">
                <thead>
                  <tr className="border-b border-[#E5D9C8] text-[#6E5D53]">
                    <th className="py-2">Size</th>
                    <th className="py-2">Chest (in)</th>
                    <th className="py-2">Length (in)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE7DC]">
                  <tr><td className="py-2 font-medium">S</td><td>36–38</td><td>23</td></tr>
                  <tr><td className="py-2 font-medium">M</td><td>38–40</td><td>24</td></tr>
                  <tr><td className="py-2 font-medium">L</td><td>40–42</td><td>25</td></tr>
                  <tr><td className="py-2 font-medium">XL</td><td>42–44</td><td>26</td></tr>
                  <tr><td className="py-2 font-medium">XXL</td><td>44–46</td><td>27</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
