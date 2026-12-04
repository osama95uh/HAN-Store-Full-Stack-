"use server";

import { after } from "next/server";
import { revalidatePath, updateTag } from "next/cache";
import { recordAudit, requireAdmin } from "@/lib/auth";
import { settingsSchema } from "@/lib/validation";
import { saveSettings, type StoreSettings } from "@/lib/settings";

export type SettingsState = { error?: string; success?: string } | null;

function readSettings(formData: FormData): StoreSettings {
  const text = (key: string) => String(formData.get(key) || "").trim();

  return {
    storeName: text("storeName"),
    phone: text("phone"),
    email: text("email"),
    address: text("address"),
    facebook: text("facebook"),
    instagram: text("instagram"),
    deliveryInsideDhaka: Number(formData.get("deliveryInsideDhaka") || 0),
    deliveryOutsideDhaka: Number(formData.get("deliveryOutsideDhaka") || 0),
    freeShippingThreshold: Number(formData.get("freeShippingThreshold") || 0),
    discountFlat: Number(formData.get("discountFlat") || 0),
    bkashNumber: text("bkashNumber"),
    nagadNumber: text("nagadNumber"),
    paymentInstructions: text("paymentInstructions"),
    telegramChatId: text("telegramChatId"),
    lowStockThreshold: Number(formData.get("lowStockThreshold") || 0),
  };
}

export async function saveSettingsAction(
  _previous: SettingsState,
  formData: FormData
): Promise<SettingsState> {
  const admin = await requireAdmin();

  const parsed = settingsSchema.safeParse(readSettings(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "তথ্য সঠিক নয়" };
  }

  try {
    await saveSettings(parsed.data);
  } catch (error) {
    console.error("[saveSettings]", error);
    return { error: "সেটিংস সেভ করা যায়নি। আবার চেষ্টা করুন।" };
  }

  after(() => recordAudit(admin.id, "UPDATE_SETTINGS", "setting", "store"));

  try {
    updateTag("settings");
    revalidatePath("/admin/settings");
    revalidatePath("/contact");
    revalidatePath("/checkout");
    revalidatePath("/", "layout");
  } catch (error) {
    console.warn("[saveSettings] cache revalidation warning:", error);
  }

  return { success: "সেটিংস সেভ হয়েছে।" };
}
