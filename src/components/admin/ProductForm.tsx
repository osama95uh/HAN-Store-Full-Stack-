"use client";

import React from "react";
import Link from "next/link";
import { useActionState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Images,
  Link2,
  Loader2,
  Save,
  Star,
  X,
} from "lucide-react";
import type { ProductFormState } from "@/app/admin/_actions/products";

const CATEGORIES = [
  "Mufflers",
  "Beanies",
  "Sweaters",
  "Cardigans",
  "Shawls",
  "Bags",
  "Accessories",
  "Home Decor",
  "Yarn & Supplies",
];

const GROUPS = ["Crochet Wear", "Yarn & Supplies", "Home Decor", "Accessories"];

const BADGES = ["", "New", "Best Seller"];

export interface ProductFormValues {
  id?: string;
  name?: string;
  slug?: string;
  subtitle?: string;
  category?: string;
  collectionGroup?: string;
  priceBDT?: number;
  priceUSD?: number;
  badge?: string | null;
  rating?: number;
  reviewsCount?: number;
  description?: string;
  stock?: number;
  lowStockAt?: number;
  sizes?: string[];
  colors?: { name: string; hex: string }[];
  gallery?: string[];
  image?: string;
  featured?: boolean;
  isActive?: boolean;
}

/** Resize oversized phone photos cleanly so uploads stay fast and lightweight. */
async function optimizeImageFile(file: File): Promise<File> {
  if (file.size <= 900_000 && ["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return file;
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDim = 1400;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
          resolve(new File([blob], `${baseName}.jpg`, { type: "image/jpeg" }));
        },
        "image/jpeg",
        0.86
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

async function uploadFilesToServer(files: File[]): Promise<string[]> {
  const prepared = await Promise.all(files.map(optimizeImageFile));
  const body = new FormData();
  for (const file of prepared) {
    body.append("files", file);
  }

  const response = await fetch("/api/admin/upload", {
    method: "POST",
    body,
  });

  const json = (await response.json()) as { ok?: boolean; urls?: string[]; error?: string };
  if (!response.ok || !json.ok || !json.urls) {
    throw new Error(json.error || "ছবি upload করা যায়নি।");
  }
  return json.urls;
}

export function ProductForm({
  mode,
  action,
  initial,
}: {
  mode: "create" | "edit";
  action: (state: ProductFormState, formData: FormData) => Promise<ProductFormState>;
  initial?: ProductFormValues;
}) {
  const [state, formAction, pending] = useActionState<ProductFormState, FormData>(action, null);
  const [mainImage, setMainImage] = React.useState<string>(initial?.image || "");
  const [galleryImages, setGalleryImages] = React.useState<string[]>(initial?.gallery || []);
  const [uploadingMain, setUploadingMain] = React.useState(false);
  const [uploadingGalleryCount, setUploadingGalleryCount] = React.useState(0);
  const [uploadError, setUploadError] = React.useState<string | null>(null);
  const [showUrlInputs, setShowUrlInputs] = React.useState(false);
  const [extraUrlDraft, setExtraUrlDraft] = React.useState("");

  const colorsText =
    initial?.colors && initial.colors.length > 0
      ? initial.colors.map((color) => `${color.name} | ${color.hex}`).join("\n")
      : "";

  const isUploading = uploadingMain || uploadingGalleryCount > 0;

  const handleMainPick = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploadError(null);
    setUploadingMain(true);
    try {
      const [url] = await uploadFilesToServer([file]);
      if (url) setMainImage(url);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "মূল ছবি upload ব্যর্থ হয়েছে।");
    } finally {
      setUploadingMain(false);
    }
  };

  const handleGalleryPick = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files || []);
    event.target.value = "";
    if (picked.length === 0) return;

    setUploadError(null);
    setUploadingGalleryCount((count) => count + picked.length);
    try {
      const urls = await uploadFilesToServer(picked);
      if (!mainImage && urls.length > 0) {
        setMainImage(urls[0]);
        if (urls.length > 1) {
          setGalleryImages((prev) => [...prev, ...urls.slice(1)]);
        }
      } else {
        setGalleryImages((prev) => [...prev, ...urls]);
      }
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "অতিরিক্ত ছবি upload ব্যর্থ হয়েছে।");
    } finally {
      setUploadingGalleryCount((count) => Math.max(0, count - picked.length));
    }
  };

  const removeGalleryImage = (index: number) => {
    setGalleryImages((prev) => prev.filter((_, i) => i !== index));
  };

  const makeMainFromGallery = (index: number) => {
    const selected = galleryImages[index];
    if (!selected) return;
    setGalleryImages((prev) => {
      const next = prev.filter((_, i) => i !== index);
      if (mainImage) next.unshift(mainImage);
      return next;
    });
    setMainImage(selected);
  };

  const moveGalleryImage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= galleryImages.length) return;
    setGalleryImages((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const addGalleryUrl = () => {
    const url = extraUrlDraft.trim();
    if (!url) return;
    if (!mainImage) {
      setMainImage(url);
    } else {
      setGalleryImages((prev) => [...prev, url]);
    }
    setExtraUrlDraft("");
  };

  const inputClass =
    "w-full rounded-xl border border-[#DDD0BF] bg-white/75 px-3.5 py-2.5 text-sm text-[#2C221E] placeholder-[#B3A496] focus:border-[#A65E3E] focus:outline-none";
  const labelClass = "mb-1.5 block text-xs font-medium text-[#2C221E]";
  const hintClass = "mt-1 text-[11px] text-[#8A7668]";

  return (
    <div>
      <Link
        href="/admin/products"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#6E5D53] hover:text-[#A65E3E]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All products
      </Link>

      <div className="mb-5">
        <h1 className="font-serif text-2xl sm:text-3xl text-[#2C221E]">
          {mode === "create" ? "নতুন প্রোডাক্ট" : "প্রোডাক্ট এডিট"}
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#6E5D53]">
          গ্যালারি থেকে মূল ছবি ও একাধিক অতিরিক্ত ছবি বেছে নিয়ে সেভ করুন।
        </p>
      </div>

      <form action={formAction} className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {initial?.id && <input type="hidden" name="id" value={initial.id} />}
        <input type="hidden" name="imageUrl" value={mainImage} />
        <input type="hidden" name="gallery" value={galleryImages.join("\n")} />

        <div className="space-y-4 xl:col-span-2">
          <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-4 sm:p-5">
            <h2 className="mb-4 font-serif text-xl text-[#2C221E]">Basic info</h2>

            <div className="space-y-4">
              <div>
                <label htmlFor="name" className={labelClass}>
                  Product name *
                </label>
                <input
                  id="name"
                  name="name"
                  required
                  defaultValue={initial?.name || ""}
                  placeholder="Autumn Harvest Crochet Sweater"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="slug" className={labelClass}>
                    Slug
                  </label>
                  <input
                    id="slug"
                    name="slug"
                    defaultValue={initial?.slug || ""}
                    placeholder="খালি রাখলে নাম থেকে তৈরি হবে"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="subtitle" className={labelClass}>
                    Subtitle
                  </label>
                  <input
                    id="subtitle"
                    name="subtitle"
                    defaultValue={initial?.subtitle || ""}
                    placeholder="100% Organic Yarn, Crafted with Care"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="category" className={labelClass}>
                    Category *
                  </label>
                  <select
                    id="category"
                    name="category"
                    defaultValue={initial?.category || "Sweaters"}
                    className={inputClass}
                  >
                    {CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="collectionGroup" className={labelClass}>
                    Collection group *
                  </label>
                  <select
                    id="collectionGroup"
                    name="collectionGroup"
                    defaultValue={initial?.collectionGroup || "Crochet Wear"}
                    className={inputClass}
                  >
                    {GROUPS.map((group) => (
                      <option key={group} value={group}>
                        {group}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="description" className={labelClass}>
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={4}
                  defaultValue={initial?.description || ""}
                  placeholder="প্রোডাক্টের বর্ণনা..."
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-4 sm:p-5">
            <h2 className="mb-1 font-serif text-xl text-[#2C221E]">Pricing &amp; stock</h2>
            <p className="mb-4 text-[11px] text-[#8A7668]">দাম টাকায় দিন, ডলার শুধু দেখানোর জন্য।</p>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label htmlFor="priceBDT" className={labelClass}>
                  Price (৳) *
                </label>
                <input
                  id="priceBDT"
                  name="priceBDT"
                  type="number"
                  min={0}
                  required
                  defaultValue={initial?.priceBDT ?? 0}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="priceUSD" className={labelClass}>
                  Price ($)
                </label>
                <input
                  id="priceUSD"
                  name="priceUSD"
                  type="number"
                  min={0}
                  defaultValue={initial?.priceUSD ?? 0}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="stock" className={labelClass}>
                  Stock *
                </label>
                <input
                  id="stock"
                  name="stock"
                  type="number"
                  min={0}
                  defaultValue={initial?.stock ?? 0}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="lowStockAt" className={labelClass}>
                  Low stock at
                </label>
                <input
                  id="lowStockAt"
                  name="lowStockAt"
                  type="number"
                  min={0}
                  defaultValue={initial?.lowStockAt ?? 3}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-4 sm:p-5">
            <h2 className="mb-4 font-serif text-xl text-[#2C221E]">Variants</h2>

            <div className="space-y-4">
              <div>
                <label htmlFor="sizes" className={labelClass}>
                  Sizes
                </label>
                <input
                  id="sizes"
                  name="sizes"
                  defaultValue={(initial?.sizes || []).join(", ")}
                  placeholder="S, M, L, XL"
                  className={inputClass}
                />
                <p className={hintClass}>কমা দিয়ে আলাদা করুন। One Size হলে সেটাই লিখুন।</p>
              </div>

              <div>
                <label htmlFor="colors" className={labelClass}>
                  Colors
                </label>
                <textarea
                  id="colors"
                  name="colors"
                  rows={3}
                  defaultValue={colorsText}
                  placeholder={"Sand | #DDD3C2\nCinnamon | #9B6448"}
                  className={inputClass}
                />
                <p className={hintClass}>প্রতি লাইনে একটি: নাম | hex কোড</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-xl text-[#2C221E]">Product photos</h2>
                <p className="text-[11px] text-[#8A7668]">
                  গ্যালারি থেকে মূল ও একাধিক অতিরিক্ত ছবি দিন
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowUrlInputs((value) => !value)}
                className="inline-flex items-center gap-1 rounded-full border border-[#DDD0BF] px-2.5 py-1 text-[10px] font-medium text-[#6E5D53] hover:border-[#A65E3E] hover:text-[#A65E3E]"
              >
                <Link2 className="h-3 w-3" /> {showUrlInputs ? "Hide URL" : "URL"}
              </button>
            </div>

            <p className={labelClass}>মূল ছবি (Main photo) *</p>
            <div className="relative mb-2.5 aspect-square w-full max-w-[260px] mx-auto sm:max-w-none overflow-hidden rounded-2xl border border-[#DDD0BF] bg-[#EFE7DC]">
              {mainImage ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={mainImage}
                    alt="Main product preview"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setMainImage("")}
                    aria-label="Remove main photo"
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#2C221E]/80 text-white shadow hover:bg-[#9A3B2C]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  <span className="absolute left-2 top-2 rounded-full bg-[#2C221E]/80 px-2.5 py-0.5 text-[10px] font-medium text-white">
                    Main
                  </span>
                </>
              ) : (
                <label
                  htmlFor="mainPhotoInput"
                  className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-2 text-[#8A7668] hover:text-[#A65E3E]"
                >
                  {uploadingMain ? (
                    <Loader2 className="h-8 w-8 animate-spin text-[#A65E3E]" />
                  ) : (
                    <ImagePlus className="h-8 w-8" />
                  )}
                  <span className="text-xs font-medium">
                    {uploadingMain ? "Uploading..." : "গ্যালারি থেকে মূল ছবি বাছুন"}
                  </span>
                </label>
              )}

              {uploadingMain && mainImage && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#FAF6F0]/75">
                  <Loader2 className="h-7 w-7 animate-spin text-[#A65E3E]" />
                </div>
              )}
            </div>

            <label
              htmlFor="mainPhotoInput"
              className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-[#A65E3E] bg-white/60 px-4 py-2.5 text-xs font-medium text-[#A65E3E] hover:bg-[#F3E3DA]"
            >
              {uploadingMain ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5" />
              )}
              {uploadingMain
                ? "মূল ছবি upload হচ্ছে..."
                : mainImage
                  ? "মূল ছবি বদলান (Gallery)"
                  : "গ্যালারি থেকে মূল ছবি দিন"}
            </label>
            <input
              id="mainPhotoInput"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleMainPick}
            />

            <div className="mt-5 border-t border-[#E5D9C8] pt-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-medium text-[#2C221E]">
                  অতিরিক্ত ছবি ({galleryImages.length})
                </p>
                <span className="text-[10px] text-[#8A7668]">একসাথে একাধিক সিলেক্ট করা যাবে</span>
              </div>

              <label
                htmlFor="galleryPhotosInput"
                className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-[#D3C2AE] bg-white/50 px-4 py-4 text-center transition-colors hover:border-[#A65E3E] hover:bg-[#F3E3DA]/40"
              >
                {uploadingGalleryCount > 0 ? (
                  <Loader2 className="h-5 w-5 animate-spin text-[#A65E3E]" />
                ) : (
                  <Images className="h-5 w-5 text-[#A65E3E]" />
                )}
                <span className="text-xs font-medium text-[#2C221E]">
                  {uploadingGalleryCount > 0
                    ? `${uploadingGalleryCount}টি ছবি upload হচ্ছে...`
                    : "গ্যালারি থেকে একাধিক ছবি যোগ করুন"}
                </span>
                <span className="text-[10px] text-[#8A7668]">
                  এক ক্লিকে ১টি বা একাধিক ছবি সিলেক্ট করুন
                </span>
              </label>
              <input
                id="galleryPhotosInput"
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                onChange={handleGalleryPick}
              />

              {galleryImages.length > 0 && (
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {galleryImages.map((url, index) => (
                    <div
                      key={`${url.slice(0, 40)}-${index}`}
                      className="group relative aspect-square overflow-hidden rounded-xl border border-[#DDD0BF] bg-[#EFE7DC]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt={`Gallery photo ${index + 1}`}
                        className="h-full w-full object-cover"
                      />

                      <button
                        type="button"
                        onClick={() => removeGalleryImage(index)}
                        aria-label="Remove photo"
                        className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#2C221E]/85 text-white shadow hover:bg-[#9A3B2C]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => makeMainFromGallery(index)}
                        title="মূল ছবি হিসেবে সেট করুন"
                        className="absolute bottom-1 left-1 inline-flex items-center gap-0.5 rounded-full bg-[#2C221E]/80 px-1.5 py-0.5 text-[9px] font-medium text-white hover:bg-[#A65E3E]"
                      >
                        <Star className="h-2.5 w-2.5" /> Main
                      </button>

                      {galleryImages.length > 1 && (
                        <div className="absolute bottom-1 right-1 flex items-center gap-0.5">
                          {index > 0 && (
                            <button
                              type="button"
                              onClick={() => moveGalleryImage(index, -1)}
                              aria-label="Move left"
                              className="flex h-5 w-5 items-center justify-center rounded-full bg-[#2C221E]/75 text-white"
                            >
                              <ChevronLeft className="h-3 w-3" />
                            </button>
                          )}
                          {index < galleryImages.length - 1 && (
                            <button
                              type="button"
                              onClick={() => moveGalleryImage(index, 1)}
                              aria-label="Move right"
                              className="flex h-5 w-5 items-center justify-center rounded-full bg-[#2C221E]/75 text-white"
                            >
                              <ChevronRight className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {showUrlInputs && (
              <div className="mt-4 space-y-2 border-t border-[#E5D9C8] pt-3">
                <label htmlFor="manualMainUrl" className={labelClass}>
                  Main image URL (ঐচ্ছিক)
                </label>
                <input
                  id="manualMainUrl"
                  value={mainImage.startsWith("data:") ? "" : mainImage}
                  onChange={(event) => setMainImage(event.target.value)}
                  placeholder="https://..."
                  className={inputClass}
                />
                <label htmlFor="extraUrlDraft" className={labelClass}>
                  অতিরিক্ত ছবির URL যোগ করুন
                </label>
                <div className="flex gap-2">
                  <input
                    id="extraUrlDraft"
                    value={extraUrlDraft}
                    onChange={(event) => setExtraUrlDraft(event.target.value)}
                    placeholder="https://..."
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={addGalleryUrl}
                    className="shrink-0 rounded-xl border border-[#A65E3E] px-3 py-2 text-xs font-medium text-[#A65E3E] hover:bg-[#F3E3DA]"
                  >
                    Add
                  </button>
                </div>
              </div>
            )}

            {uploadError && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#E7C3BA] bg-[#FBEDEA] px-3 py-2 text-xs text-[#9A3B2C]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-4 sm:p-5">
            <h2 className="mb-3 font-serif text-xl text-[#2C221E]">Display</h2>

            <div className="space-y-3">
              <div>
                <label htmlFor="badge" className={labelClass}>
                  Badge
                </label>
                <select
                  id="badge"
                  name="badge"
                  defaultValue={initial?.badge || ""}
                  className={inputClass}
                >
                  {BADGES.map((badge) => (
                    <option key={badge || "none"} value={badge}>
                      {badge || "None"}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="rating" className={labelClass}>
                    Rating
                  </label>
                  <input
                    id="rating"
                    name="rating"
                    type="number"
                    step="0.1"
                    min={0}
                    max={5}
                    defaultValue={initial?.rating ?? 5}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="reviewsCount" className={labelClass}>
                    Reviews
                  </label>
                  <input
                    id="reviewsCount"
                    name="reviewsCount"
                    type="number"
                    min={0}
                    defaultValue={initial?.reviewsCount ?? 0}
                    className={inputClass}
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 py-0.5 text-xs text-[#5B4B42]">
                <input
                  type="checkbox"
                  name="featured"
                  defaultChecked={initial?.featured ?? false}
                  className="h-4 w-4 rounded border-[#DDD0BF] accent-[#A65E3E]"
                />
                Featured (হোমপেজে দেখাবে)
              </label>

              <label className="flex items-center gap-2.5 py-0.5 text-xs text-[#5B4B42]">
                <input
                  type="checkbox"
                  name="isActive"
                  defaultChecked={initial?.isActive ?? true}
                  className="h-4 w-4 rounded border-[#DDD0BF] accent-[#A65E3E]"
                />
                Active (শপে দেখাবে)
              </label>
            </div>
          </div>

          {state?.error && (
            <div className="flex items-start gap-2 rounded-xl border border-[#E7C3BA] bg-[#FBEDEA] px-3.5 py-2.5 text-xs text-[#9A3B2C]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{state.error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={pending || isUploading}
            className="flex w-full items-center justify-center gap-2 rounded-full btn-espresso py-3.5 text-sm font-medium shadow-md disabled:opacity-60"
          >
            {pending || isUploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {isUploading
              ? "Uploading photos..."
              : pending
                ? "Saving..."
                : mode === "create"
                  ? "Create product"
                  : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
