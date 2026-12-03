import { connection } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";

export const instant = false;

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ changed?: string }>;
}) {
  await connection();
  const admin = await getCurrentAdmin();
  if (admin) redirect("/admin");

  const { changed } = await searchParams;

  return (
    <LoginForm
      notice={changed === "1" ? "Password পরিবর্তন হয়েছে। নতুন password দিয়ে আবার login করুন।" : undefined}
    />
  );
}
