"use client";

import React from "react";
import Link from "next/link";
import { useActionState } from "react";
import { AlertCircle, ArrowLeft, ImagePlus, Loader2, Save } from "lucide-react";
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
  const [preview, setPreview] = React.useState<string>(initial?.image || "");

  const colorsText =
    initial?.colors && initial.colors.length > 0
      ? initial.colors.map((color) => `${color.name} | ${color.hex}`).join("\n")
      : "";

  const inputClass =
    "w-full rounded-xl border border-[#DDD0BF] bg-white/70 px-3.5 py-2.5 text-sm text-[#2C221E] placeholder-[#B3A496] focus:border-[#A65E3E] focus:outline-none";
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
        <h1 className="font-serif text-3xl text-[#2C221E]">
          {mode === "create" ? "নতুন প্রোডাক্ট" : "প্রোডাক্ট এডিট"}
        </h1>
        <p className="mt-1 text-sm text-[#6E5D53]">
          ছবি, দাম, স্টক ও ভ্যারিয়েন্ট ঠিক করে সেভ করুন।
        </p>
      </div>

      <form action={formAction} className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {initial?.id && <input type="hidden" name="id" value={initial.id} />}

        <div className="space-y-4 xl:col-span-2">
          <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-5">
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
                  rows={5}
                  defaultValue={initial?.description || ""}
                  placeholder="প্রোডাক্টের বর্ণনা..."
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-5">
            <h2 className="mb-1 font-serif text-xl text-[#2C221E]">Pricing & stock</h2>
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

          <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-5">
            <h2 className="mb-4 font-serif text-xl text-[#2C221E]">Variants & gallery</h2>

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

              <div>
                <label htmlFor="gallery" className={labelClass}>
                  Gallery URLs
                </label>
                <textarea
                  id="gallery"
                  name="gallery"
                  rows={3}
                  defaultValue={(initial?.gallery || []).join("\n")}
                  placeholder="প্রতি লাইনে একটি ছবির URL"
                  className={inputClass}
                />
                <p className={hintClass}>প্রোডাক্টের মূল ছবি আলাদা; এগুলো অতিরিক্ত ছবি।</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-5">
            <h2 className="mb-3 font-serif text-xl text-[#2C221E]">Product image</h2>

            <div className="relative mb-3 aspect-square w-full overflow-hidden rounded-2xl border border-[#DDD0BF] bg-[#EFE7DC]">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="Product preview" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#A8998C]">
                  <ImagePlus className="h-8 w-8" />
                  <span className="text-[11px]">No image yet</span>
                </div>
              )}
            </div>

            <label
              htmlFor="imageFile"
              className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-[#A65E3E] px-4 py-2 text-xs font-medium text-[#A65E3E] hover:bg-[#F3E3DA]"
            >
              <ImagePlus className="h-3.5 w-3.5" /> ছবি upload করুন
            </label>
            <input
              id="imageFile"
              name="imageFile"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) setPreview(URL.createObjectURL(file));
              }}
            />
            <p className={hintClass}>JPG/PNG/WEBP, সর্বোচ্চ ৫ MB। Supabase Storage-এ যাবে।</p>

            <div className="mt-3">
              <label htmlFor="imageUrl" className={labelClass}>
                অথবা Image URL
              </label>
              <input
                id="imageUrl"
                name="imageUrl"
                defaultValue={initial?.image || ""}
                placeholder="https://..."
                className={inputClass}
                onChange={(event) => {
                  if (event.target.value) setPreview(event.target.value);
                }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-5">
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

              <label className="flex items-center gap-2 text-xs text-[#5B4B42]">
                <input
                  type="checkbox"
                  name="featured"
                  defaultChecked={initial?.featured ?? false}
                  className="h-4 w-4 rounded border-[#DDD0BF] accent-[#A65E3E]"
                />
                Featured (হোমপেজে দেখাবে)
              </label>

              <label className="flex items-center gap-2 text-xs text-[#5B4B42]">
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
            disabled={pending}
            className="flex w-full items-center justify-center gap-2 rounded-full btn-espresso py-3 text-sm font-medium shadow-md disabled:opacity-60"
          >
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {pending ? "Saving..." : mode === "create" ? "Create product" : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
