import type { Prisma } from "@prisma/client";
import { prisma } from "./db";
import { getSettings } from "./settings";
import {
  DELIVERY_AREA_LABELS,
  formatBDT,
  formatDate,
  PAYMENT_METHOD_LABELS,
} from "./format";

type OrderWithItems = Prisma.OrderGetPayload<{ include: { items: true } }>;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildOrderMessage(order: OrderWithItems): string {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const shownItems = order.items.slice(0, 20);
  const remaining = order.items.length - shownItems.length;

  const lines: string[] = [
    "🧶 <b>নতুন অর্ডার — H&amp;N</b>",
    "",
    `<b>Order:</b> <code>${escapeHtml(order.orderNumber)}</code>`,
    `<b>Status:</b> ${order.status}`,
    `<b>Time:</b> ${formatDate(order.createdAt)}`,
    "",
    "<b>👤 Customer</b>",
    escapeHtml(order.customerName),
    `📞 ${escapeHtml(order.phone)}`,
    order.email ? `✉️ ${escapeHtml(order.email)}` : "",
    `📍 ${escapeHtml(order.address)}`,
    `🚚 ${DELIVERY_AREA_LABELS[order.area] || order.area}`,
    "",
    "<b>🛍️ Items</b>",
  ].filter(Boolean);

  shownItems.forEach((item, index) => {
    lines.push(
      `${index + 1}. <b>${escapeHtml(item.name)}</b>`,
      `   ${escapeHtml(item.size)} · ${escapeHtml(item.color)} · ×${item.quantity} — ${formatBDT(item.lineTotalBDT)}`
    );
  });

  if (remaining > 0) {
    lines.push(`   …আরও ${remaining} টি আইটেম`);
  }

  lines.push(
    "",
    `<b>Subtotal:</b> ${formatBDT(order.subtotalBDT)}`,
    order.discountBDT > 0 ? `<b>Discount:</b> -${formatBDT(order.discountBDT)}` : "",
    `<b>Delivery:</b> ${order.shippingBDT === 0 ? "Free" : formatBDT(order.shippingBDT)}`,
    `<b>Total:</b> ${formatBDT(order.totalBDT)}`,
    "",
    `<b>💳 Payment:</b> ${PAYMENT_METHOD_LABELS[order.paymentMethod] || order.paymentMethod}`,
    order.paymentRef ? `<b>TrxID:</b> <code>${escapeHtml(order.paymentRef)}</code>` : "",
    order.notes ? `<b>📝 Note:</b> ${escapeHtml(order.notes)}` : "",
    "",
    `<a href="${siteUrl}/admin/orders/${order.id}">Admin-এ অর্ডার দেখুন</a>`
  );

  return lines.filter(Boolean).join("\n").slice(0, 4000);
}

async function telegramRequest<T>(method: string, body: Record<string, unknown>): Promise<T> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN সেট করা নেই");

  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(20_000),
  });

  const json = (await response.json()) as { ok: boolean; description?: string; result?: T };

  if (!json.ok) {
    throw new Error(json.description || `Telegram API error (${response.status})`);
  }

  return json.result as T;
}

async function sendOrderPhotos(order: OrderWithItems, chatId: string): Promise<void> {
  const photos = order.items
    .filter((item) => item.image && item.image.startsWith("http"))
    .slice(0, 10);

  if (photos.length === 0) return;

  if (photos.length === 1) {
    const item = photos[0];
    await telegramRequest("sendPhoto", {
      chat_id: chatId,
      photo: item.image,
      caption: `${item.name} — ${item.size}/${item.color} × ${item.quantity}`,
    });
    return;
  }

  await telegramRequest("sendMediaGroup", {
    chat_id: chatId,
    media: photos.map((item) => ({
      type: "photo",
      media: item.image,
      caption: `${item.name} — ${item.size}/${item.color} × ${item.quantity}`.slice(0, 200),
    })),
  });
}

export async function sendOrderNotification(
  orderId: string
): Promise<{ ok: boolean; error?: string }> {
  const settings = await getSettings();
  const chatId = settings.telegramChatId || process.env.TELEGRAM_CHAT_ID || "";

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });

  if (!order) return { ok: false, error: "Order পাওয়া যায়নি" };

  if (!process.env.TELEGRAM_BOT_TOKEN || !chatId) {
    const error = "Telegram bot token বা chat ID সেট করা নেই";
    await prisma.order.update({
      where: { id: orderId },
      data: { telegramError: error },
    });
    return { ok: false, error };
  }

  try {
    await telegramRequest("sendMessage", {
      chat_id: chatId,
      text: buildOrderMessage(order),
      parse_mode: "HTML",
      disable_web_page_preview: true,
    });

    await prisma.order.update({
      where: { id: orderId },
      data: { telegramSentAt: new Date(), telegramError: null },
    });

    // Photos are a nice-to-have; never fail the notification because of them.
    await sendOrderPhotos(order, chatId).catch((error) => {
      console.warn("[telegram] photo send failed:", error);
    });

    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Telegram send failed";
    await prisma.order.update({
      where: { id: orderId },
      data: { telegramError: message.slice(0, 500) },
    });
    return { ok: false, error: message };
  }
}

export async function sendTelegramTest(): Promise<{ ok: boolean; error?: string }> {
  const settings = await getSettings();
  const chatId = settings.telegramChatId || process.env.TELEGRAM_CHAT_ID || "";

  if (!process.env.TELEGRAM_BOT_TOKEN) {
    return { ok: false, error: "TELEGRAM_BOT_TOKEN সেট করা নেই" };
  }
  if (!chatId) {
    return { ok: false, error: "Telegram Chat ID সেট করা নেই" };
  }

  try {
    await telegramRequest("sendMessage", {
      chat_id: chatId,
      text: "✅ <b>H&amp;N Telegram test</b>\n\nআপনার অর্ডার নোটিফিকেশন ঠিকভাবে আসবে।",
      parse_mode: "HTML",
    });
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Telegram test failed",
    };
  }
}
