import { connection } from "next/server";
import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Printer,
  Send,
  Trash2,
  Truck,
  User,
  Wallet,
} from "lucide-react";
import { getOrderById } from "@/lib/orders";
import { getCurrentAdmin } from "@/lib/auth";
import {
  DELIVERY_AREA_LABELS,
  formatBDT,
  formatDate,
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from "@/lib/format";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/admin/StatusBadge";
import { ConfirmSubmit, SubmitButton } from "@/components/admin/ButtonBits";
import {
  deleteOrderAction,
  resendTelegramAction,
  updateAdminNoteAction,
  updateOrderStatusAction,
  updatePaymentAction,
} from "@/app/admin/_actions/orders";

export const instant = false;

export default async function AdminOrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ updated?: string; telegram?: string; error?: string }>;
}) {
  await connection();
  const { id } = await params;
  const messages = await searchParams;
  const [order, admin] = await Promise.all([getOrderById(id), getCurrentAdmin()]);

  if (!order) notFound();

  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div>
      <Link
        href="/admin/orders"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#6E5D53] hover:text-[#A65E3E]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All orders
      </Link>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-mono text-2xl font-semibold text-[#2C221E] sm:text-3xl">
              {order.orderNumber}
            </h1>
            <OrderStatusBadge status={order.status} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
          <p className="mt-1 text-xs text-[#8A7668]">
            {formatDate(order.createdAt)} · {itemCount} items · {formatBDT(order.totalBDT)}
          </p>
        </div>

        <Link
          href={`/admin/orders/${order.id}/invoice`}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#A65E3E] px-4 py-2 text-xs font-medium text-[#A65E3E] hover:bg-[#F3E3DA] sm:w-auto"
        >
          <Printer className="h-3.5 w-3.5" /> Invoice
        </Link>
      </div>

      {messages.updated && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-[#BFDCC6] bg-[#EBF5EE] px-4 py-2.5 text-xs text-[#2F6B3D]">
          <CheckCircle2 className="h-4 w-4" /> Order আপডেট হয়েছে।
        </div>
      )}
      {messages.telegram === "ok" && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-[#BFDCC6] bg-[#EBF5EE] px-4 py-2.5 text-xs text-[#2F6B3D]">
          <CheckCircle2 className="h-4 w-4" /> Telegram-এ আবার পাঠানো হয়েছে।
        </div>
      )}
      {messages.telegram === "fail" && (
        <div className="mb-4 rounded-xl border border-[#E9C3BA] bg-[#FBEDEA] px-4 py-2.5 text-xs text-[#9A3B2C]">
          Telegram পাঠানো যায়নি। Settings-এ bot token ও chat ID চেক করুন।
        </div>
      )}
      {messages.error && (
        <div className="mb-4 rounded-xl border border-[#E9C3BA] bg-[#FBEDEA] px-4 py-2.5 text-xs text-[#9A3B2C]">
          {decodeURIComponent(messages.error)}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0]">
            <div className="border-b border-[#E5D9C8] px-4 py-3.5 sm:px-5 sm:py-4">
              <h2 className="font-serif text-xl text-[#2C221E]">Items</h2>
              <p className="text-[11px] text-[#8A7668]">অর্ডার করা প্রোডাক্ট</p>
            </div>

            <div className="divide-y divide-[#F0E7DB]">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 px-4 py-3 sm:px-5 sm:py-3.5">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-12 w-12 shrink-0 rounded-xl border border-[#E5D9C8] object-cover sm:h-14 sm:w-14"
                    />
                  ) : (
                    <div className="h-12 w-12 shrink-0 rounded-xl bg-[#EFE7DC] sm:h-14 sm:w-14" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#2C221E]">{item.name}</p>
                    <p className="mt-0.5 text-[11px] text-[#8A7668]">
                      Size: {item.size} · Color: {item.color}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-[11px] text-[#5B4B42] sm:text-xs">
                      {formatBDT(item.unitPriceBDT)} × {item.quantity}
                    </p>
                    <p className="text-xs font-semibold text-[#2C221E] sm:text-sm">
                      {formatBDT(item.lineTotalBDT)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-[#E5D9C8] bg-[#F5EFE6]/60 px-4 py-3.5 text-sm sm:px-5 sm:py-4">
              <div className="flex justify-between text-[#5B4B42]">
                <span>Subtotal</span>
                <span>{formatBDT(order.subtotalBDT)}</span>
              </div>
              {order.discountBDT > 0 && (
                <div className="flex justify-between text-[#5B4B42]">
                  <span>Discount</span>
                  <span>-{formatBDT(order.discountBDT)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5B4B42]">
                <span>Delivery</span>
                <span>{order.shippingBDT === 0 ? "Free" : formatBDT(order.shippingBDT)}</span>
              </div>
              <div className="flex justify-between border-t border-[#D8CBB8] pt-2 text-base font-bold text-[#2C221E]">
                <span>Total</span>
                <span>{formatBDT(order.totalBDT)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-4 sm:p-5">
            <h2 className="font-serif text-xl text-[#2C221E]">Admin note</h2>
            <p className="text-[11px] text-[#8A7668]">শুধু অ্যাডমিন দেখবে</p>
            <form action={updateAdminNoteAction} className="mt-3 space-y-2">
              <input type="hidden" name="id" value={order.id} />
              <textarea
                name="adminNote"
                defaultValue={order.adminNote || ""}
                rows={3}
                placeholder="Internal note..."
                className="w-full rounded-xl border border-[#DDD0BF] bg-white/70 px-3.5 py-2.5 text-sm text-[#2C221E] placeholder-[#B3A496] focus:border-[#A65E3E] focus:outline-none"
              />
              <SubmitButton
                pendingText="Saving..."
                className="rounded-full border border-[#A65E3E] px-4 py-1.5 text-xs font-medium text-[#A65E3E] hover:bg-[#F3E3DA]"
              >
                Save note
              </SubmitButton>
            </form>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-4 sm:p-5">
            <h2 className="flex items-center gap-2 font-serif text-xl text-[#2C221E]">
              <User className="h-4 w-4 text-[#8A6A52]" /> Customer
            </h2>
            <div className="mt-3 space-y-1.5 break-words text-xs text-[#5B4B42]">
              <p className="text-sm font-medium text-[#2C221E]">{order.customerName}</p>
              <p>📞 {order.phone}</p>
              {order.email && <p className="break-all">✉️ {order.email}</p>}
              <p className="leading-relaxed">📍 {order.address}</p>
              <p className="inline-flex items-center gap-1.5 rounded-full bg-[#EFE7DC] px-2.5 py-1 text-[10px] font-medium text-[#6E5D53]">
                <Truck className="h-3 w-3" /> {DELIVERY_AREA_LABELS[order.area]}
              </p>
              {order.notes && (
                <p className="mt-2 rounded-xl bg-[#FBF1DC] px-3 py-2 text-[11px] text-[#8A5A12]">
                  📝 {order.notes}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-4 sm:p-5">
            <h2 className="flex items-center gap-2 font-serif text-xl text-[#2C221E]">
              <Wallet className="h-4 w-4 text-[#8A6A52]" /> Payment
            </h2>
            <div className="mt-3 space-y-2 text-xs text-[#5B4B42]">
              <p>
                Method: <b>{PAYMENT_METHOD_LABELS[order.paymentMethod] || order.paymentMethod}</b>
              </p>
              {order.paymentRef && (
                <p className="break-all">
                  TrxID: <code className="rounded bg-[#EFE7DC] px-1.5 py-0.5">{order.paymentRef}</code>
                </p>
              )}

              <form action={updatePaymentAction} className="mt-3 space-y-2">
                <input type="hidden" name="id" value={order.id} />
                <select
                  name="paymentStatus"
                  defaultValue={order.paymentStatus}
                  className="w-full rounded-xl border border-[#DDD0BF] bg-white/70 px-3 py-2 text-xs text-[#2C221E] focus:border-[#A65E3E] focus:outline-none"
                >
                  <option value="UNPAID">Unpaid</option>
                  <option value="PAID">Paid</option>
                  <option value="REFUNDED">Refunded</option>
                </select>
                <input
                  name="paymentRef"
                  defaultValue={order.paymentRef || ""}
                  placeholder="Transaction ID"
                  className="w-full rounded-xl border border-[#DDD0BF] bg-white/70 px-3 py-2 text-xs text-[#2C221E] placeholder-[#B3A496] focus:border-[#A65E3E] focus:outline-none"
                />
                <SubmitButton
                  pendingText="Updating..."
                  className="w-full rounded-full bg-[#2C221E] px-4 py-2 text-xs font-medium text-white hover:bg-[#3D2B1F]"
                >
                  Update payment
                </SubmitButton>
              </form>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-4 sm:p-5">
            <h2 className="font-serif text-xl text-[#2C221E]">Order status</h2>
            <form action={updateOrderStatusAction} className="mt-3 space-y-2">
              <input type="hidden" name="id" value={order.id} />
              <select
                name="status"
                defaultValue={order.status}
                className="w-full rounded-xl border border-[#DDD0BF] bg-white/70 px-3 py-2 text-xs text-[#2C221E] focus:border-[#A65E3E] focus:outline-none"
              >
                {ORDER_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {ORDER_STATUS_LABELS[status].en} · {ORDER_STATUS_LABELS[status].bn}
                  </option>
                ))}
              </select>
              <SubmitButton
                pendingText="Updating..."
                className="w-full rounded-full btn-espresso px-4 py-2 text-xs font-medium"
              >
                Update status
              </SubmitButton>
            </form>

            <div className="mt-3 space-y-2 border-t border-[#E5D9C8] pt-3">
              <form action={resendTelegramAction}>
                <input type="hidden" name="id" value={order.id} />
                <SubmitButton
                  pendingText="Sending..."
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-[#A65E3E] px-4 py-2 text-xs font-medium text-[#A65E3E] hover:bg-[#F3E3DA]"
                >
                  <Send className="h-3.5 w-3.5" /> Telegram-এ আবার পাঠান
                </SubmitButton>
              </form>

              <p className="text-[10px] text-[#8A7668]">
                {order.telegramSentAt
                  ? `✅ Telegram পাঠানো হয়েছে: ${formatDate(order.telegramSentAt)}`
                  : "⏳ Telegram এখনো পাঠানো হয়নি"}
              </p>
              {order.telegramError && (
                <p className="rounded-lg bg-[#FBEDEA] px-2.5 py-1.5 text-[10px] text-[#9A3B2C]">
                  {order.telegramError}
                </p>
              )}
            </div>
          </div>

          {admin?.role === "OWNER" && (
            <div className="rounded-2xl border border-[#E9C3BA] bg-[#FBEDEA]/50 p-5">
              <h2 className="flex items-center gap-2 font-serif text-lg text-[#9A3B2C]">
                <Trash2 className="h-4 w-4" /> Danger zone
              </h2>
              <form action={deleteOrderAction} className="mt-2">
                <input type="hidden" name="id" value={order.id} />
                <ConfirmSubmit
                  message="এই অর্ডারটি ডিলিট করবেন? স্টক ফেরত দেওয়া হবে। এটি ফেরানো যাবে না।"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#9A3B2C] px-4 py-2 text-xs font-medium text-white hover:bg-[#7E2F23]"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete order
                </ConfirmSubmit>
              </form>
            </div>
          )}

          <Link
            href={`/admin/orders/${order.id}/invoice`}
            className="flex items-center justify-center gap-2 rounded-full border border-[#DDD0BF] px-4 py-2 text-xs font-medium text-[#5B4B42] hover:border-[#A65E3E]"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Open printable invoice
          </Link>
        </div>
      </div>
    </div>
  );
}
