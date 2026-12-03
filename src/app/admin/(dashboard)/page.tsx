import { connection } from "next/server";
import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  Package,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import { getDashboardStats } from "@/lib/orders";
import { formatBDT, formatDate } from "@/lib/format";
import { PageHeader, SalesChart, StatCard } from "@/components/admin/DashboardBits";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/admin/StatusBadge";

export const instant = false;

export default async function AdminDashboardPage() {
  await connection();
  const stats = await getDashboardStats();

  const lowStockCount = stats.lowStock.length;

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="আজকের অর্ডার, বিক্রি ও স্টকের সারসংক্ষেপ।"
        action={
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-2 rounded-full btn-espresso px-5 py-2.5 text-xs font-medium shadow-sm"
          >
            সব অর্ডার <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
        <StatCard
          label="Today's Orders"
          value={stats.todayOrders}
          hint="আজকের নতুন অর্ডার"
          icon={ShoppingBag}
        />
        <StatCard
          label="Today's Revenue"
          value={formatBDT(stats.revenueToday)}
          hint="আজকের মোট বিক্রি"
          icon={Banknote}
          accent="olive"
        />
        <StatCard
          label="Pending Orders"
          value={stats.pendingOrders}
          hint="কনফার্ম করা বাকি"
          icon={AlertTriangle}
          accent="amber"
        />
        <StatCard
          label="Total Revenue"
          value={formatBDT(stats.revenueTotal)}
          hint={`${stats.totalOrders} orders · ${stats.totalCustomers} customers`}
          icon={TrendingUp}
          accent="blue"
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SalesChart series={stats.salesSeries} />
        </div>

        <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-5">
          <h2 className="font-serif text-xl text-[#2C221E]">Quick stats</h2>
          <p className="text-[11px] text-[#8A7668]">এক নজরে</p>

          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between rounded-xl bg-[#EFE7DC] px-3.5 py-2.5">
              <span className="flex items-center gap-2 text-xs text-[#5B4B42]">
                <Package className="h-4 w-4 text-[#8A6A52]" /> Active products
              </span>
              <span className="text-sm font-semibold text-[#2C221E]">{stats.totalProducts}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[#EFE7DC] px-3.5 py-2.5">
              <span className="flex items-center gap-2 text-xs text-[#5B4B42]">
                <Users className="h-4 w-4 text-[#8A6A52]" /> Customers
              </span>
              <span className="text-sm font-semibold text-[#2C221E]">{stats.totalCustomers}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[#EFE7DC] px-3.5 py-2.5">
              <span className="flex items-center gap-2 text-xs text-[#5B4B42]">
                <AlertTriangle className="h-4 w-4 text-[#B26A2E]" /> Low stock
              </span>
              <span className="text-sm font-semibold text-[#2C221E]">{lowStockCount}</span>
            </div>
          </div>

          <Link
            href="/admin/products/new"
            className="mt-4 flex items-center justify-center gap-2 rounded-full border border-[#A65E3E] px-4 py-2 text-xs font-medium text-[#A65E3E] hover:bg-[#F3E3DA]"
          >
            + নতুন প্রোডাক্ট যোগ করুন
          </Link>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="overflow-hidden rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] lg:col-span-2">
          <div className="flex items-center justify-between border-b border-[#E5D9C8] px-5 py-4">
            <div>
              <h2 className="font-serif text-xl text-[#2C221E]">Recent orders</h2>
              <p className="text-[11px] text-[#8A7668]">সর্বশেষ অর্ডারগুলো</p>
            </div>
            <Link href="/admin/orders" className="text-xs font-medium text-[#A65E3E] hover:underline">
              View all
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-[#8A7668]">এখনো কোনো অর্ডার নেই।</p>
          ) : (
            <div className="divide-y divide-[#EfE7DC]">
              {stats.recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/admin/orders/${order.id}`}
                  className="flex flex-col gap-2 px-4 py-3.5 transition-colors hover:bg-[#F3ECE2] sm:flex-row sm:items-center sm:gap-3 sm:px-5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#2C221E]">{order.customerName}</p>
                    <p className="text-[11px] text-[#8A7668]">
                      {order.orderNumber} · {formatDate(order.createdAt)} · {order.items.length} items
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <OrderStatusBadge status={order.status} />
                    <PaymentStatusBadge status={order.paymentStatus} />
                    <span className="ml-auto text-sm font-semibold text-[#2C221E] sm:ml-0">
                      {formatBDT(order.totalBDT)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-5">
            <h2 className="font-serif text-xl text-[#2C221E]">Top products</h2>
            <p className="text-[11px] text-[#8A7668]">গত ৩০ দিনের বেস্ট সেলার</p>
            {stats.topProducts.length === 0 ? (
              <p className="mt-5 text-xs text-[#8A7668]">এখনো বিক্রি হয়নি।</p>
            ) : (
              <ol className="mt-4 space-y-2.5">
                {stats.topProducts.map((product, index) => (
                  <li key={product.name} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EFE7DC] text-[10px] font-semibold text-[#6E5D53]">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-[#2C221E]">{product.name}</p>
                      <p className="text-[10px] text-[#8A7668]">
                        {product.quantity} pcs · {formatBDT(product.revenue)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-5">
            <h2 className="font-serif text-xl text-[#2C221E]">Low stock</h2>
            <p className="text-[11px] text-[#8A7668]">স্টক শেষ হওয়ার আগে রিস্টক করুন</p>
            {stats.lowStock.length === 0 ? (
              <p className="mt-5 text-xs text-[#8A7668]">সব প্রোডাক্টের স্টক ঠিক আছে।</p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {stats.lowStock.map((product) => (
                  <li key={product.id} className="flex items-center justify-between gap-2">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="truncate text-xs text-[#5B4B42] hover:text-[#A65E3E]"
                    >
                      {product.name}
                    </Link>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        product.stock === 0
                          ? "bg-[#FBEDEA] text-[#9A3B2C]"
                          : "bg-[#FBF1DC] text-[#8A5A12]"
                      }`}
                    >
                      {product.stock} left
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
