"use client";

import React from "react";
import { useActionState } from "react";
import { AlertCircle, KeyRound, Loader2 } from "lucide-react";
import { changePasswordAction, type AuthState } from "@/app/admin/_actions/auth";

export function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    changePasswordAction,
    null
  );

  const inputClass =
    "w-full rounded-xl border border-[#DDD0BF] bg-white/70 px-3.5 py-2.5 text-sm text-[#2C221E] placeholder-[#B3A496] focus:border-[#A65E3E] focus:outline-none";

  return (
    <form action={formAction} className="space-y-3">
      <div>
        <label htmlFor="currentPassword" className="mb-1.5 block text-xs font-medium text-[#2C221E]">
          Current password
        </label>
        <input
          id="currentPassword"
          name="currentPassword"
          type="password"
          required
          autoComplete="current-password"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="newPassword" className="mb-1.5 block text-xs font-medium text-[#2C221E]">
          New password
        </label>
        <input
          id="newPassword"
          name="newPassword"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="কমপক্ষে ৮ অক্ষর"
          className={inputClass}
        />
      </div>

      {state?.error && (
        <div className="flex items-start gap-2 rounded-xl border border-[#E7C3BA] bg-[#FBEDEA] px-3.5 py-2.5 text-xs text-[#9A3B2C]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      <p className="rounded-lg bg-[#EFE7DC] px-3 py-2 text-[10px] leading-relaxed text-[#6E5D53]">
        Password বদলালে সব ডিভাইস থেকে logout হয়ে যাবে — আবার নতুন password দিয়ে login করতে হবে।
      </p>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-full btn-espresso px-5 py-2.5 text-xs font-medium disabled:opacity-60"
      >
        {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <KeyRound className="h-3.5 w-3.5" />}
        {pending ? "Updating..." : "Change password"}
      </button>
    </form>
  );
}
