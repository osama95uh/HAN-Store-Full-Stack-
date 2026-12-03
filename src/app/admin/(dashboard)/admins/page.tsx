import { connection } from "next/server";
import React from "react";
import { CheckCircle2, KeyRound, ShieldCheck, ShieldOff, Trash2, UserCog } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireOwner } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { PageHeader } from "@/components/admin/DashboardBits";
import { ConfirmSubmit, SubmitButton } from "@/components/admin/ButtonBits";
import { CreateAdminForm } from "@/components/admin/CreateAdminForm";
import {
  changeAdminRoleAction,
  deleteAdminAction,
  resetAdminPasswordAction,
  toggleAdminAction,
} from "@/app/admin/_actions/admins";

export const instant = false;

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string; deleted?: string; reset?: string; error?: string }>;
}) {
  await connection();
  const params = await searchParams;
  const owner = await requireOwner();
  const admins = await prisma.adminUser.findMany({ orderBy: { createdAt: "asc" } });

  const errorMessage =
    params.error === "self"
      ? "নিজের অ্যাকাউন্টে এই কাজটি করা যাবে না।"
      : params.error === "last-owner"
        ? "শেষ OWNER অ্যাকাউন্ট ডিলিট করা যাবে না।"
        : params.error === "password"
          ? "Password কমপক্ষে ৮ অক্ষর দিন।"
          : null;

  return (
    <div>
      <PageHeader
        title="Admins"
        subtitle="টিম মেম্বার যোগ করুন, role বদলান এবং password reset করুন।"
        action={
          <span className="rounded-full border border-[#DDD0BF] bg-[#FAF6F0] px-4 py-1.5 text-xs text-[#6E5D53]">
            {admins.length} admin
          </span>
        }
      />

      {params.created === "1" && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-[#BFDCC6] bg-[#EBF5EE] px-4 py-2.5 text-xs text-[#2F6B3D]">
          <CheckCircle2 className="h-4 w-4" /> নতুন admin যোগ হয়েছে।
        </div>
      )}
      {params.deleted === "1" && (
        <div className="mb-4 rounded-xl border border-[#E9C3BA] bg-[#FBEDEA] px-4 py-2.5 text-xs text-[#9A3B2C]">
          Admin ডিলিট করা হয়েছে।
        </div>
      )}
      {params.reset === "1" && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-[#BFDCC6] bg-[#EBF5EE] px-4 py-2.5 text-xs text-[#2F6B3D]">
          <CheckCircle2 className="h-4 w-4" /> Password reset হয়েছে। নতুন password জানিয়ে দিন।
        </div>
      )}
      {errorMessage && (
        <div className="mb-4 rounded-xl border border-[#E9C3BA] bg-[#FBEDEA] px-4 py-2.5 text-xs text-[#9A3B2C]">
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="space-y-3 xl:col-span-2">
          {admins.map((admin) => {
            const isSelf = admin.id === owner.id;
            return (
              <div
                key={admin.id}
                className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-4 sm:p-5"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#2C221E] text-sm font-semibold text-white">
                      {admin.name.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#2C221E]">
                        {admin.name}
                        {isSelf && (
                          <span className="ml-2 rounded-full bg-[#EFE7DC] px-2 py-0.5 text-[9px] uppercase tracking-wider text-[#6E5D53]">
                            You
                          </span>
                        )}
                      </p>
                      <p className="break-all text-[11px] text-[#8A7668]">{admin.email}</p>
                      <p className="mt-0.5 text-[10px] text-[#A8998C]">
                        শেষ login: {formatDate(admin.lastLoginAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                        admin.role === "OWNER"
                          ? "bg-[#F3E3DA] text-[#A65E3E]"
                          : "bg-[#EFE7DC] text-[#5B4B42]"
                      }`}
                    >
                      {admin.role}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                        admin.isActive
                          ? "bg-[#EBF5EE] text-[#2F6B3D]"
                          : "bg-[#FBEDEA] text-[#9A3B2C]"
                      }`}
                    >
                      {admin.isActive ? "Active" : "Disabled"}
                    </span>
                  </div>
                </div>

                {!isSelf && (
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E5D9C8] pt-3">
                    <form action={changeAdminRoleAction} className="flex items-center gap-1.5">
                      <input type="hidden" name="id" value={admin.id} />
                      <input
                        type="hidden"
                        name="role"
                        value={admin.role === "OWNER" ? "STAFF" : "OWNER"}
                      />
                      <SubmitButton
                        pendingText="Saving..."
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD0BF] px-3 py-1.5 text-[11px] font-medium text-[#5B4B42] hover:border-[#A65E3E] hover:text-[#A65E3E]"
                      >
                        <UserCog className="h-3 w-3" />
                        Make {admin.role === "OWNER" ? "Staff" : "Owner"}
                      </SubmitButton>
                    </form>

                    <form action={toggleAdminAction}>
                      <input type="hidden" name="id" value={admin.id} />
                      <input type="hidden" name="next" value={admin.isActive ? "false" : "true"} />
                      <SubmitButton
                        pendingText="Updating..."
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD0BF] px-3 py-1.5 text-[11px] font-medium text-[#5B4B42] hover:border-[#A65E3E] hover:text-[#A65E3E]"
                      >
                        {admin.isActive ? (
                          <>
                            <ShieldOff className="h-3 w-3" /> Disable
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="h-3 w-3" /> Enable
                          </>
                        )}
                      </SubmitButton>
                    </form>

                    <form action={deleteAdminAction}>
                      <input type="hidden" name="id" value={admin.id} />
                      <ConfirmSubmit
                        message={`${admin.email} অ্যাকাউন্টটি ডিলিট করবেন?`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#E9C3BA] px-3 py-1.5 text-[11px] font-medium text-[#9A3B2C] hover:bg-[#FBEDEA]"
                      >
                        <Trash2 className="h-3 w-3" /> Delete
                      </ConfirmSubmit>
                    </form>
                  </div>
                )}

                {!isSelf && (
                  <form
                    action={resetAdminPasswordAction}
                    className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-center"
                  >
                    <input type="hidden" name="id" value={admin.id} />
                    <div className="relative min-w-0 flex-1">
                      <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9A8677]" />
                      <input
                        name="password"
                        type="password"
                        minLength={8}
                        required
                        placeholder="নতুন password সেট করুন"
                        className="w-full rounded-lg border border-[#DDD0BF] bg-white/70 py-2 pl-8 pr-3 text-xs text-[#2C221E] placeholder-[#B3A496] focus:border-[#A65E3E] focus:outline-none sm:py-1.5 sm:text-[11px]"
                      />
                    </div>
                    <SubmitButton
                      pendingText="Resetting..."
                      className="w-full rounded-full bg-[#2C221E] px-3.5 py-2 text-[11px] font-medium text-white hover:bg-[#3D2B1F] sm:w-auto sm:py-1.5"
                    >
                      Reset password
                    </SubmitButton>
                  </form>
                )}
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-4 sm:p-5">
          <h2 className="font-serif text-xl text-[#2C221E]">Add new admin</h2>
          <p className="mb-4 text-[11px] text-[#8A7668]">
            OWNER সব কিছু করতে পারে; STAFF অর্ডার ও প্রোডাক্ট ম্যানেজ করতে পারে।
          </p>
          <CreateAdminForm />
        </div>
      </div>
    </div>
  );
}
