"use client";

import React from "react";
import Link from "next/link";
import { Heart, Package, ShoppingBag, User } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function AccountPage() {
  const { cartCount, wishlist } = useStore();

  return (
    <div className="bg-[#F5EFE6] min-h-[70vh] py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-10">
        <div className="glass-card rounded-3xl p-6 sm:p-10">
          <div className="flex flex-col sm:flex-row items-center gap-5 border-b border-[#E5D9C8] pb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EFE7DC] border border-[#D8CBB8] text-[#5B402D]">
              <User className="h-7 w-7 stroke-[1.5]" />
            </div>
            <div className="text-center sm:text-left">
              <h1 className="font-serif text-2xl sm:text-3xl text-[#2C221E]">
                Welcome to Hook &amp; Needles
              </h1>
              <p className="text-xs sm:text-sm text-[#6E5D53] mt-1">
                Manage your bag, wishlist, and handmade orders.
              </p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Link
              href="/checkout"
              className="soft-card rounded-2xl p-5 hover:border-[#A65E3E] transition-colors"
            >
              <ShoppingBag className="h-5 w-5 text-[#A65E3E] mb-2" />
              <p className="font-serif text-lg text-[#2C221E]">Shopping Bag</p>
              <p className="text-xs text-[#6E5D53] mt-0.5">
                {cartCount} {cartCount === 1 ? "item" : "items"} ready for
                checkout
              </p>
            </Link>

            <Link
              href="/wishlist"
              className="soft-card rounded-2xl p-5 hover:border-[#A65E3E] transition-colors"
            >
              <Heart className="h-5 w-5 text-[#A65E3E] mb-2" />
              <p className="font-serif text-lg text-[#2C221E]">Wishlist</p>
              <p className="text-xs text-[#6E5D53] mt-0.5">
                {wishlist.length} saved{" "}
                {wishlist.length === 1 ? "piece" : "pieces"}
              </p>
            </Link>

            <Link
              href="/shop"
              className="soft-card rounded-2xl p-5 hover:border-[#A65E3E] transition-colors"
            >
              <Package className="h-5 w-5 text-[#A65E3E] mb-2" />
              <p className="font-serif text-lg text-[#2C221E]">Browse Shop</p>
              <p className="text-xs text-[#6E5D53] mt-0.5">
                Explore new handmade arrivals
              </p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
