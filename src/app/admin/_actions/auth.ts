"use server";

import { redirect } from "next/navigation";
import { adminLoginSchema, adminSetupSchema } from "@/lib/validation";
import {
  changeOwnPassword,
  getClientMeta,
  loginAdmin,
  logoutAdmin,
  requireAdmin,
  setupOwner,
} from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";

export type AuthState = { error?: string } | null;

export async function loginAction(
  _previous: AuthState,
  formData: FormData
): Promise<AuthState> {
  const parsed = adminLoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "তথ্য সঠিক নয়" };
  }

  const meta = await getClientMeta();
  const limit = rateLimit(`admin-login:${meta.ip}`, 8, 15 * 60 * 1000);
  if (!limit.allowed) {
    return { error: "অনেকবার ভুল চেষ্টা হয়েছে। ১৫ মিনিট পর আবার চেষ্টা করুন।" };
  }

  const result = await loginAdmin(parsed.data.email, parsed.data.password);
  if (!result.ok) return { error: result.error };

  redirect("/admin");
}

export async function setupAction(
  _previous: AuthState,
  formData: FormData
): Promise<AuthState> {
  const parsed = adminSetupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "তথ্য সঠিক নয়" };
  }

  if (parsed.data.password.length < 8) {
    return { error: "Password কমপক্ষে ৮ অক্ষর দিন।" };
  }

  const result = await setupOwner(parsed.data);
  if (!result.ok) return { error: result.error };

  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await logoutAdmin();
  redirect("/admin/login");
}

export async function changePasswordAction(
  _previous: AuthState,
  formData: FormData
): Promise<AuthState> {
  const admin = await requireAdmin();
  const current = String(formData.get("currentPassword") || "");
  const next = String(formData.get("newPassword") || "");

  if (next.length < 8) return { error: "নতুন password কমপক্ষে ৮ অক্ষর দিন।" };
  if (current === next) return { error: "নতুন password আগেরটার মতো হতে পারবে না।" };

  const result = await changeOwnPassword(admin.id, current, next);
  if (!result.ok) return { error: result.error };

  redirect("/admin/login?changed=1");
}
