import { connection } from "next/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { SetupForm } from "@/components/admin/SetupForm";

export const instant = false;

export default async function AdminSetupPage() {
  await connection();
  const count = await prisma.adminUser.count();
  if (count > 0) redirect("/admin/login");

  return <SetupForm />;
}
