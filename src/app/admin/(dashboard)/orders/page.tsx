import { connection } from "next/server";
import React from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { getAdminOrders } from "@/lib/orders";
import { formatBDT, formatDate, ORDER_STATUSES, ORDER_STATUS_LABELS } from "@/lib/format";
import { PageHeader } from "@/components/admin/DashboardBits";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/admin/StatusBadge";
import { Pagination } from "@/components/admin/Pagination";

export const instant = false;

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string; deleted?: string }>;
}) {
  await connection();
  const params = await searchParams;
  const page = Number(params.page) || 1;

  const { orders, total, pages, page: currentPage } = await getAdminOrders({
    q: params.q,
    status: params.status,
    page,
    perPage: 20,
  });

  return (
    <div>
      <PageHeader
        title="Orders"
        subtitle="সব অর্ডার দেখুন, স্ট্যাটাস আপডেট করুন এবং কাস্টমারকে জানান।"
        action={
          <span className="rounded-full border border-[#DDD0BF] bg-[#FAF6F0] px-4 py-1.5 text-xs text-[#6E5D53]">
            মোট {total} অর্ডার
          </span>
        }
      />

      {params.deleted === "1" && (
        <div className="mb-4 rounded-xl border border-[#E9C3BA] bg-[#FBEDEA] px-4 py-2.5 text-xs text-[#9A3B2C]">
          অর্ডারটি ডিলিট করা হয়েছে এবং স্টক ফেরত দেওয়া হয়েছে।
        </div>
      )}

      <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0]">
        <form className="flex flex-col gap-2 border-b border-[#E5D9C8] p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:p-4" method="get">
          <div className="relative flex-1 sm:min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A8677]" />
            <input
              name="q"
              defaultValue={params.q || ""}
              placeholder="Order number, নাম বা ফোন..."
              className="w-full rounded-xl border border-[#DDD0BF] bg-white/70 py-2.5 pl-9 pr-3 text-sm text-[#2C221E] placeholder-[#B3A496] focus:border-[#A65E3E] focus:outline-none sm:py-2"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              name="status"
              defaultValue={params.status || ""}
              className="min-w-0 flex-1 rounded-xl border border-[#DDD0BF] bg-white/70 px-3 py-2.5 text-sm text-[#2C221E] focus:border-[#A65E3E] focus:outline-none sm:flex-none sm:py-2"
            >
              <option value="">সব স্ট্যাটাস</option>
              {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {ORDER_STATUS_LABELS[status].en}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="shrink-0 rounded-full btn-espresso px-5 py-2.5 text-xs font-medium sm:py-2"
            >
              Filter
            </button>

            {(params.q || params.status) && (
              <Link href="/admin/orders" className="shrink-0 text-xs text-[#8A7668] underline">
                Reset
              </Link>
            )}
          </div>
        </form>

        {orders.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <p className="font-serif text-xl text-[#2C221E]">কোনো অর্ডার পাওয়া যায়নি</p>
            <p className="mt-1 text-xs text-[#8A7668]">ফিল্টার বদলে আবার দেখুন।</p>
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="divide-y divide-[#F0E7DB] md:hidden">
              {orders.map((order) => (
                <Link
                  key={order.id}
                  href={`/admin/orders/${order.id}`}
                  className="block px-4 py-3.5 transition-colors active:bg-[#F5EEE4]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-semibold text-[#A65E3E]">
                        {order.orderNumber}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-medium text-[#2C221E]">
                        {order.customerName}
                      </p>
                      <p className="text-[11px] text-[#8A7668]">{order.phone}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-semibold text-[#2C221E]">
                        {formatBDT(order.totalBDT)}
                      </p>
                      <p className="text-[10px] text-[#8A7668]">
                        {order.items.reduce((sum, item) => sum + item.quantity, 0)} pcs · {order.paymentMethod}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <OrderStatusBadge status={order.status} />
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </div>
                    <span className="text-[10px] text-[#8A7668]">{formatDate(order.createdAt)}</span>
                  </div>
                </Link>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E5D9C8] text-[10px] uppercase tracking-wider text-[#8A7668]">
                    <th className="px-4 py-3 font-medium">Order</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Items</th>
                    <th className="px-4 py-3 font-medium">Total</th>
                    <th className="px-4 py-3 font-medium">Payment</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0E7DB]">
                  {orders.map((order) => (
                    <tr key={order.id} className="transition-colors hover:bg-[#F5EEE4]">
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="font-mono text-xs font-semibold text-[#A65E3E] hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs font-medium text-[#2C221E]">{order.customerName}</p>
                        <p className="text-[11px] text-[#8A7668]">{order.phone}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#5B4B42]">
                        {order.items.reduce((sum, item) => sum + item.quantity, 0)} pcs
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-[#2C221E]">
                        {formatBDT(order.totalBDT)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-1">
                          <span className="text-[11px] text-[#5B4B42]">{order.paymentMethod}</span>
                          <PaymentStatusBadge status={order.paymentStatus} />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="px-4 py-3 text-[11px] text-[#8A7668]">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDD0BF] text-[#5B4B42] hover:border-[#A65E3E] hover:text-[#A65E3E]"
                          aria-label="View order"
                        >
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <Pagination
        page={currentPage}
        pages={pages}
        basePath="/admin/orders"
        query={{ q: params.q, status: params.status }}
      />
    </div>
  );
}
