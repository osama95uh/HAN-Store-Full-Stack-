import { cacheLife, cacheTag } from "next/cache";
import type { Prisma } from "@prisma/client";
import { prisma } from "./db";

export interface StoreSettings {
  storeName: string;
  phone: string;
  email: string;
  address: string;
  facebook: string;
  instagram: string;
  deliveryInsideDhaka: number;
  deliveryOutsideDhaka: number;
  freeShippingThreshold: number;
  discountFlat: number;
  bkashNumber: string;
  nagadNumber: string;
  paymentInstructions: string;
  telegramChatId: string;
  lowStockThreshold: number;
}

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: "H&N — Hook & Needles",
  phone: "01882806631",
  email: "hello@hookandneedles.com",
  address: "Dhaka, Bangladesh",
  facebook: "",
  instagram: "",
  deliveryInsideDhaka: 80,
  deliveryOutsideDhaka: 150,
  freeShippingThreshold: 5000,
  discountFlat: 0,
  bkashNumber: "",
  nagadNumber: "",
  paymentInstructions: "",
  telegramChatId: "",
  lowStockThreshold: 3,
};

function asString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown, fallback: number): number {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export async function getSettings(): Promise<StoreSettings> {
  let rows = await prisma.setting.findMany();
  let map = new Map(rows.map((row) => [row.key, row.value]));

  if (Number(map.get("catalogSyncVersion") ?? 0) < 2) {
    const { ensureLatestCatalogSynced } = await import("./products");
    await ensureLatestCatalogSynced();
    rows = await prisma.setting.findMany();
    map = new Map(rows.map((row) => [row.key, row.value]));
  }

  const rawPhone = map.get("phone");
  const effectivePhone =
    typeof rawPhone === "string" && rawPhone.trim() === "+880 1700-000000"
      ? DEFAULT_SETTINGS.phone
      : asString(rawPhone, DEFAULT_SETTINGS.phone);

  return {
    storeName: asString(map.get("storeName"), DEFAULT_SETTINGS.storeName),
    phone: effectivePhone,
    email: asString(map.get("email"), DEFAULT_SETTINGS.email),
    address: asString(map.get("address"), DEFAULT_SETTINGS.address),
    facebook: asString(map.get("facebook"), DEFAULT_SETTINGS.facebook),
    instagram: asString(map.get("instagram"), DEFAULT_SETTINGS.instagram),
    deliveryInsideDhaka: asNumber(map.get("deliveryInsideDhaka"), DEFAULT_SETTINGS.deliveryInsideDhaka),
    deliveryOutsideDhaka: asNumber(map.get("deliveryOutsideDhaka"), DEFAULT_SETTINGS.deliveryOutsideDhaka),
    freeShippingThreshold: asNumber(map.get("freeShippingThreshold"), DEFAULT_SETTINGS.freeShippingThreshold),
    discountFlat: asNumber(map.get("discountFlat"), DEFAULT_SETTINGS.discountFlat),
    bkashNumber: asString(map.get("bkashNumber"), DEFAULT_SETTINGS.bkashNumber),
    nagadNumber: asString(map.get("nagadNumber"), DEFAULT_SETTINGS.nagadNumber),
    paymentInstructions: asString(map.get("paymentInstructions"), DEFAULT_SETTINGS.paymentInstructions),
    telegramChatId: asString(map.get("telegramChatId"), DEFAULT_SETTINGS.telegramChatId),
    lowStockThreshold: asNumber(map.get("lowStockThreshold"), DEFAULT_SETTINGS.lowStockThreshold),
  };
}

/** Cached settings for public storefront pages. */
export async function getCachedSettings(): Promise<StoreSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");
  return getSettings();
}

export async function saveSettings(input: StoreSettings): Promise<void> {
  const entries = Object.entries(input) as [keyof StoreSettings, StoreSettings[keyof StoreSettings]][];

  try {
    await prisma.$transaction(
      async (tx) => {
        await Promise.all(
          entries.map(([key, value]) =>
            tx.setting.upsert({
              where: { key },
              create: { key, value: value as Prisma.InputJsonValue },
              update: { value: value as Prisma.InputJsonValue },
            })
          )
        );
      },
      { timeout: 20_000 }
    );
  } catch (txError) {
    console.warn("[saveSettings] transaction retry with direct upserts:", txError);
    await Promise.all(
      entries.map(([key, value]) =>
        prisma.setting.upsert({
          where: { key },
          create: { key, value: value as Prisma.InputJsonValue },
          update: { value: value as Prisma.InputJsonValue },
        })
      )
    );
  }
}

export interface PublicSettings {
  storeName: string;
  phone: string;
  email: string;
  address: string;
  facebook: string;
  instagram: string;
  deliveryInsideDhaka: number;
  deliveryOutsideDhaka: number;
  freeShippingThreshold: number;
  discountFlat: number;
  bkashNumber: string;
  nagadNumber: string;
  paymentInstructions: string;
}

export async function getPublicSettings(): Promise<PublicSettings> {
  const settings = await getSettings();
  return {
    storeName: settings.storeName,
    phone: settings.phone,
    email: settings.email,
    address: settings.address,
    facebook: settings.facebook,
    instagram: settings.instagram,
    deliveryInsideDhaka: settings.deliveryInsideDhaka,
    deliveryOutsideDhaka: settings.deliveryOutsideDhaka,
    freeShippingThreshold: settings.freeShippingThreshold,
    discountFlat: settings.discountFlat,
    bkashNumber: settings.bkashNumber,
    nagadNumber: settings.nagadNumber,
    paymentInstructions: settings.paymentInstructions,
  };
}
