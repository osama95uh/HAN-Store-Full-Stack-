export const DHAKA_TIMEZONE = "Asia/Dhaka";

export function formatBDT(amount: number): string {
  return `৳ ${Number(amount || 0).toLocaleString("en-IN")}`;
}

export function formatUSD(amount: number): string {
  return `$${Number(amount || 0).toFixed(2)}`;
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: DHAKA_TIMEZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function formatShortDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: DHAKA_TIMEZONE,
    day: "2-digit",
    month: "short",
  }).format(new Date(date));
}

export function formatTime(date: Date | string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: DHAKA_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export const ORDER_STATUS_LABELS: Record<string, { en: string; bn: string; tone: string }> = {
  PENDING: { en: "Pending", bn: "নতুন", tone: "amber" },
  CONFIRMED: { en: "Confirmed", bn: "কনফার্ম", tone: "blue" },
  PACKED: { en: "Packed", bn: "প্যাকড", tone: "violet" },
  SHIPPED: { en: "Shipped", bn: "শিপড", tone: "cyan" },
  DELIVERED: { en: "Delivered", bn: "ডেলিভারড", tone: "green" },
  CANCELLED: { en: "Cancelled", bn: "বাতিল", tone: "red" },
};

export const PAYMENT_STATUS_LABELS: Record<string, { en: string; bn: string; tone: string }> = {
  UNPAID: { en: "Unpaid", bn: "বাকি", tone: "amber" },
  PAID: { en: "Paid", bn: "পেইড", tone: "green" },
  REFUNDED: { en: "Refunded", bn: "ফেরত", tone: "red" },
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  COD: "Cash on Delivery",
  BKASH: "bKash",
  NAGAD: "Nagad",
  CARD: "Card",
};

export const DELIVERY_AREA_LABELS: Record<string, string> = {
  INSIDE_DHAKA: "Inside Dhaka",
  OUTSIDE_DHAKA: "Outside Dhaka",
};

export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PACKED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
] as const;

export function orderStatusLabel(status: string): string {
  const item = ORDER_STATUS_LABELS[status];
  return item ? `${item.en} · ${item.bn}` : status;
}
