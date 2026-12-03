import { connection } from "next/server";
import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Mail, MapPin, Phone, ShoppingBag } from "lucide-react";
import { getCustomerById } from "@/lib/orders";
import { formatBDT, formatDate } from "@/lib/format";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/admin/StatusBadge";

export const instant = false;

export default async function AdminCustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const customer = await getCustomerById(id);

  if (!customer) notFound();

  const lastOrder = customer.orders[0];

  return (
    <div>
      <Link
        href="/admin/customers"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#6E5D53] hover:text-[#A65E3E]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All customers
      </Link>

      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl text-[#2C221E] sm:text-3xl">{customer.name}</h1>
          <p className="mt-1 text-xs text-[#8A7668]">
            যোগ হয়েছে {formatDate(customer.createdAt)} · শেষ অর্ডার {formatDate(customer.lastOrderAt)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-4 sm:p-5">
            <h2 className="font-serif text-xl text-[#2C221E]">Contact</h2>
            <div className="mt-3 space-y-2.5 text-xs text-[#5B4B42]">
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#8A6A52]" />
                <a href={`tel:${customer.phone}`} className="font-mono hover:text-[#A65E3E]">
                  {customer.phone}
                </a>
              </p>
              {customer.email && (
                <p className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[#8A6A52]" />
                  <a href={`mailto:${customer.email}`} className="break-all hover:text-[#A65E3E]">
                    {customer.email}
                  </a>
                </p>
              )}
              {customer.address && (
                <p className="flex items-start gap-2 leading-relaxed">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8A6A52]" />
                  {customer.address}
                </p>
              )}
              {lastOrder?.area && (
                <p className="inline-flex items-center rounded-full bg-[#EFE7DC] px-2.5 py-1 text-[10px] font-medium text-[#6E5D53]">
                  {lastOrder.area === "INSIDE_DHAKA" ? "Inside Dhaka" : "Outside Dhaka"}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-4 sm:p-5">
            <h2 className="font-serif text-xl text-[#2C221E]">Summary</h2>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-xl bg-[#EFE7DC] px-3.5 py-2.5">
                <span className="text-[#5B4B42]">Total orders</span>
                <span className="font-semibold text-[#2C221E]">{customer.totalOrders}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-[#EFE7DC] px-3.5 py-2.5">
                <span className="text-[#5B4B42]">Total spent</span>
                <span className="font-semibold text-[#2C221E]">
                  {formatBDT(customer.totalSpentBDT)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="xl:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0]">
            <div className="flex items-center gap-2 border-b border-[#E5D9C8] px-4 py-3.5 sm:px-5 sm:py-4">
              <ShoppingBag className="h-4 w-4 text-[#8A6A52]" />
              <h2 className="font-serif text-xl text-[#2C221E]">Order history</h2>
            </div>

            {customer.orders.length === 0 ? (
              <p className="px-5 py-12 text-center text-sm text-[#8A7668]">কোনো অর্ডার নেই।</p>
            ) : (
              <div className="divide-y divide-[#F0E7DB]">
                {customer.orders.map((order) => (
                  <Link
                    key={order.id}
                    href={`/admin/orders/${order.id}`}
                    className="flex flex-col gap-2 px-4 py-3.5 transition-colors hover:bg-[#F5EEE4] sm:flex-row sm:items-center sm:gap-3 sm:px-5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-xs font-semibold text-[#A65E3E]">
                        {order.orderNumber}
                      </p>
                      <p className="text-[11px] text-[#8A7668]">
                        {formatDate(order.createdAt)} ·{" "}
                        {order.items.reduce((sum, item) => sum + item.quantity, 0)} items
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                      <div className="flex items-center gap-1.5">
                        <OrderStatusBadge status={order.status} />
                        <PaymentStatusBadge status={order.paymentStatus} />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-[#2C221E]">
                          {formatBDT(order.totalBDT)}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#A8998C]" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
