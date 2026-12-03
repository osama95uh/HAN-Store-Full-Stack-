"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ChevronDown,
  Flower2,
  Gift,
  Heart,
  LayoutGrid,
  Leaf,
  Shirt,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import type { Product } from "@/data/products";
import { ProductCard } from "@/components/ProductCard";

const CATEGORY_TABS = [
  { label: "All", icon: LayoutGrid },
  { label: "Mufflers", icon: Sparkles },
  { label: "Beanies", icon: Flower2 },
  { label: "Sweaters", icon: Shirt },
  { label: "Cardigans", icon: Shirt },
  { label: "Shawls", icon: Leaf },
  { label: "Bags", icon: ShoppingBag },
  { label: "Accessories", icon: Gift },
];

const ITEMS_PER_PAGE = 12;

export function ShopView({ products }: { products: Product[] }) {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("category") || "All";
  const initialGroup = searchParams.get("group") || "";
  const initialSort = searchParams.get("sort") || "featured";

  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [selectedGroup, setSelectedGroup] = useState(initialGroup);
  const [priceFilter, setPriceFilter] = useState<"all" | "under1500" | "above1500">("all");
  const [sortBy, setSortBy] = useState(initialSort);
  const [page, setPage] = useState(1);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedGroup) {
      list = list.filter((p) => p.collectionGroup === selectedGroup);
    }

    if (selectedCategory !== "All") {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (priceFilter === "under1500") {
      list = list.filter((p) => p.priceBDT < 1500);
    } else if (priceFilter === "above1500") {
      list = list.filter((p) => p.priceBDT >= 1500);
    }

    if (sortBy === "price-asc") {
      list.sort((a, b) => a.priceBDT - b.priceBDT);
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.priceBDT - a.priceBDT);
    }

    return list;
  }, [products, selectedCategory, selectedGroup, priceFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleCategorySelect = (cat: string) => {
    setSelectedCategory(cat);
    setSelectedGroup("");
    setPage(1);
  };

  return (
    <div className="flex flex-col bg-[#F5EFE6]">
      <section className="relative overflow-hidden bg-gradient-to-r from-[#EFE5D8] via-[#FAF6F0] to-[#EFE5D8] border-b border-[#E5D9C8] py-10 sm:py-12">
        <div className="mx-auto max-w-6xl px-4 text-center relative">
          <h1 className="font-serif text-3xl sm:text-4xl md:text-[2.75rem] font-normal text-[#2C221E]">
            Shop Our Collections
          </h1>
          <div className="mx-auto my-2.5 h-px w-10 bg-[#A65E3E]/60" />
          <p className="text-xs sm:text-sm tracking-[0.14em] text-[#6E5D53]">
            Handmade pieces for a warmer, kinder world
          </p>

          <p className="hidden md:block absolute right-6 top-1/2 -translate-y-1/2 font-script text-base text-[#7A695E] leading-tight -rotate-6 select-none">
            Good
            <br />
            Yarn
            <br />
            Brighter
            <br />
            Days ♡
          </p>
        </div>
      </section>

      <section className="border-b border-[#E5D9C8] bg-[#FAF6F0]/75 py-5">
        <div className="mx-auto flex max-w-6xl items-center justify-start md:justify-center gap-5 sm:gap-7 overflow-x-auto px-4 pb-1 no-scrollbar">
          {CATEGORY_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = selectedCategory === tab.label && !selectedGroup;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => handleCategorySelect(tab.label)}
                className="group flex flex-col items-center gap-1.5 shrink-0"
              >
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-full border transition-all ${
                    active
                      ? "bg-[#A65E3E] border-[#A65E3E] text-white shadow-sm"
                      : "bg-[#EAE0D2] border-[#DDD0BF] text-[#6E5D53] group-hover:border-[#A65E3E] group-hover:text-[#A65E3E]"
                  }`}
                >
                  <Icon className="h-4 w-4 stroke-[1.6]" />
                </span>
                <span
                  className={`text-[11px] font-medium pb-0.5 ${
                    active ? "text-[#2C221E] border-b border-[#2C221E]" : "text-[#6E5D53]"
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-7 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs sm:text-sm text-[#6E5D53] mr-2">
              Showing {filteredProducts.length} products
              {selectedGroup ? ` in ${selectedGroup}` : ""}
            </span>

            <div className="relative">
              <select
                value={priceFilter}
                onChange={(e) => {
                  setPriceFilter(e.target.value as "all" | "under1500" | "above1500");
                  setPage(1);
                }}
                aria-label="Filter by price"
                className="appearance-none rounded-lg border border-[#DDD0BF] bg-[#FAF6F0] px-3 py-1.5 pr-7 text-xs font-medium text-[#2C221E] focus:outline-none focus:border-[#A65E3E]"
              >
                <option value="all">Price: All</option>
                <option value="under1500">Under ৳ 1,500</option>
                <option value="above1500">৳ 1,500 &amp; Above</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#5B4B42]" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[#6E5D53] hidden sm:inline">Sort by</span>
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
                className="appearance-none rounded-lg border border-[#DDD0BF] bg-[#FAF6F0] px-3.5 py-1.5 pr-8 text-xs font-medium text-[#2C221E] focus:outline-none focus:border-[#A65E3E]"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low–High</option>
                <option value="price-desc">Price: High–Low</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#5B4B42]" />
            </div>
          </div>
        </div>

        {paginatedProducts.length === 0 ? (
          <div className="rounded-2xl bg-[#FAF6F0] border border-[#E5D9C8] py-16 text-center">
            <p className="font-serif text-xl text-[#2C221E]">No products match this filter</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSelectedGroup("");
                setPriceFilter("all");
              }}
              className="mt-4 rounded-full btn-terracotta px-5 py-2 text-xs font-medium"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {paginatedProducts.map((product) => (
              <ProductCard key={product.id} product={product} variant="compact" />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-10 flex flex-col items-center gap-2">
            <div className="flex items-center gap-2">
              {Array.from({ length: totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setPage(pageNum)}
                    aria-label={`Page ${pageNum}`}
                    className={`h-2.5 rounded-full transition-all ${
                      currentPage === pageNum
                        ? "w-6 bg-[#3D2B1F]"
                        : "w-2.5 bg-[#D4C5B3] hover:bg-[#A65E3E]"
                    }`}
                  />
                );
              })}
            </div>
            <p className="text-xs text-[#6E5D53]">
              Page {currentPage} of {totalPages}
            </p>
          </div>
        )}
      </section>

      <section className="border-t border-[#E5D9C8] bg-[#EFE5D8]/70 py-8 mt-6">
        <div className="mx-auto grid max-w-6xl grid-cols-2 md:grid-cols-4 gap-6 px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-3">
            <Leaf className="h-7 w-7 text-[#5B4B42] stroke-[1.3] shrink-0" />
            <div>
              <p className="font-serif text-base font-medium text-[#2C221E]">Handmade</p>
              <p className="text-[11px] text-[#6E5D53]">With Care</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Sparkles className="h-7 w-7 text-[#5B4B42] stroke-[1.3] shrink-0" />
            <div>
              <p className="font-serif text-base font-medium text-[#2C221E]">Premium Yarn</p>
              <p className="text-[11px] text-[#6E5D53]">Better Comfort</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Heart className="h-7 w-7 text-[#5B4B42] stroke-[1.3] shrink-0" />
            <div>
              <p className="font-serif text-base font-medium text-[#2C221E]">Sustainable</p>
              <p className="text-[11px] text-[#6E5D53]">A Kinder World</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Gift className="h-7 w-7 text-[#5B4B42] stroke-[1.3] shrink-0" />
            <div>
              <p className="font-serif text-base font-medium text-[#2C221E]">Thoughtful Gifts</p>
              <p className="text-[11px] text-[#6E5D53]">For Every Story</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
