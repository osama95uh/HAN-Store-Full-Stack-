"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Package,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Users,
  UserCog,
  X,
} from "lucide-react";
import { logoutAction } from "@/app/admin/_actions/auth";
import type { CurrentAdmin } from "@/lib/auth";
import { SubmitButton } from "@/components/admin/ButtonBits";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", labelBn: "ড্যাশবোর্ড", icon: LayoutDashboard, ownerOnly: false },
  { href: "/admin/orders", label: "Orders", labelBn: "অর্ডার", icon: ShoppingBag, ownerOnly: false },
  { href: "/admin/products", label: "Products", labelBn: "প্রোডাক্ট", icon: Package, ownerOnly: false },
  { href: "/admin/customers", label: "Customers", labelBn: "কাস্টমার", icon: Users, ownerOnly: false },
  { href: "/admin/admins", label: "Admins", labelBn: "অ্যাডমিন", icon: ShieldCheck, ownerOnly: true },
  { href: "/admin/settings", label: "Settings", labelBn: "সেটিংস", icon: Settings, ownerOnly: false },
  { href: "/admin/account", label: "My Account", labelBn: "অ্যাকাউন্ট", icon: UserCog, ownerOnly: false },
];

export function AdminShell({
  admin,
  children,
}: {
  admin: CurrentAdmin;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);
  const [pendingNav, setPendingNav] = React.useState<{ href: string; from: string } | null>(null);

  const items = NAV_ITEMS.filter((item) => !item.ownerOnly || admin.role === "OWNER");

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const sidebar = (
    <div className="flex h-full flex-col overflow-y-auto">
      <div className="flex items-center justify-between px-5 py-5">
        <Link href="/admin" className="flex flex-col leading-none" onClick={() => setOpen(false)}>
          <span className="font-serif text-2xl text-[#2C221E]">H&amp;N</span>
          <span className="mt-1 text-[10px] uppercase tracking-[0.22em] text-[#8A7668]">
            Admin Panel
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-[#5B4B42] hover:bg-[#EFE7DC]"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {items.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          const navigating =
            pendingNav?.href === item.href && pendingNav.from === pathname && !active;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => {
                setOpen(false);
                if (!active) setPendingNav({ href: item.href, from: pathname });
              }}
              className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                active
                  ? "bg-[#A65E3E] text-white shadow-sm"
                  : navigating
                    ? "bg-[#EFE7DC] text-[#2C221E]"
                    : "text-[#5B4B42] hover:bg-[#EFE7DC] hover:text-[#2C221E]"
              }`}
            >
              {navigating ? (
                <Loader2 className="h-[18px] w-[18px] animate-spin text-[#A65E3E]" />
              ) : (
                <Icon className={`h-[18px] w-[18px] ${active ? "text-white" : "text-[#8A6A52]"}`} />
              )}
              <span className="flex-1">{item.label}</span>
              <span
                className={`text-[10px] ${active ? "text-white/80" : "text-[#A8998C]"}`}
              >
                {item.labelBn}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[#E5D9C8] p-4">
        <Link
          href="/"
          target="_blank"
          className="mb-3 flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-[#6E5D53] hover:bg-[#EFE7DC]"
        >
          <ExternalLink className="h-3.5 w-3.5" /> View storefront
        </Link>

        <div className="flex items-center gap-3 rounded-xl bg-[#EFE7DC] px-3 py-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2C221E] text-sm font-semibold text-white">
            {admin.name.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-[#2C221E]">{admin.name}</p>
            <p className="text-[10px] uppercase tracking-wider text-[#8A7668]">{admin.role}</p>
          </div>
        </div>

        <form action={logoutAction} className="mt-2">
          <SubmitButton
            pendingText="Logging out..."
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#9A3B2C] hover:bg-[#F3E2DC]"
          >
            <LogOut className="h-3.5 w-3.5" /> Logout
          </SubmitButton>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5EFE6] lg:flex">
      <aside className="hidden w-64 shrink-0 border-r border-[#E5D9C8] bg-[#FAF6F0] lg:block print:hidden">
        <div className="sticky top-0 h-screen">{sidebar}</div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-[#2C221E]/40 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative z-10 h-full w-72 max-w-[85vw] bg-[#FAF6F0] shadow-2xl">
            {sidebar}
          </div>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E5D9C8] bg-[#FAF6F0]/95 px-4 backdrop-blur sm:px-6 lg:hidden print:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-lg p-1.5 text-[#2C221E] hover:bg-[#EFE7DC]"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-serif text-lg text-[#2C221E]">H&amp;N Admin</span>
          <span className="rounded-full bg-[#EFE7DC] px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-[#6E5D53]">
            {admin.role}
          </span>
        </header>

        <main className="mx-auto w-full max-w-7xl px-3.5 py-4 sm:px-6 lg:px-8 lg:py-8 print:p-0">
          {children}
        </main>
      </div>
    </div>
  );
}
