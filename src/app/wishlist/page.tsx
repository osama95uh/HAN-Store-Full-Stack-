"use client";

import React from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useStoreProducts } from "@/hooks/useStoreProducts";
import { ProductCard } from "@/components/ProductCard";

export default function WishlistPage() {
  const { wishlist } = useStore();
  const { products } = useStoreProducts();
  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="bg-[#F5EFE6] min-h-[70vh] py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">
        <div className="text-center mb-10">
          <h1 className="font-serif text-3xl sm:text-4xl text-[#2C221E]">
            Your Saved Favorites
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-[#6E5D53]">
            Handmade pieces you&apos;ve saved for later
          </p>
        </div>

        {savedProducts.length === 0 ? (
          <div className="soft-card mx-auto max-w-md rounded-3xl p-10 text-center">
            <Heart className="mx-auto h-10 w-10 text-[#B7A392] stroke-[1.3] mb-3" />
            <p className="font-serif text-xl text-[#2C221E]">
              No favorites saved yet
            </p>
            <p className="mt-1 text-xs text-[#6E5D53]">
              Tap the heart icon on any crochet piece to save it here.
            </p>
            <Link
              href="/shop"
              className="mt-5 inline-block rounded-full btn-terracotta px-6 py-2.5 text-xs font-medium uppercase tracking-wider"
            >
              Browse Shop
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {savedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
