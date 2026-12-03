import React from "react";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";

export const instant = false;

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const admin = await requireAdmin();
  return <AdminShell admin={admin}>{children}</AdminShell>;
}
