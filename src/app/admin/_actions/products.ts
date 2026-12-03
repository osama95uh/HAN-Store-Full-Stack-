"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { revalidatePath, updateTag } from "next/cache";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { recordAudit, requireAdmin, requireOwner } from "@/lib/auth";
import { productInputSchema } from "@/lib/validation";
import { slugify } from "@/lib/products";
import { uploadProductImage, StorageError } from "@/lib/storage";

export type ProductFormState = { error?: string } | null;

function parseColors(raw: string): { name: string; hex: string }[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [namePart, hexPart] = line.split(/[|,]/).map((part) => part.trim());
      const hex = hexPart && /^#?[0-9a-fA-F]{3,8}$/.test(hexPart) ? (hexPart.startsWith("#") ? hexPart : `#${hexPart}`) : "#DDD3C2";
      return { name: namePart || "Natural", hex };
    });
}

function revalidateProducts(slug?: string) {
  try {
    updateTag("products");
    revalidatePath("/shop");
    revalidatePath("/collections");
    revalidatePath("/admin/products");
    if (slug) revalidatePath(`/shop/${slug}`);
  } catch (error) {
    console.warn("[revalidateProducts] warning:", error);
  }
}

async function readForm(formData: FormData) {
  const rawSlug = String(formData.get("slug") || "").trim();
  const name = String(formData.get("name") || "").trim();
  const slug = rawSlug || slugify(name);

  const file = formData.get("imageFile");
  const imageUrl = String(formData.get("imageUrl") || "").trim();
  let uploadedImage: string | null = null;

  if (file instanceof File && file.size > 0) {
    uploadedImage = await uploadProductImage(file);
  }

  const galleryFileEntries = formData
    .getAll("galleryFiles")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);

  const uploadedGallery =
    galleryFileEntries.length > 0
      ? await Promise.all(galleryFileEntries.map((entry) => uploadProductImage(entry)))
      : [];

  const parsed = productInputSchema.safeParse({
    name,
    slug,
    subtitle: String(formData.get("subtitle") || ""),
    category: String(formData.get("category") || ""),
    collectionGroup: String(formData.get("collectionGroup") || ""),
    priceBDT: formData.get("priceBDT"),
    priceUSD: formData.get("priceUSD"),
    badge: String(formData.get("badge") || ""),
    rating: formData.get("rating") || 5,
    reviewsCount: formData.get("reviewsCount") || 0,
    description: String(formData.get("description") || ""),
    stock: formData.get("stock") || 0,
    lowStockAt: formData.get("lowStockAt") || 3,
    sizes: String(formData.get("sizes") || ""),
    colors: String(formData.get("colors") || ""),
    gallery: String(formData.get("gallery") || ""),
    imageUrl,
    featured: formData.get("featured") === "on",
    isActive: formData.get("isActive") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "ফর্মে ভুল আছে" } as const;
  }

  const sizes = parsed.data.sizes
    ? parsed.data.sizes.split(",").map((size) => size.trim()).filter(Boolean)
    : [];

  const galleryFromText = parsed.data.gallery
    ? parsed.data.gallery.split(/\r?\n/).map((url) => url.trim()).filter(Boolean)
    : [];
  const gallery = [...galleryFromText, ...uploadedGallery];

  const image = uploadedImage || imageUrl;

  return {
    data: {
      name: parsed.data.name,
      slug: parsed.data.slug,
      subtitle: parsed.data.subtitle || "",
      category: parsed.data.category,
      collectionGroup: parsed.data.collectionGroup,
      priceBDT: parsed.data.priceBDT,
      priceUSD: parsed.data.priceUSD,
      badge: parsed.data.badge || null,
      rating: parsed.data.rating,
      reviewsCount: parsed.data.reviewsCount,
      image,
      gallery,
      colors: parseColors(parsed.data.colors || "") as unknown as Prisma.InputJsonValue,
      sizes,
      description: parsed.data.description || "",
      featured: parsed.data.featured,
      isActive: parsed.data.isActive,
      stock: parsed.data.stock,
      lowStockAt: parsed.data.lowStockAt,
    },
  } as const;
}

export async function createProductAction(
  _previous: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  const admin = await requireAdmin();

  try {
    const result = await readForm(formData);
    if ("error" in result) return { error: result.error };

    if (!result.data.image) {
      return { error: "প্রোডাক্টের একটি ছবি upload করুন অথবা image URL দিন" };
    }

    const product = await prisma.product.create({ data: result.data });
    after(() =>
      recordAudit(admin.id, "CREATE_PRODUCT", "product", product.id, {
        name: product.name,
      })
    );
    revalidateProducts(product.slug);
  } catch (error) {
    if (error instanceof StorageError) return { error: error.message };
    if ((error as { code?: string }).code === "P2002") {
      return { error: "এই slug আগে থেকেই ব্যবহৃত হচ্ছে। অন্য slug দিন।" };
    }
    console.error("[createProduct]", error);
    return { error: "প্রোডাক্ট সেভ করা যায়নি। আবার চেষ্টা করুন।" };
  }

  redirect("/admin/products?created=1");
}

export async function updateProductAction(
  _previous: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  const admin = await requireAdmin();
  const id = String(formData.get("id") || "");
  if (!id) return { error: "Product id পাওয়া যায়নি" };

  try {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) return { error: "প্রোডাক্ট পাওয়া যায়নি" };

    const result = await readForm(formData);
    if ("error" in result) return { error: result.error };

    const image = result.data.image || existing.image;

    await prisma.product.update({
      where: { id },
      data: { ...result.data, image },
    });

    after(() =>
      recordAudit(admin.id, "UPDATE_PRODUCT", "product", id, {
        name: result.data.name,
      })
    );
    revalidateProducts(result.data.slug);
    revalidatePath(`/admin/products/${id}`);
  } catch (error) {
    if (error instanceof StorageError) return { error: error.message };
    if ((error as { code?: string }).code === "P2002") {
      return { error: "এই slug আগে থেকেই ব্যবহৃত হচ্ছে। অন্য slug দিন।" };
    }
    console.error("[updateProduct]", error);
    return { error: "প্রোডাক্ট আপডেট করা যায়নি। আবার চেষ্টা করুন।" };
  }

  redirect(`/admin/products/${id}?updated=1`);
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  const admin = await requireOwner();
  const id = String(formData.get("id") || "");
  if (!id) redirect("/admin/products");

  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) redirect("/admin/products");

  await prisma.product.delete({ where: { id } });
  after(() => recordAudit(admin.id, "DELETE_PRODUCT", "product", id, { name: product.name }));
  revalidateProducts(product.slug);
  redirect("/admin/products?deleted=1");
}

export async function toggleProductAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = String(formData.get("id") || "");
  const next = String(formData.get("next") || "true") === "true";
  if (!id) redirect("/admin/products");

  const product = await prisma.product.update({ where: { id }, data: { isActive: next } });
  after(() => recordAudit(admin.id, next ? "PUBLISH_PRODUCT" : "UNPUBLISH_PRODUCT", "product", id));
  revalidateProducts(product.slug);
  revalidatePath(`/admin/products/${id}`);
  redirect("/admin/products");
}

export async function quickStockAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = String(formData.get("id") || "");
  const stock = Number(formData.get("stock") || 0);

  if (!id || !Number.isFinite(stock) || stock < 0) redirect("/admin/products");

  await prisma.product.update({ where: { id }, data: { stock: Math.floor(stock) } });
  after(() => recordAudit(admin.id, "UPDATE_STOCK", "product", id, { stock }));
  revalidateProducts();
  redirect("/admin/products?updated=1");
}
