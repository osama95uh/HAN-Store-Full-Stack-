import React from "react";
import { BotanicalCorner } from "@/components/BrandMark";

export default function AdminAuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F5EFE6] px-4 py-10">
      <BotanicalCorner position="top-left" />
      <BotanicalCorner position="top-right" className="opacity-60" />
      <BotanicalCorner position="bottom-left" className="opacity-60" />
      <BotanicalCorner position="bottom-right" />
      <div className="relative z-10 flex w-full justify-center">{children}</div>
    </div>
  );
}
