import React from "react";
import Link from "next/link";
import { Heart, Leaf, Sparkles } from "lucide-react";
import { BotanicalCorner, HandmadeBadge } from "@/components/BrandMark";

export default function OurStoryPage() {
  return (
    <div className="relative overflow-hidden bg-[#F5EFE6]">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-[#EFE5D8] border-b border-[#E5D9C8] py-14 sm:py-20">
        <BotanicalCorner position="top-left" />
        <BotanicalCorner position="bottom-right" />
        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#A65E3E]">
            HOOK &amp; NEEDLES
          </p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-normal text-[#2C221E]">
            Small Stitches, Big Stories
          </h1>
          <p className="mt-4 text-sm sm:text-base text-[#5B4B42] max-w-2xl mx-auto leading-relaxed">
            Born from a quiet love for slow living and organic craft, H&amp;N
            celebrates the timeless warmth of hand-crocheted heirlooms made with
            patience, intention, and care.
          </p>
        </div>
      </section>

      {/* Story Split */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div className="relative rounded-3xl overflow-hidden shadow-lg border border-[#E5D9C8]">
          <img
            src="/images/banners/hero-bg.jpg"
            alt="Hook & Needles Craft Studio"
            className="w-full h-80 sm:h-[420px] object-cover"
          />
          <div className="absolute bottom-4 right-4">
            <HandmadeBadge className="scale-90" />
          </div>
        </div>

        <div className="space-y-5">
          <h2 className="font-serif text-3xl text-[#2C221E]">
            Woven with Care, Crafted with Love
          </h2>
          <p className="text-sm sm:text-base text-[#5B4B42] leading-relaxed">
            Every sweater, muffler, beanie, and shawl in our studio is crocheted
            stitch by stitch by skilled local artisans. We never rush a piece —
            a single heirloom cardigan can take up to 24 hours of focused
            handwork.
          </p>
          <p
            id="sustainability"
            className="text-sm sm:text-base text-[#5B4B42] leading-relaxed"
          >
            We source 100% organic cotton, breathable bamboo blends, and
            ethically spun wool in warm, earthy dyes that feel gentle on your
            skin and kinder to our planet.
          </p>

          <div
            id="care-guide"
            className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2"
          >
            <div className="soft-card rounded-2xl p-4">
              <Leaf className="h-5 w-5 text-[#A65E3E] mb-2" />
              <h3 className="font-serif text-base font-medium">Hand Wash</h3>
              <p className="mt-1 text-xs text-[#6E5D53]">
                Use cool water &amp; mild soap; lay flat to dry.
              </p>
            </div>
            <div className="soft-card rounded-2xl p-4">
              <Sparkles className="h-5 w-5 text-[#A65E3E] mb-2" />
              <h3 className="font-serif text-base font-medium">Organic Yarn</h3>
              <p className="mt-1 text-xs text-[#6E5D53]">
                Zero synthetic plastics, soft and breathable.
              </p>
            </div>
            <div className="soft-card rounded-2xl p-4">
              <Heart className="h-5 w-5 text-[#A65E3E] mb-2" />
              <h3 className="font-serif text-base font-medium">Slow Craft</h3>
              <p className="mt-1 text-xs text-[#6E5D53]">
                Small-batch production with fair artisan pay.
              </p>
            </div>
          </div>

          <div className="pt-2">
            <Link
              href="/shop"
              className="inline-block rounded-full btn-terracotta px-7 py-3 text-xs font-medium uppercase tracking-[0.16em]"
            >
              Explore Our Creations
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
