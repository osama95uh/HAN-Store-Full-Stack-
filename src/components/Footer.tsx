"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HNLogo, BotanicalCorner } from "./BrandMark";

export function Footer() {
  const pathname = usePathname();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [social, setSocial] = useState<{ facebook: string; instagram: string }>({
    facebook: "",
    instagram: "",
  });

  React.useEffect(() => {
    if (pathname === "/" || pathname.startsWith("/admin")) return;
    let active = true;
    fetch("/api/store")
      .then((res) => res.json())
      .then((json: { ok?: boolean; settings?: { facebook?: string; instagram?: string } }) => {
        if (!active || !json?.ok || !json.settings) return;
        setSocial({
          facebook: json.settings.facebook || "",
          instagram: json.settings.instagram || "",
        });
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [pathname]);

  if (pathname === "/") {
    return null;
  }

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="mt-auto w-full">
      {/* Join Our Crochet Community Newsletter Strip */}
      <section className="relative overflow-hidden bg-[#E9DDD0] border-t border-[#DFD1C0]">
        <BotanicalCorner position="bottom-left" className="opacity-65 !w-28 !h-28" />
        <BotanicalCorner position="bottom-right" className="opacity-65 !w-28 !h-28" />
        <div className="relative z-10 mx-auto flex max-w-6xl flex-col gap-5 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <div>
            <h3 className="font-serif text-2xl sm:text-[26px] font-normal text-[#2C221E]">
              Join Our Crochet Community
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[#6E5D53]">
              Get exclusive updates, new arrivals and special offers.
            </p>
          </div>

          <form
            onSubmit={handleSubscribe}
            className="flex w-full max-w-md flex-col sm:flex-row gap-2.5"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="flex-1 rounded-md bg-[#FAF6F0] border border-[#DDD0BF] px-4 py-2.5 text-sm text-[#2C221E] placeholder-[#9B8B7E] focus:border-[#A65E3E] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-md btn-terracotta px-6 py-2.5 text-sm font-medium whitespace-nowrap"
            >
              {subscribed ? "Subscribed ✓" : "Subscribe"}
            </button>
          </form>
        </div>
      </section>

      {/* Main Footer Columns */}
      <div className="bg-[#EFE5D8] border-t border-[#E2D4C4]">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-10">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
            <div className="col-span-2 md:col-span-1">
              <HNLogo showSubtitle />
              <p className="mt-3 text-xs text-[#6E5D53] leading-relaxed">
                Woven with Care, Crafted with Love
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#2C221E]">
                Shop
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-[#6E5D53]">
                <li>
                  <Link href="/shop" className="hover:text-[#A65E3E]">
                    All Products
                  </Link>
                </li>
                <li>
                  <Link href="/collections" className="hover:text-[#A65E3E]">
                    Collections
                  </Link>
                </li>
                <li>
                  <Link href="/shop?sort=newest" className="hover:text-[#A65E3E]">
                    New Arrivals
                  </Link>
                </li>
                <li>
                  <Link href="/shop?sort=featured" className="hover:text-[#A65E3E]">
                    Best Sellers
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#2C221E]">
                About
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-[#6E5D53]">
                <li>
                  <Link href="/our-story" className="hover:text-[#A65E3E]">
                    Our Story
                  </Link>
                </li>
                <li>
                  <Link href="/our-story#sustainability" className="hover:text-[#A65E3E]">
                    Sustainability
                  </Link>
                </li>
                <li>
                  <Link href="/our-story#care-guide" className="hover:text-[#A65E3E]">
                    Care Guide
                  </Link>
                </li>
                <li>
                  <Link href="/contact#faq" className="hover:text-[#A65E3E]">
                    FAQs
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#2C221E]">
                Help
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-[#6E5D53]">
                <li>
                  <Link href="/contact" className="hover:text-[#A65E3E]">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/checkout" className="hover:text-[#A65E3E]">
                    Shipping
                  </Link>
                </li>
                <li>
                  <Link href="/contact#returns" className="hover:text-[#A65E3E]">
                    Returns
                  </Link>
                </li>
                <li>
                  <Link href="/shop/autumn-harvest-crochet-sweater" className="hover:text-[#A65E3E]">
                    Size Guide
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#2C221E]">
                Follow Us
              </h4>
              <div className="mt-3 flex items-center gap-3 text-[#4E4039]">
                <a
                  href={social.facebook || "#facebook"}
                  target={social.facebook ? "_blank" : undefined}
                  rel={social.facebook ? "noopener noreferrer" : undefined}
                  aria-label="Facebook"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[#D4C5B3] hover:border-[#A65E3E] hover:text-[#A65E3E] text-xs font-semibold"
                >
                  f
                </a>
                <a
                  href={social.instagram || "#instagram"}
                  target={social.instagram ? "_blank" : undefined}
                  rel={social.instagram ? "noopener noreferrer" : undefined}
                  aria-label="Instagram"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[#D4C5B3] hover:border-[#A65E3E] hover:text-[#A65E3E] text-xs font-semibold"
                >
                  ig
                </a>
                <a
                  href="#pinterest"
                  aria-label="Pinterest"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[#D4C5B3] hover:border-[#A65E3E] hover:text-[#A65E3E] text-xs font-semibold"
                >
                  p
                </a>
                <a
                  href="#youtube"
                  aria-label="YouTube"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[#D4C5B3] hover:border-[#A65E3E] hover:text-[#A65E3E] text-xs font-semibold"
                >
                  yt
                </a>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-between border-t border-[#DED0C0] pt-6 text-[11px] text-[#7A695E] gap-2">
            <p>© 2026 Hook &amp; Needles. All rights reserved.</p>
            <p>Handmade for a kinder world. ♡</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
