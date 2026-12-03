import { connection } from "next/server";
import React from "react";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { ProductForm } from "@/components/admin/ProductForm";
import { updateProductAction } from "@/app/admin/_actions/products";

export const instant = false;

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ updated?: string }>;
}) {
  await connection();
  const { id } = await params;
  const { updated } = await searchParams;
  const product = await prisma.product.findUnique({ where: { id } });

  if (!product) notFound();

  const colors = Array.isArray(product.colors)
    ? (product.colors as { name: string; hex: string }[])
    : [];

  return (
    <div>
      {updated === "1" && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-[#BFDCC6] bg-[#EBF5EE] px-4 py-2.5 text-xs text-[#2F6B3D]">
          <CheckCircle2 className="h-4 w-4" /> প্রোডাক্ট আপডেট হয়েছে।
        </div>
      )}

      <ProductForm
        mode="edit"
        action={updateProductAction}
        initial={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          subtitle: product.subtitle,
          category: product.category,
          collectionGroup: product.collectionGroup,
          priceBDT: product.priceBDT,
          priceUSD: product.priceUSD,
          badge: product.badge,
          rating: product.rating,
          reviewsCount: product.reviewsCount,
          description: product.description,
          stock: product.stock,
          lowStockAt: product.lowStockAt,
          sizes: product.sizes,
          colors,
          gallery: product.gallery,
          image: product.image,
          featured: product.featured,
          isActive: product.isActive,
        }}
      />
    </div>
  );
}
