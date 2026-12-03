import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getStoreProductBySlug, getStoreProducts } from "@/lib/products";
import { ProductDetailView } from "@/components/ProductDetailView";

export const instant = false;

export async function generateStaticParams() {
  const products = await getStoreProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getStoreProductBySlug(slug);

  if (!product) return { title: "Product not found — H&N" };

  return {
    title: `${product.name} — H&N Hook & Needles`,
    description: product.description.slice(0, 160),
    openGraph: {
      title: product.name,
      description: product.subtitle || product.description.slice(0, 160),
      images: product.image ? [{ url: product.image }] : undefined,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getStoreProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return <ProductDetailView product={product} />;
}
