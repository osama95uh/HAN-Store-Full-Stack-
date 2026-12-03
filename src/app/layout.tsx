import React, { Suspense } from "react";
import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Plus_Jakarta_Sans,
  Dancing_Script,
  Quicksand,
} from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const dancing = Dancing_Script({
  variable: "--font-dancing",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const quicksand = Quicksand({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "H&N — Hook & Needles | Handmade Crochet & Knitwear",
  description:
    "Woven with Care, Crafted with Love. Explore curated handmade crochet sweaters, mufflers, beanies, shawls, and organic yarn.",
  icons: {
    icon: [
      { url: "/assets/aistudio/favicon-32x32_182c2e6c.png", sizes: "32x32", type: "image/png" },
      { url: "/assets/aistudio/favicon-16x16_f597346a.png", sizes: "16x16", type: "image/png" },
      {
        url: "/assets/aistudio/android-chrome-192x192_96328012.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        url: "/assets/aistudio/android-chrome-512x512_495821de.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
    shortcut: "/assets/aistudio/favicon-32x32_182c2e6c.png",
    apple: [
      {
        url: "/assets/aistudio/apple-touch-icon_f88476fd.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  manifest: "/assets/aistudio/site_7a9e07ce.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} ${dancing.variable} ${quicksand.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F5EFE6] text-[#2C221E]">
        <StoreProvider>
          <Suspense fallback={<div className="h-16 md:h-[72px] glass-nav" />}>
            <Navbar />
          </Suspense>
          <main className="flex-1 flex flex-col">{children}</main>
          <Suspense fallback={null}>
            <Footer />
          </Suspense>
        </StoreProvider>
      </body>
    </html>
  );
}
