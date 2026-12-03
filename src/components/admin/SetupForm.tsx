"use client";

import React from "react";
import Link from "next/link";
import { useActionState } from "react";
import { AlertCircle, ArrowRight, Loader2, LockKeyhole, Mail, User } from "lucide-react";
import { setupAction, type AuthState } from "@/app/admin/_actions/auth";

export function SetupForm() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(setupAction, null);

  return (
    <div className="w-full max-w-md">
      <div className="mb-6 text-center">
        <span className="font-serif text-4xl text-[#2C221E]">H&amp;N</span>
        <h1 className="mt-4 font-serif text-3xl text-[#2C221E]">Create Owner Account</h1>
        <p className="mt-1.5 text-sm text-[#6E5D53]">
          এটি প্রথম ও সবচেয়ে গুরুত্বপূর্ণ অ্যাডমিন অ্যাকাউন্ট।
        </p>
      </div>

      <div className="rounded-3xl border border-[#E5D9C8] bg-[#FAF6F0]/95 p-6 shadow-[0_18px_45px_-22px_rgba(61,43,31,0.35)] sm:p-8">
        <form action={formAction} className="space-y-4">
          <div>
            <label htmlFor="name" className="mb-1.5 block text-xs font-medium text-[#2C221E]">
              Your Name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A8677]" />
              <input
                id="name"
                name="name"
                type="text"
                required
                placeholder="Store Owner"
                className="w-full rounded-xl border border-[#DDD0BF] bg-white/70 py-2.5 pl-10 pr-3.5 text-sm text-[#2C221E] placeholder-[#B3A496] focus:border-[#A65E3E] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-[#2C221E]">
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A8677]" />
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="admin@hookandneedles.com"
                className="w-full rounded-xl border border-[#DDD0BF] bg-white/70 py-2.5 pl-10 pr-3.5 text-sm text-[#2C221E] placeholder-[#B3A496] focus:border-[#A65E3E] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-[#2C221E]">
              Password
            </label>
            <div className="relative">
              <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A8677]" />
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                placeholder="কমপক্ষে ৮ অক্ষর"
                className="w-full rounded-xl border border-[#DDD0BF] bg-white/70 py-2.5 pl-10 pr-3.5 text-sm text-[#2C221E] placeholder-[#B3A496] focus:border-[#A65E3E] focus:outline-none"
              />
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
            className="flex w-full items-center justify-center gap-2 rounded-full btn-espresso py-3 text-sm font-medium shadow-md disabled:opacity-60"
          >
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {pending ? "Creating..." : "Create Owner Account"}
            {!pending && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>
      </div>

      <p className="mt-5 text-center text-[11px] text-[#8A7668]">
        <Link href="/admin/login" className="hover:text-[#A65E3E]">
          Already have an account? Login →
        </Link>
      </p>
    </div>
  );
}
