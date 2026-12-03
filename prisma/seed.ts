import { existsSync, readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { createClient } from "@supabase/supabase-js";
import { PRODUCTS } from "../src/data/products";
import { hashPassword } from "../src/lib/password";

// Prisma CLI loads `.env`, but Next.js uses `.env.local`. Load it for `tsx` runs.
for (const file of [".env.local", ".env"]) {
  const filePath = path.join(process.cwd(), file);
  if (!existsSync(filePath)) continue;
  for (const line of readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (!match) continue;
    const [, key, rawValue] = match;
    if (process.env[key]) continue;
    process.env[key] = rawValue.replace(/^["']|["']$/g, "");
  }
}

const prisma = new PrismaClient();

const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "product-images";
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const SECRET_KEY = process.env.SUPABASE_SECRET_KEY;
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

const supabase =
  SUPABASE_URL && SECRET_KEY
    ? createClient(SUPABASE_URL, SECRET_KEY, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

async function ensureBucket() {
  if (!supabase) {
    console.warn("⚠️  Supabase storage skipped (missing URL or secret key).");
    return false;
  }

  const { data } = await supabase.storage.getBucket(BUCKET);
  if (data) {
    console.log(`✅ Storage bucket "${BUCKET}" already exists.`);
    return true;
  }

  const { error } = await supabase.storage.createBucket(BUCKET, {
    public: true,
    fileSizeLimit: "5MB",
  });

  if (error) {
    console.warn(`⚠️  Could not create bucket "${BUCKET}": ${error.message}`);
    return false;
  }

  console.log(`✅ Created public storage bucket "${BUCKET}".`);
  return true;
}

async function uploadLocalImage(localPath: string, storagePath: string) {
  if (!supabase) return null;

  const cleanPath = localPath.split("?")[0];
  if (!cleanPath.startsWith("/")) return null;

  const absolutePath = path.join(process.cwd(), "public", cleanPath.replace(/^\//, ""));
  if (!existsSync(absolutePath)) return null;

  const ext = path.extname(absolutePath).toLowerCase();
  const body = await readFile(absolutePath);
  const { error } = await supabase.storage.from(BUCKET).upload(storagePath, body, {
    contentType: CONTENT_TYPES[ext] || "application/octet-stream",
    upsert: true,
  });

  if (error) {
    console.warn(`   ⚠️  upload failed for ${localPath}: ${error.message}`);
    return null;
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
  return data.publicUrl;
}

async function seedProducts() {
  console.log(`\n📦 Seeding ${PRODUCTS.length} products...`);

  for (const product of PRODUCTS) {
    const imageName = `products/${product.slug}${path.extname(product.image) || ".jpg"}`;
    const image = (await uploadLocalImage(product.image, imageName)) || product.image;

    const gallery: string[] = [];
    for (let index = 0; index < (product.gallery?.length ?? 0); index += 1) {
      const localGalleryPath = product.gallery![index];
      const galleryName = `products/${product.slug}-${index + 1}${path.extname(localGalleryPath) || ".jpg"}`;
      const uploaded = await uploadLocalImage(localGalleryPath, galleryName);
      gallery.push(uploaded || localGalleryPath);
    }

    await prisma.product.upsert({
      where: { slug: product.slug },
      create: {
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
        image,
        gallery,
        colors: product.colors,
        sizes: product.sizes,
        description: product.description,
        featured: product.featured ?? false,
        isActive: true,
        stock: 25,
        lowStockAt: 3,
      },
      update: {
        name: product.name,
        subtitle: product.subtitle,
        category: product.category,
        collectionGroup: product.collectionGroup,
        priceBDT: product.priceBDT,
        priceUSD: product.priceUSD,
        badge: product.badge ?? null,
        rating: product.rating,
        reviewsCount: product.reviewsCount,
        image,
        gallery,
        colors: product.colors,
        sizes: product.sizes,
        description: product.description,
        featured: product.featured ?? false,
      },
    });

    console.log(`   ✓ ${product.name}`);
  }
}

async function seedSettings() {
  const defaults: Record<string, unknown> = {
    storeName: "H&N — Hook & Needles",
    phone: "+880 1700-000000",
    email: "hello@hookandneedles.com",
    address: "Dhaka, Bangladesh",
    facebook: "",
    instagram: "",
    deliveryInsideDhaka: 80,
    deliveryOutsideDhaka: 150,
    freeShippingThreshold: 5000,
    discountFlat: 0,
    bkashNumber: "01700-000000",
    nagadNumber: "01700-000000",
    paymentInstructions:
      "bKash/Nagad-এ Send Money করে Transaction ID নিচে লিখুন। অর্ডার confirm করার সময় আমরা verify করবো।",
    telegramChatId: process.env.TELEGRAM_CHAT_ID || "",
    lowStockThreshold: 3,
  };

  for (const [key, value] of Object.entries(defaults)) {
    await prisma.setting.upsert({
      where: { key },
      create: { key, value: value as never },
      update: {},
    });
  }

  console.log("✅ Default settings created.");
}

async function seedOwner() {
  const count = await prisma.adminUser.count();
  if (count > 0) {
    console.log("✅ Admin user already exists, skipping owner seed.");
    return;
  }

  const email = process.env.ADMIN_EMAIL || "admin@hookandneedles.com";
  const password = process.env.ADMIN_PASSWORD || "admin12345";
  const name = process.env.ADMIN_NAME || "Store Owner";

  await prisma.adminUser.create({
    data: {
      name,
      email: email.toLowerCase(),
      passwordHash: hashPassword(password),
      role: "OWNER",
    },
  });

  console.log(`✅ Owner admin created: ${email}`);
  console.log(`   Password: ${password}  (change it after first login)`);
}

async function enableRls() {
  const tables = [
    "admin_users",
    "admin_sessions",
    "products",
    "orders",
    "order_items",
    "customers",
    "settings",
    "counters",
    "audit_logs",
  ];

  for (const table of tables) {
    await prisma.$executeRawUnsafe(`ALTER TABLE "public"."${table}" ENABLE ROW LEVEL SECURITY;`);
    await prisma.$executeRawUnsafe(`REVOKE ALL ON TABLE "public"."${table}" FROM anon, authenticated;`);
  }

  console.log("🔒 RLS enabled and Data API access revoked on all tables.");
}

async function main() {
  await ensureBucket();
  await seedProducts();
  await seedSettings();
  await seedOwner();
  await enableRls();

  console.log(`\n🎉 Seed complete. Store URL: ${SITE_URL}`);
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
