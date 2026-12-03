import React from "react";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/format";

const TONE_CLASSES: Record<string, string> = {
  amber: "border-[#EAD6AC] bg-[#FBF1DC] text-[#8A5A12]",
  blue: "border-[#BFD3E8] bg-[#EAF1F9] text-[#2D5B86]",
  violet: "border-[#D4C8EA] bg-[#F1ECFA] text-[#5B3E9A]",
  cyan: "border-[#B9DEE5] bg-[#E7F6F8] text-[#246673]",
  green: "border-[#BFDCC6] bg-[#EBF5EE] text-[#2F6B3D]",
  red: "border-[#E9C3BA] bg-[#FBEDEA] text-[#9A3B2C]",
  slate: "border-[#D8D2CA] bg-[#F2EFEB] text-[#5B4B42]",
};

export function StatusBadge({ label, tone = "slate" }: { label: string; tone?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
        TONE_CLASSES[tone] || TONE_CLASSES.slate
      }`}
    >
      {label}
    </span>
  );
}

export function OrderStatusBadge({ status }: { status: string }) {
  const item = ORDER_STATUS_LABELS[status];
  return <StatusBadge label={item?.en || status} tone={item?.tone || "slate"} />;
}

export function PaymentStatusBadge({ status }: { status: string }) {
  const item = PAYMENT_STATUS_LABELS[status];
  return <StatusBadge label={item?.en || status} tone={item?.tone || "slate"} />;
}
