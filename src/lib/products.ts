import { cacheLife, cacheTag } from "next/cache";
import type { Prisma } from "@prisma/client";
import { prisma } from "./db";
import { PRODUCTS, type Product } from "@/data/products";

export type StoreProduct = Product & {
  stock: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  lowStockAt: number;
};

type ProductRow = Prisma.ProductGetPayload<Record<string, never>>;

const CATALOG_SYNC_VERSION = 2;
const NEW_CATALOG_SLUGS = new Set([
  "noir-mocha-ribbed-beanie",
  "slate-mist-ribbed-beanie",
  "noir-crochet-beanie-scarf-set",
  "daisy-crochet-wristlet-keychain",
  "ash-grey-fringed-crochet-muffler",
  "ivory-cream-fringed-crochet-scarf",
]);

let catalogSyncInFlight: Promise<void> | null = null;
let catalogSyncedDone = false;

/**
 * Ensures newly added storefront catalog products (and default studio phone)
 * are inserted once into an existing PostgreSQL/Supabase database after deploy,
 * so they appear in both `/admin/products` and the public `/shop` without overwriting admin edits.
 */
export async function ensureLatestCatalogSynced(): Promise<void> {
  if (catalogSyncedDone) return;
  if (catalogSyncInFlight) return catalogSyncInFlight;

  catalogSyncInFlight = (async () => {
    try {
      const settingRows = await prisma.setting.findMany();
      const versionRow = settingRows.find((s) => s.key === "catalogSyncVersion");
      const currentVersion = Number(versionRow?.value ?? 0);

      if (Number.isFinite(currentVersion) && currentVersion >= CATALOG_SYNC_VERSION) {
        catalogSyncedDone = true;
        return;
      }

      const existingRows = await prisma.product.findMany({ select: { slug: true } });
      const existingSlugs = new Set(existingRows.map((row) => row.slug));
      const targets =
        existingSlugs.size === 0
          ? PRODUCTS
          : PRODUCTS.filter((product) => NEW_CATALOG_SLUGS.has(product.slug));

      for (const product of targets) {
        if (existingSlugs.has(product.slug)) continue;
        try {
          await prisma.product.create({
            data: {
              slug: product.slug,
              name: product.name,
              subtitle: product.subtitle,
              category: product.category,
              collectionGroup: product.collectionGroup,
              priceBDT: product.priceBDT,
              priceUSD: product.priceUSD,
              badge: product.badge ?? null,
              rating: product.rating,
              reviewsCount: product.reviewsCount,
              image: product.image,
              gallery: product.gallery ?? [],
              colors: product.colors as unknown as Prisma.InputJsonValue,
              sizes: product.sizes,
              description: product.description,
              featured: Boolean(product.featured),
              isActive: true,
              stock: 25,
              lowStockAt: 3,
            },
          });
        } catch (createError) {
          const code = (createError as { code?: string })?.code;
          if (code !== "P2002") {
            console.warn(`[catalog-sync] failed inserting ${product.slug}:`, createError);
          }
        }
      }

      const phoneRow = settingRows.find((s) => s.key === "phone");
      const phoneValue = typeof phoneRow?.value === "string" ? phoneRow.value.trim() : "";
      if (!phoneValue || phoneValue === "+880 1700-000000") {
        await prisma.setting.upsert({
          where: { key: "phone" },
          create: { key: "phone", value: "01882806631" },
          update: { value: "01882806631" },
        });
      }

      await prisma.setting.upsert({
        where: { key: "catalogSyncVersion" },
        create: { key: "catalogSyncVersion", value: CATALOG_SYNC_VERSION },
        update: { value: CATALOG_SYNC_VERSION },
      });

      catalogSyncedDone = true;
    } catch (error) {
      console.warn("[catalog-sync] skipped:", error);
    } finally {
      catalogSyncInFlight = null;
    }
  })();

  return catalogSyncInFlight;
}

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

  await ensureLatestCatalogSynced();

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

  await ensureLatestCatalogSynced();

  const row = await prisma.product.findUnique({ where: { slug } });
  if (!row || !row.isActive) return null;
  return mapProduct(row);
}

export async function getFeaturedProducts(limit = 4): Promise<StoreProduct[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  await ensureLatestCatalogSynced();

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
  await ensureLatestCatalogSynced();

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
