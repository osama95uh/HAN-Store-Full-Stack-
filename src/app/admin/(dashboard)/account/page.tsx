import React from "react";
import { connection } from "next/server";
import { Mail, ShieldCheck, User } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/admin/DashboardBits";
import { ChangePasswordForm } from "@/components/admin/ChangePasswordForm";

export const instant = false;

export default async function AdminAccountPage() {
  await connection();
  const admin = await requireAdmin();
  const record = await prisma.adminUser.findUnique({ where: { id: admin.id } });

  return (
    <div>
      <PageHeader title="My Account" subtitle="নিজের প্রোফাইল ও password ম্যানেজ করুন।" />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-4 sm:p-5">
          <h2 className="font-serif text-xl text-[#2C221E]">Profile</h2>
          <div className="mt-4 space-y-3 text-xs text-[#5B4B42]">
            <div className="flex items-center gap-3 rounded-xl bg-[#EFE7DC] px-3.5 py-2.5">
              <User className="h-4 w-4 shrink-0 text-[#8A6A52]" />
              <span className="text-[#8A7668]">Name</span>
              <span className="ml-auto min-w-0 truncate font-medium text-[#2C221E]">
                {admin.name}
              </span>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-[#EFE7DC] px-3.5 py-2.5">
              <Mail className="h-4 w-4 shrink-0 text-[#8A6A52]" />
              <span className="text-[#8A7668]">Email</span>
              <span className="ml-auto min-w-0 break-all text-right font-medium text-[#2C221E]">
                {admin.email}
              </span>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-[#EFE7DC] px-3.5 py-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#8A6A52]" />
              <span className="text-[#8A7668]">Role</span>
              <span className="ml-auto font-medium text-[#2C221E]">{admin.role}</span>
            </div>
            <p className="text-[11px] text-[#8A7668]">
              Last login: {formatDate(record?.lastLoginAt)}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-4 sm:p-5">
          <h2 className="font-serif text-xl text-[#2C221E]">Change password</h2>
          <p className="mb-4 text-[11px] text-[#8A7668]">
            নিরাপত্তার জন্য নিয়মিত password বদলান।
          </p>
          <ChangePasswordForm />
        </div>
      </div>
    </div>
  );
}
