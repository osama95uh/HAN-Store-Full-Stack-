"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { recordAudit, requireOwner } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { adminCreateSchema } from "@/lib/validation";

export type AdminFormState = { error?: string } | null;

export async function createAdminAction(
  _previous: AdminFormState,
  formData: FormData
): Promise<AdminFormState> {
  const owner = await requireOwner();

  const parsed = adminCreateSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role") || "STAFF",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "তথ্য সঠিক নয়" };
  }

  if (parsed.data.password.length < 8) {
    return { error: "Password কমপক্ষে ৮ অক্ষর দিন।" };
  }

  const email = parsed.data.email.trim().toLowerCase();
  const existing = await prisma.adminUser.findUnique({ where: { email } });
  if (existing) {
    return { error: "এই email দিয়ে আগে থেকেই একটি অ্যাকাউন্ট আছে।" };
  }

  const admin = await prisma.adminUser.create({
    data: {
      name: parsed.data.name.trim(),
      email,
      passwordHash: hashPassword(parsed.data.password),
      role: parsed.data.role,
    },
  });

  after(() =>
    recordAudit(owner.id, "CREATE_ADMIN", "admin", admin.id, {
      email,
      role: parsed.data.role,
    })
  );

  revalidatePath("/admin/admins");
  redirect("/admin/admins?created=1");
}

export async function toggleAdminAction(formData: FormData): Promise<void> {
  const owner = await requireOwner();
  const id = String(formData.get("id") || "");
  const next = String(formData.get("next") || "true") === "true";

  if (!id) redirect("/admin/admins");

  const target = await prisma.adminUser.findUnique({ where: { id } });
  if (!target) redirect("/admin/admins");

  if (target.role === "OWNER" && target.id === owner.id && !next) {
    redirect("/admin/admins?error=self");
  }

  if (target.role === "OWNER" && !next) {
    const ownerCount = await prisma.adminUser.count({ where: { role: "OWNER", isActive: true } });
    if (ownerCount <= 1) redirect("/admin/admins?error=last-owner");
  }

  await prisma.adminUser.update({ where: { id }, data: { isActive: next } });
  if (!next) {
    await prisma.adminSession.deleteMany({ where: { adminId: id } });
  }

  after(() => recordAudit(owner.id, next ? "ENABLE_ADMIN" : "DISABLE_ADMIN", "admin", id));
  revalidatePath("/admin/admins");
  redirect("/admin/admins");
}

export async function changeAdminRoleAction(formData: FormData): Promise<void> {
  const owner = await requireOwner();
  const id = String(formData.get("id") || "");
  const role = String(formData.get("role") || "");

  if (!id || !["OWNER", "STAFF"].includes(role)) redirect("/admin/admins");
  if (id === owner.id) redirect("/admin/admins?error=self");

  const target = await prisma.adminUser.findUnique({ where: { id } });
  if (!target) redirect("/admin/admins");

  if (target.role === "OWNER" && role === "STAFF") {
    const ownerCount = await prisma.adminUser.count({ where: { role: "OWNER", isActive: true } });
    if (ownerCount <= 1) redirect("/admin/admins?error=last-owner");
  }

  await prisma.adminUser.update({ where: { id }, data: { role: role as "OWNER" | "STAFF" } });
  after(() => recordAudit(owner.id, "CHANGE_ADMIN_ROLE", "admin", id, { role }));
  revalidatePath("/admin/admins");
  redirect("/admin/admins");
}

export async function resetAdminPasswordAction(formData: FormData): Promise<void> {
  const owner = await requireOwner();
  const id = String(formData.get("id") || "");
  const password = String(formData.get("password") || "");

  if (!id) redirect("/admin/admins");
  if (password.length < 8) redirect("/admin/admins?error=password");

  await prisma.adminUser.update({
    where: { id },
    data: { passwordHash: hashPassword(password) },
  });
  await prisma.adminSession.deleteMany({ where: { adminId: id } });
  after(() => recordAudit(owner.id, "RESET_ADMIN_PASSWORD", "admin", id));
  revalidatePath("/admin/admins");
  redirect("/admin/admins?reset=1");
}

export async function deleteAdminAction(formData: FormData): Promise<void> {
  const owner = await requireOwner();
  const id = String(formData.get("id") || "");

  if (!id || id === owner.id) redirect("/admin/admins?error=self");

  const target = await prisma.adminUser.findUnique({ where: { id } });
  if (!target) redirect("/admin/admins");

  if (target.role === "OWNER") {
    const ownerCount = await prisma.adminUser.count({ where: { role: "OWNER", isActive: true } });
    if (ownerCount <= 1) redirect("/admin/admins?error=last-owner");
  }

  await prisma.adminUser.delete({ where: { id } });
  after(() => recordAudit(owner.id, "DELETE_ADMIN", "admin", id, { email: target.email }));
  revalidatePath("/admin/admins");
  redirect("/admin/admins?deleted=1");
}
