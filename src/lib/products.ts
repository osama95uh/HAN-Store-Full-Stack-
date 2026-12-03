import { cacheLife, cacheTag } from "next/cache";
import type { Prisma } from "@prisma/client";
import { prisma } from "./db";
import type { Product } from "@/data/products";

export type StoreProduct = Product & {
  stock: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  lowStockAt: number;
};

type ProductRow = Prisma.ProductGetPayload<Record<string, never>>;

function mapProduct(row: ProductRow): StoreProduct {
  const colors = Array.isArray(row.colors)
    ? (row.colors as { name: string; hex: string }[])
    : [];

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    subtitle: row.subtitle,
    category: row.category as Product["category"],
    collectionGroup: row.collectionGroup as Product["collectionGroup"],
    priceBDT: row.priceBDT,
    priceUSD: row.priceUSD,
    badge: (row.badge as Product["badge"]) ?? undefined,
    rating: row.rating,
    reviewsCount: row.reviewsCount,
    image: row.image,
    gallery: row.gallery,
    colors,
    sizes: row.sizes,
    description: row.description,
    featured: row.featured,
    stock: row.stock,
    isActive: row.isActive,
    lowStockAt: row.lowStockAt,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

/** Storefront products (cached, revalidated by admin actions). */
export async function getStoreProducts(): Promise<StoreProduct[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  const rows = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: [{ featured: "desc" }, { createdAt: "asc" }],
  });

  return rows.map(mapProduct);
}

export async function getStoreProductBySlug(slug: string): Promise<StoreProduct | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  const row = await prisma.product.findUnique({ where: { slug } });
  if (!row || !row.isActive) return null;
  return mapProduct(row);
}

export async function getFeaturedProducts(limit = 4): Promise<StoreProduct[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  const rows = await prisma.product.findMany({
    where: { isActive: true, featured: true },
    orderBy: { createdAt: "asc" },
    take: limit,
  });

  return rows.map(mapProduct);
}

export async function getProductById(id: string) {
  return prisma.product.findUnique({ where: { id } });
}

export async function getAdminProducts(options?: {
  q?: string;
  category?: string;
  active?: "all" | "active" | "inactive";
}) {
  const where: Prisma.ProductWhereInput = {};

  if (options?.q) {
    where.OR = [
      { name: { contains: options.q, mode: "insensitive" } },
      { slug: { contains: options.q, mode: "insensitive" } },
      { category: { contains: options.q, mode: "insensitive" } },
    ];
  }

  if (options?.category && options.category !== "all") {
    where.category = options.category;
  }

  if (options?.active === "active") where.isActive = true;
  if (options?.active === "inactive") where.isActive = false;

  return prisma.product.findMany({
    where,
    orderBy: { updatedAt: "desc" },
  });
}

export async function getProductCategories(): Promise<string[]> {
  const rows = await prisma.product.findMany({
    distinct: ["category"],
    select: { category: true },
    orderBy: { category: "asc" },
  });
  return rows.map((row) => row.category);
}
