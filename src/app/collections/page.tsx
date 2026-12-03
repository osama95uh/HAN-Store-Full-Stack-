"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { CATEGORY_GROUPS } from "@/data/products";
import { BotanicalCorner, YarnIllustration } from "@/components/BrandMark";

export default function CollectionsPage() {
  const [sortBy, setSortBy] = useState<"featured" | "az">("featured");
  const [filterType, setFilterType] = useState<string>("All");

  const displayedGroups = CATEGORY_GROUPS.filter((g) =>
    filterType === "All" ? true : g.title === filterType
  ).sort((a, b) => (sortBy === "az" ? a.title.localeCompare(b.title) : 0));

  return (
    <div className="relative overflow-hidden bg-[#F5EFE6] min-h-[75vh] py-12 sm:py-16">
      {/* Botanical & Yarn decorative line-art corners matching 20.35.22 (2).jpeg */}
      <BotanicalCorner position="top-left" />
      <BotanicalCorner position="bottom-left" className="opacity-70" />
      <YarnIllustration className="pointer-events-none absolute right-2 top-24 w-28 h-28 sm:w-36 sm:h-36 opacity-70" />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="text-center">
          <h1 className="font-display-clean font-medium uppercase tracking-[0.22em] text-2xl sm:text-4xl md:text-[2.6rem] text-[#2C221E]">
            SHOP BY CATEGORY
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-[#5B4B42]">
            Explore our hand-woven collections, crafted with care.
          </p>
        </div>

        {/* Filter By & Sort By bar */}
        <div className="mt-8 flex items-center justify-between gap-4">
          <div className="relative">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              aria-label="Filter By"
              className="appearance-none rounded-lg border border-[#DDD0BF] bg-[#EFE7DC]/90 px-4 py-2 pr-8 text-xs sm:text-sm font-medium text-[#2C221E] focus:outline-none focus:border-[#A65E3E] cursor-pointer"
            >
              <option value="All">Filter By</option>
              {CATEGORY_GROUPS.map((g) => (
                <option key={g.title} value={g.title}>
                  {g.title}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#5B4B42]" />
          </div>

          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "featured" | "az")}
              aria-label="Sort By"
              className="appearance-none rounded-lg border border-[#DDD0BF] bg-[#EFE7DC]/90 px-4 py-2 pr-8 text-xs sm:text-sm font-medium text-[#2C221E] focus:outline-none focus:border-[#A65E3E] cursor-pointer"
            >
              <option value="featured">Sort By</option>
              <option value="az">Name: A–Z</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#5B4B42]" />
          </div>
        </div>

        {/* 4 Category Cards Grid */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {displayedGroups.map((cat) => (
            <Link
              key={cat.title}
              href={cat.href}
              className="group flex flex-col justify-between rounded-2xl bg-[#EAE1D4]/90 border border-[#DDD0BF] p-3.5 shadow-[0_10px_25px_-12px_rgba(61,43,31,0.16)] transition-transform duration-200 hover:-translate-y-1"
            >
              <div className="aspect-[4/4.2] w-full overflow-hidden rounded-xl bg-[#DFD3C3]">
                <img
                  src={cat.image}
                  alt={cat.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="mt-4 mb-1 text-center">
                <h2 className="text-sm sm:text-base font-medium tracking-[0.08em] uppercase text-[#2C221E]">
                  {cat.title}
                </h2>
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium tracking-[0.14em] uppercase text-[#5B4B42] group-hover:text-[#A65E3E]">
                  {cat.cta} <ArrowRight className="h-3 w-3" />
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* Bottom hint */}
        <div className="mt-10 text-center">
          <Link
            href="/shop"
            className="text-xs tracking-[0.12em] text-[#7A695E] hover:text-[#A65E3E] transition-colors"
          >
            Scroll to discover more →
          </Link>
        </div>
      </div>
    </div>
  );
}
