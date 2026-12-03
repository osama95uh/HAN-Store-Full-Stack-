"use client";

import React from "react";
import { useActionState } from "react";
import { AlertCircle, Loader2, UserPlus } from "lucide-react";
import { createAdminAction, type AdminFormState } from "@/app/admin/_actions/admins";

export function CreateAdminForm() {
  const [state, formAction, pending] = useActionState<AdminFormState, FormData>(
    createAdminAction,
    null
  );

  const inputClass =
    "w-full rounded-xl border border-[#DDD0BF] bg-white/70 px-3.5 py-2.5 text-sm text-[#2C221E] placeholder-[#B3A496] focus:border-[#A65E3E] focus:outline-none";

  return (
    <form action={formAction} className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="admin-name" className="mb-1.5 block text-xs font-medium text-[#2C221E]">
            Name
          </label>
          <input
            id="admin-name"
            name="name"
            required
            placeholder="Staff name"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="admin-email" className="mb-1.5 block text-xs font-medium text-[#2C221E]">
            Email
          </label>
          <input
            id="admin-email"
            name="email"
            type="email"
            required
            placeholder="staff@hookandneedles.com"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="admin-password" className="mb-1.5 block text-xs font-medium text-[#2C221E]">
            Password
          </label>
          <input
            id="admin-password"
            name="password"
            type="password"
            required
            minLength={8}
            placeholder="কমপক্ষে ৮ অক্ষর"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="admin-role" className="mb-1.5 block text-xs font-medium text-[#2C221E]">
            Role
          </label>
          <select id="admin-role" name="role" defaultValue="STAFF" className={inputClass}>
            <option value="STAFF">Staff — orders/products manage</option>
            <option value="OWNER">Owner — full access</option>
          </select>
        </div>
      </div>

      {state?.error && (
        <div className="flex items-start gap-2 rounded-xl border border-[#E7C3BA] bg-[#FBEDEA] px-3.5 py-2.5 text-xs text-[#9A3B2C]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center gap-2 rounded-full btn-espresso px-5 py-2.5 text-xs font-medium disabled:opacity-60"
      >
        {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UserPlus className="h-3.5 w-3.5" />}
        {pending ? "Creating..." : "Add admin"}
      </button>
    </form>
  );
}
