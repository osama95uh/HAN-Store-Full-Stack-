import { connection } from "next/server";
import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getOrderById } from "@/lib/orders";
import { getSettings } from "@/lib/settings";
import {
  DELIVERY_AREA_LABELS,
  formatBDT,
  formatDate,
  PAYMENT_METHOD_LABELS,
} from "@/lib/format";
import { PrintButton } from "@/components/admin/ButtonBits";

export const instant = false;

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const [order, settings] = await Promise.all([getOrderById(id), getSettings()]);

  if (!order) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href={`/admin/orders/${order.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E5D53] hover:text-[#A65E3E]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to order
        </Link>
        <PrintButton className="rounded-full btn-espresso px-5 py-2 text-xs font-medium" />
      </div>

      <div className="rounded-2xl border border-[#E5D9C8] bg-white p-4 shadow-sm sm:p-8 print:border-0 print:shadow-none">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-[#E5D9C8] pb-5 sm:flex-row sm:pb-6">
          <div className="min-w-0">
            <p className="font-serif text-3xl text-[#2C221E]">H&amp;N</p>
            <p className="text-[10px] uppercase tracking-[0.24em] text-[#8A7668]">
              Hook &amp; Needles
            </p>
            <div className="mt-3 break-words text-[11px] leading-relaxed text-[#5B4B42]">
              <p>{settings.storeName}</p>
              <p>{settings.address}</p>
              <p>{settings.phone}</p>
              <p>{settings.email}</p>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#8A7668]">Invoice</p>
            <p className="mt-1 font-mono text-base font-semibold text-[#2C221E] sm:text-lg">
              {order.orderNumber}
            </p>
            <p className="mt-1 text-[11px] text-[#8A7668]">{formatDate(order.createdAt)}</p>
            <p className="mt-3 inline-block rounded-full bg-[#EFE7DC] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#5B4B42]">
              {order.status}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8A7668]">
              Bill to
            </p>
            <div className="mt-1.5 break-words text-xs leading-relaxed text-[#2C221E]">
              <p className="font-medium">{order.customerName}</p>
              <p>{order.phone}</p>
              {order.email && <p>{order.email}</p>}
              <p>{order.address}</p>
              <p className="text-[11px] text-[#8A7668]">{DELIVERY_AREA_LABELS[order.area]}</p>
            </div>
          </div>

          <div className="sm:text-right">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8A7668]">
              Payment
            </p>
            <div className="mt-1.5 break-words text-xs leading-relaxed text-[#2C221E]">
              <p>{PAYMENT_METHOD_LABELS[order.paymentMethod] || order.paymentMethod}</p>
              <p className="text-[#8A7668]">{order.paymentStatus}</p>
              {order.paymentRef && <p className="font-mono text-[11px]">TrxID: {order.paymentRef}</p>}
            </div>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[460px] text-left text-xs">
            <thead>
              <tr className="border-y border-[#E5D9C8] text-[10px] uppercase tracking-wider text-[#8A7668]">
                <th className="py-2.5 pr-2 font-medium">Item</th>
                <th className="px-2 py-2.5 font-medium">Variant</th>
                <th className="px-2 py-2.5 text-center font-medium">Qty</th>
                <th className="px-2 py-2.5 text-right font-medium">Price</th>
                <th className="py-2.5 pl-2 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0E7DB]">
              {order.items.map((item) => (
                <tr key={item.id} className="text-[#2C221E]">
                  <td className="py-2.5 pr-2">{item.name}</td>
                  <td className="px-2 py-2.5 text-[11px] text-[#6E5D53]">
                    {item.size} / {item.color}
                  </td>
                  <td className="px-2 py-2.5 text-center">{item.quantity}</td>
                  <td className="px-2 py-2.5 text-right">{formatBDT(item.unitPriceBDT)}</td>
                  <td className="py-2.5 pl-2 text-right font-medium">
                    {formatBDT(item.lineTotalBDT)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 w-full space-y-1.5 text-xs sm:ml-auto sm:max-w-xs">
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
          <div className="flex justify-between border-t border-[#D8CBB8] pt-2 text-sm font-bold text-[#2C221E]">
            <span>Total</span>
            <span>{formatBDT(order.totalBDT)}</span>
          </div>
        </div>

        {order.notes && (
          <div className="mt-6 rounded-xl bg-[#F7F1E8] p-3 text-[11px] text-[#5B4B42]">
            <b>Customer note:</b> {order.notes}
          </div>
        )}

        <p className="mt-8 border-t border-[#E5D9C8] pt-4 text-center text-[10px] text-[#8A7668]">
          Thank you for supporting handmade. — H&amp;N Hook &amp; Needles
        </p>
      </div>
    </div>
  );
}
