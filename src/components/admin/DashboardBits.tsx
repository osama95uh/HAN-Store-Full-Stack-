import React from "react";
import type { LucideIcon } from "lucide-react";

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-serif text-3xl text-[#2C221E] sm:text-[2rem]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-[#6E5D53]">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = "terracotta",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  accent?: "terracotta" | "olive" | "blue" | "amber";
}) {
  const accents: Record<string, string> = {
    terracotta: "bg-[#F3E3DA] text-[#A65E3E]",
    olive: "bg-[#EDF0E3] text-[#5A6439]",
    blue: "bg-[#E7EFF7] text-[#2D5B86]",
    amber: "bg-[#FBF1DC] text-[#8A5A12]",
  };

  return (
    <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-4 shadow-[0_8px_24px_-18px_rgba(61,43,31,0.35)] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8A7668]">
            {label}
          </p>
          <p className="mt-2 font-serif text-2xl text-[#2C221E] sm:text-3xl">{value}</p>
          {hint && <p className="mt-1 text-[11px] text-[#8A7668]">{hint}</p>}
        </div>
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${accents[accent]}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}

export function SalesChart({
  series,
}: {
  series: { date: string; total: number; orders: number }[];
}) {
  const max = Math.max(...series.map((item) => item.total), 1);

  return (
    <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-xl text-[#2C221E]">Last 7 days</h2>
          <p className="text-[11px] text-[#8A7668]">গত ৭ দিনের বিক্রি</p>
        </div>
        <span className="rounded-full bg-[#EFE7DC] px-3 py-1 text-[10px] font-medium uppercase tracking-wider text-[#6E5D53]">
          ৳ BDT
        </span>
      </div>

      <div className="mt-5 flex h-40 items-end gap-2 sm:gap-3">
        {series.map((item) => {
          const height = Math.max(4, Math.round((item.total / max) * 100));
          const day = new Date(`${item.date}T00:00:00+06:00`);
          return (
            <div key={item.date} className="group flex flex-1 flex-col items-center gap-2">
              <div className="relative flex w-full flex-1 items-end">
                <div
                  className="w-full rounded-t-lg bg-gradient-to-t from-[#A65E3E] to-[#D49B7F] transition-all group-hover:from-[#8D4C30]"
                  style={{ height: `${height}%` }}
                  title={`${item.orders} orders — ৳ ${item.total.toLocaleString("en-IN")}`}
                />
              </div>
              <span className="text-[10px] text-[#8A7668]">
                {new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short" }).format(day)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
