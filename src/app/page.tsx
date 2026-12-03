"use client";

import React from "react";
import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { HandmadeBadge, HeroStencilTitle } from "@/components/BrandMark";

export default function HomePage() {
  return (
    <section className="relative -mt-16 md:-mt-[72px] flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden pt-16">
      <img
        src="/images/banners/hero-bg.jpg"
        alt="Hook & Needles Handmade Crochet Studio"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      {/* Subtle warm depth overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#2C221E]/10 via-transparent to-[#2C221E]/25" />

      <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-4 text-center">
        {/* Exact Stencil SVG Title */}
        <HeroStencilTitle />

        <p className="mt-3 sm:mt-4 font-serif text-lg sm:text-2xl text-[#3D2B1F] tracking-wide drop-shadow-[0_1px_6px_rgba(255,255,255,0.5)]">
          Woven with Care, Crafted with Love
        </p>

        {/* Fancy Frosted Glass SHOP NOW Button */}
        <Link
          href="/shop"
          className="group relative mt-7 inline-flex items-center justify-center rounded-2xl border border-white/75 bg-white/25 p-1.5 backdrop-blur-xl shadow-[0_10px_35px_rgba(44,34,30,0.22),inset_0_1px_1px_rgba(255,255,255,0.85)] transition-all duration-300 hover:scale-[1.05] hover:bg-white/40 hover:border-white hover:shadow-[0_14px_42px_rgba(166,94,62,0.45),0_0_26px_rgba(255,255,255,0.55)] active:scale-[0.98]"
        >
          <span className="relative overflow-hidden rounded-xl border border-white/30 bg-gradient-to-b from-[#B96F4D]/90 via-[#A65E3E]/95 to-[#8D4C30]/95 px-10 py-3.5 text-xs sm:text-sm font-medium uppercase tracking-[0.22em] text-white backdrop-blur-md shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_4px_14px_rgba(61,43,31,0.25)] transition-all duration-300 group-hover:from-[#C47956]/95 group-hover:to-[#9B5536]/95">
            {/* Top glossy glass reflection */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-xl bg-gradient-to-b from-white/30 to-transparent"
            />
            <span className="relative z-10 drop-shadow-[0_1px_2px_rgba(44,34,30,0.3)]">
              SHOP NOW
            </span>
            {/* Diagonal glass light sweep on hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/45 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[150%]"
            />
          </span>
        </Link>

        {/* Mobile badge placement */}
        <div className="mt-8 md:hidden">
          <HandmadeBadge className="scale-90" />
        </div>
      </div>

      {/* Desktop floating 100% Handmade Organic Yarn badge */}
      <div className="hidden md:block absolute left-14 lg:left-24 bottom-24 z-10">
        <HandmadeBadge />
      </div>

      {/* Bottom Scroll to Discover -> navigates to Collections */}
      <Link
        href="/collections"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 text-white/95 hover:text-white transition-opacity"
      >
        <span className="text-[10px] font-medium uppercase tracking-[0.22em]">
          SCROLL TO DISCOVER
        </span>
        <span className="flex flex-col items-center">
          <span className="h-4 w-px border-l border-dashed border-white/80" />
          <ArrowDown className="h-3.5 w-3.5 -mt-0.5" />
        </span>
      </Link>
    </section>
  );
}
