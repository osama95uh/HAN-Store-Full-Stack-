"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Package,
  Search,
  Truck,
} from "lucide-react";
import { BotanicalCorner } from "@/components/BrandMark";
import { formatBDT, formatDate, ORDER_STATUS_LABELS } from "@/lib/format";

interface TrackedOrder {
  orderNumber: string;
  status: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  area: string;
  paymentMethod: string;
  paymentStatus: string;
  subtotalBDT: number;
  discountBDT: number;
  shippingBDT: number;
  totalBDT: number;
  notes: string | null;
  items: {
    name: string;
    image: string | null;
    size: string;
    color: string;
    quantity: number;
    lineTotalBDT: number;
  }[];
}

const STEPS = ["PENDING", "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED"];

function TrackContent() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get("order") || "");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<TrackedOrder | null>(null);

  const lookup = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setOrder(null);
    setLoading(true);

    try {
      const params = new URLSearchParams({ orderNumber, phone });
      const response = await fetch(`/api/orders/track?${params.toString()}`);
      const json = (await response.json()) as { ok?: boolean; order?: TrackedOrder; error?: string };

      if (!response.ok || !json.ok || !json.order) {
        setError(json.error || "অর্ডার পাওয়া যায়নি।");
        return;
      }

      setOrder(json.order);
    } catch {
      setError("ইন্টারনেট সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  };

  const activeStep = order ? STEPS.indexOf(order.status) : -1;
  const cancelled = order?.status === "CANCELLED";

  return (
    <div className="relative overflow-hidden bg-[#F5EFE6] min-h-[75vh] py-12">
      <BotanicalCorner position="top-left" />
      <BotanicalCorner position="bottom-right" />

      <div className="relative z-10 mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="font-serif text-3xl sm:text-4xl text-[#2C221E]">Track Your Order</h1>
          <p className="mt-1.5 text-xs sm:text-sm text-[#6E5D53]">
            Order number আর ফোন নম্বর দিয়ে অর্ডারের অবস্থা দেখুন।
          </p>
        </div>

        <form
          onSubmit={lookup}
          className="glass-card mx-auto mt-7 grid grid-cols-1 gap-3 rounded-3xl p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:p-6"
        >
          <div>
            <label htmlFor="orderNumber" className="mb-1.5 block text-xs font-medium text-[#2C221E]">
              Order number
            </label>
            <input
              id="orderNumber"
              required
              value={orderNumber}
              onChange={(event) => setOrderNumber(event.target.value)}
              placeholder="HN-251203-0001"
              className="w-full rounded-xl soft-input px-3.5 py-2.5 font-mono text-sm text-[#2C221E] placeholder-[#8E7C70] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="trackPhone" className="mb-1.5 block text-xs font-medium text-[#2C221E]">
              Phone number
            </label>
            <input
              id="trackPhone"
              required
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="01712345678"
              className="w-full rounded-xl soft-input px-3.5 py-2.5 text-sm text-[#2C221E] placeholder-[#8E7C70] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-full btn-espresso px-5 py-2.5 text-xs font-medium shadow-md disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
            {loading ? "Searching..." : "Track"}
          </button>
        </form>

        {error && (
          <div className="mx-auto mt-4 flex max-w-xl items-start gap-2 rounded-xl border border-[#E7C3BA] bg-[#FBEDEA] px-4 py-3 text-xs text-[#9A3B2C]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {order && (
          <div className="mt-6 space-y-4">
            <div className="rounded-3xl border border-[#E5D9C8] bg-[#FAF6F0] p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-lg font-semibold text-[#2C221E]">{order.orderNumber}</p>
                  <p className="text-[11px] text-[#8A7668]">
                    {formatDate(order.createdAt)} · {order.customerName} · {order.phone}
                  </p>
                </div>
                <span
                  className={`rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-wider ${
                    cancelled
                      ? "border-[#E9C3BA] bg-[#FBEDEA] text-[#9A3B2C]"
                      : "border-[#BFDCC6] bg-[#EBF5EE] text-[#2F6B3D]"
                  }`}
                >
                  {ORDER_STATUS_LABELS[order.status]?.en || order.status}
                </span>
              </div>

              {cancelled ? (
                <p className="mt-4 rounded-xl bg-[#FBEDEA] px-3.5 py-2.5 text-xs text-[#9A3B2C]">
                  এই অর্ডারটি বাতিল করা হয়েছে। সহায়তার জন্য আমাদের সাথে যোগাযোগ করুন।
                </p>
              ) : (
                <div className="mt-6">
                  <div className="flex items-center">
                    {STEPS.map((step, index) => {
                      const done = index <= activeStep;
                      return (
                        <React.Fragment key={step}>
                          <div className="flex flex-col items-center gap-1.5">
                            <span
                              className={`flex h-8 w-8 items-center justify-center rounded-full border ${
                                done
                                  ? "border-[#A65E3E] bg-[#A65E3E] text-white"
                                  : "border-[#DDD0BF] bg-[#FAF6F0] text-[#B3A496]"
                              }`}
                            >
                              {index === 0 ? (
                                <Package className="h-3.5 w-3.5" />
                              ) : index === STEPS.length - 1 ? (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              ) : (
                                <Truck className="h-3.5 w-3.5" />
                              )}
                            </span>
                            <span
                              className={`text-[9px] uppercase tracking-wider ${
                                done ? "text-[#A65E3E]" : "text-[#A8998C]"
                              }`}
                            >
                              {ORDER_STATUS_LABELS[step]?.en || step}
                            </span>
                          </div>
                          {index < STEPS.length - 1 && (
                            <span
                              className={`mx-1 mb-4 h-px flex-1 ${
                                index < activeStep ? "bg-[#A65E3E]" : "bg-[#DDD0BF]"
                              }`}
                            />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-5">
                <h2 className="font-serif text-lg text-[#2C221E]">Items</h2>
                <div className="mt-3 space-y-2.5">
                  {order.items.map((item, index) => (
                    <div key={`${item.name}-${index}`} className="flex items-center gap-3">
                      {item.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-11 w-11 shrink-0 rounded-lg border border-[#E5D9C8] object-cover"
                        />
                      ) : (
                        <div className="h-11 w-11 shrink-0 rounded-lg bg-[#EFE7DC]" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-[#2C221E]">{item.name}</p>
                        <p className="text-[10px] text-[#8A7668]">
                          {item.size} · {item.color} · ×{item.quantity}
                        </p>
                      </div>
                      <span className="text-[11px] font-medium text-[#2C221E]">
                        {formatBDT(item.lineTotalBDT)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-5">
                <h2 className="font-serif text-lg text-[#2C221E]">Summary</h2>
                <div className="mt-3 space-y-1.5 text-xs text-[#5B4B42]">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{formatBDT(order.subtotalBDT)}</span>
                  </div>
                  {order.discountBDT > 0 && (
                    <div className="flex justify-between">
                      <span>Discount</span>
                      <span>-{formatBDT(order.discountBDT)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Delivery</span>
                    <span>{order.shippingBDT === 0 ? "Free" : formatBDT(order.shippingBDT)}</span>
                  </div>
                  <div className="flex justify-between border-t border-[#D8CBB8] pt-2 text-sm font-bold text-[#2C221E]">
                    <span>Total</span>
                    <span>{formatBDT(order.totalBDT)}</span>
                  </div>
                  <p className="pt-2 text-[11px] text-[#8A7668]">
                    Payment: {order.paymentMethod} · {order.paymentStatus}
                  </p>
                  <p className="text-[11px] leading-relaxed text-[#8A7668]">
                    {order.address} ({order.area === "INSIDE_DHAKA" ? "Inside Dhaka" : "Outside Dhaka"})
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        <p className="mt-8 text-center text-xs text-[#8A7668]">
          অর্ডার নম্বর হারিয়ে ফেলেছেন?{" "}
          <Link href="/contact" className="font-medium text-[#A65E3E] underline">
            আমাদের সাথে যোগাযোগ করুন
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5EFE6]" />}>
      <TrackContent />
    </Suspense>
  );
}
