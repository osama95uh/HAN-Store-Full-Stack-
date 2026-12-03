import React from "react";

export default function AdminDashboardLoading() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-2">
          <div className="h-8 w-44 rounded-xl bg-[#E5D9C8]" />
          <div className="h-4 w-72 rounded-lg bg-[#EFE7DC]" />
        </div>
        <div className="h-9 w-28 rounded-full bg-[#E5D9C8]" />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-28 rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-5"
          >
            <div className="h-3 w-24 rounded bg-[#EFE7DC]" />
            <div className="mt-4 h-7 w-20 rounded bg-[#E5D9C8]" />
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-5">
        <div className="h-5 w-36 rounded bg-[#E5D9C8]" />
        <div className="mt-4 space-y-3">
          {[0, 1, 2, 3, 4].map((row) => (
            <div key={row} className="h-12 rounded-xl bg-[#EFE7DC]/70" />
          ))}
        </div>
      </div>
    </div>
  );
}
