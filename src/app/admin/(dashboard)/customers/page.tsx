import { connection } from "next/server";
import React from "react";
import Link from "next/link";
import { ArrowUpRight, Search, Users } from "lucide-react";
import { getCustomers } from "@/lib/orders";
import { formatBDT, formatDate } from "@/lib/format";
import { PageHeader } from "@/components/admin/DashboardBits";
import { Pagination } from "@/components/admin/Pagination";

export const instant = false;

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  await connection();
  const params = await searchParams;
  const page = Number(params.page) || 1;

  const { customers, total, pages, page: currentPage } = await getCustomers({
    q: params.q,
    page,
    perPage: 20,
  });

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle="ফোন নম্বরভিত্তিক কাস্টমার তালিকা ও তাদের অর্ডার হিস্ট্রি।"
        action={
          <span className="rounded-full border border-[#DDD0BF] bg-[#FAF6F0] px-4 py-1.5 text-xs text-[#6E5D53]">
            মোট {total} কাস্টমার
          </span>
        }
      />

      <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0]">
        <form
          className="flex flex-col gap-2 border-b border-[#E5D9C8] p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:p-4"
          method="get"
        >
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A8677]" />
            <input
              name="q"
              defaultValue={params.q || ""}
              placeholder="নাম, ফোন বা email..."
              className="w-full rounded-xl border border-[#DDD0BF] bg-white/70 py-2 pl-9 pr-3 text-sm text-[#2C221E] placeholder-[#B3A496] focus:border-[#A65E3E] focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="flex-1 rounded-full btn-espresso px-5 py-2 text-xs font-medium sm:flex-none"
            >
              Search
            </button>
            {params.q && (
              <Link href="/admin/customers" className="text-xs text-[#8A7668] underline">
                Reset
              </Link>
            )}
          </div>
        </form>

        {customers.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <Users className="mx-auto h-10 w-10 text-[#C0AE9C]" />
            <p className="mt-3 font-serif text-xl text-[#2C221E]">কোনো কাস্টমার নেই</p>
            <p className="mt-1 text-xs text-[#8A7668]">প্রথম অর্ডার এলে এখানে দেখা যাবে।</p>
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="divide-y divide-[#F0E7DB] md:hidden">
              {customers.map((customer) => (
                <Link
                  key={customer.id}
                  href={`/admin/customers/${customer.id}`}
                  className="block px-4 py-3.5 transition-colors hover:bg-[#F5EEE4]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#2C221E]">
                        {customer.name}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-[#5B4B42]">
                        {customer.phone}
                      </p>
                      {customer.email && (
                        <p className="truncate text-[10px] text-[#8A7668]">{customer.email}</p>
                      )}
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold text-[#2C221E]">
                        {formatBDT(customer.totalSpentBDT)}
                      </p>
                      <p className="text-[10px] text-[#8A7668]">
                        {customer.totalOrders} orders
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[#8A7668]">
                    <span>শেষ অর্ডার: {formatDate(customer.lastOrderAt)}</span>
                    <span className="inline-flex items-center gap-1 font-medium text-[#A65E3E]">
                      Details <ArrowUpRight className="h-3 w-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E5D9C8] text-[10px] uppercase tracking-wider text-[#8A7668]">
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Phone</th>
                    <th className="px-4 py-3 font-medium">Orders</th>
                    <th className="px-4 py-3 font-medium">Total spent</th>
                    <th className="px-4 py-3 font-medium">Last order</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0E7DB]">
                  {customers.map((customer) => (
                    <tr key={customer.id} className="transition-colors hover:bg-[#F5EEE4]">
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/customers/${customer.id}`}
                          className="text-xs font-medium text-[#2C221E] hover:text-[#A65E3E]"
                        >
                          {customer.name}
                        </Link>
                        {customer.email && (
                          <p className="text-[10px] text-[#8A7668]">{customer.email}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-[#5B4B42]">
                        {customer.phone}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#5B4B42]">{customer.totalOrders}</td>
                      <td className="px-4 py-3 text-xs font-semibold text-[#2C221E]">
                        {formatBDT(customer.totalSpentBDT)}
                      </td>
                      <td className="px-4 py-3 text-[11px] text-[#8A7668]">
                        {formatDate(customer.lastOrderAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/admin/customers/${customer.id}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDD0BF] text-[#5B4B42] hover:border-[#A65E3E] hover:text-[#A65E3E]"
                          aria-label="View customer"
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
        basePath="/admin/customers"
        query={{ q: params.q }}
      />
    </div>
  );
}
