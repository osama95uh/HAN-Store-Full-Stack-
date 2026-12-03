import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import type { AdminRole } from "@prisma/client";
import { prisma } from "./db";
import { hashPassword, verifyPassword } from "./password";

export const SESSION_COOKIE = "han_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export interface CurrentAdmin {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function getClientMeta() {
  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || headerStore.get("x-real-ip") || "unknown";
  const userAgent = (headerStore.get("user-agent") || "").slice(0, 300);
  return { ip, userAgent };
}

export async function createAdminSession(adminId: string): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  const meta = await getClientMeta();

  await prisma.adminSession.create({
    data: { tokenHash, adminId, expiresAt, ip: meta.ip, userAgent: meta.userAgent },
  });

  const headerStore = await headers();
  const proto = headerStore.get("x-forwarded-proto");
  const origin = headerStore.get("origin");
  const isHttps =
    proto === "https" || (origin ? origin.startsWith("https://") : false);

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: isHttps ? "none" : "lax",
    secure: isHttps,
    path: "/",
    expires: expiresAt,
  });
}

export const getCurrentAdmin = cache(async (): Promise<CurrentAdmin | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.adminSession.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { admin: true },
  });

  if (!session) return null;

  if (session.expiresAt.getTime() <= Date.now() || !session.admin.isActive) {
    await prisma.adminSession.delete({ where: { id: session.id } }).catch(() => undefined);
    return null;
  }

  return {
    id: session.admin.id,
    name: session.admin.name,
    email: session.admin.email,
    role: session.admin.role,
  };
});

export async function requireAdmin(): Promise<CurrentAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export async function requireOwner(): Promise<CurrentAdmin> {
  const admin = await requireAdmin();
  if (admin.role !== "OWNER") redirect("/admin");
  return admin;
}

export async function loginAdmin(
  email: string,
  password: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await prisma.adminUser.findUnique({
    where: { email: email.trim().toLowerCase() },
  });

  if (!admin || !admin.isActive || !verifyPassword(password, admin.passwordHash)) {
    return { ok: false, error: "Email বা password সঠিক নয়।" };
  }

  await Promise.all([
    prisma.adminUser.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    }),
    createAdminSession(admin.id),
  ]);

  after(() => recordAudit(admin.id, "LOGIN", "admin", admin.id));
  return { ok: true };
}

export async function setupOwner(input: {
  name: string;
  email: string;
  password: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const count = await prisma.adminUser.count();
  if (count > 0) {
    return { ok: false, error: "Setup আগেই সম্পন্ন হয়েছে। এখন login করুন।" };
  }

  const admin = await prisma.adminUser.create({
    data: {
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      passwordHash: hashPassword(input.password),
      role: "OWNER",
    },
  });

  await createAdminSession(admin.id);
  after(() => recordAudit(admin.id, "SETUP_OWNER", "admin", admin.id));
  return { ok: true };
}

export async function logoutAdmin(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (token) {
    await prisma.adminSession.deleteMany({ where: { tokenHash: hashToken(token) } });
  }

  cookieStore.delete(SESSION_COOKIE);
}

export async function changeOwnPassword(
  adminId: string,
  currentPassword: string,
  nextPassword: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = await prisma.adminUser.findUnique({ where: { id: adminId } });
  if (!admin) return { ok: false, error: "Admin পাওয়া যায়নি।" };
  if (!verifyPassword(currentPassword, admin.passwordHash)) {
    return { ok: false, error: "বর্তমান password ভুল।" };
  }

  await prisma.adminUser.update({
    where: { id: adminId },
    data: { passwordHash: hashPassword(nextPassword) },
  });

  await prisma.adminSession.deleteMany({ where: { adminId } });
  await recordAudit(adminId, "CHANGE_PASSWORD", "admin", adminId);
  return { ok: true };
}

export async function recordAudit(
  adminId: string | null,
  action: string,
  entity?: string,
  entityId?: string,
  meta?: Record<string, unknown>
): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        adminId,
        action,
        entity,
        entityId,
        meta: meta ? (meta as never) : undefined,
      },
    });
  } catch {
    // Audit logging must never break the main operation.
  }
}
