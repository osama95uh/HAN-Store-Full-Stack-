"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  Banknote,
  CheckCircle2,
  Copy,
  Loader2,
  Minus,
  Plus,
  Smartphone,
  Truck,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { BotanicalCorner } from "@/components/BrandMark";
import { formatBDT } from "@/lib/format";

type PaymentMethod = "COD" | "BKASH" | "NAGAD";
type Area = "INSIDE_DHAKA" | "OUTSIDE_DHAKA";

interface PublicSettings {
  storeName: string;
  phone: string;
  email: string;
  address: string;
  deliveryInsideDhaka: number;
  deliveryOutsideDhaka: number;
  freeShippingThreshold: number;
  discountFlat: number;
  bkashNumber: string;
  nagadNumber: string;
  paymentInstructions: string;
}

const DEFAULT_SETTINGS: PublicSettings = {
  storeName: "H&N — Hook & Needles",
  phone: "",
  email: "",
  address: "",
  deliveryInsideDhaka: 80,
  deliveryOutsideDhaka: 150,
  freeShippingThreshold: 5000,
  discountFlat: 0,
  bkashNumber: "",
  nagadNumber: "",
  paymentInstructions: "",
};

interface PlacedOrder {
  orderNumber: string;
  totalBDT: number;
  paymentMethod: PaymentMethod;
}

const PAYMENT_OPTIONS: { id: PaymentMethod; label: string; hint: string; icon: typeof Banknote }[] = [
  { id: "COD", label: "Cash on Delivery", hint: "পণ্য হাতে পেয়ে টাকা দিন", icon: Truck },
  { id: "BKASH", label: "bKash", hint: "Send Money করে TrxID দিন", icon: Smartphone },
  { id: "NAGAD", label: "Nagad", hint: "Send Money করে TrxID দিন", icon: Smartphone },
];

function CheckoutContent() {
  const { cart, updateQuantity, removeFromCart, clearCart, formatPrice } = useStore();

  const [settings, setSettings] = useState<PublicSettings>(DEFAULT_SETTINGS);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [area, setArea] = useState<Area>("INSIDE_DHAKA");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");
  const [paymentRef, setPaymentRef] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/store")
      .then((response) => response.json())
      .then((json: { settings?: PublicSettings }) => {
        if (active && json.settings) setSettings({ ...DEFAULT_SETTINGS, ...json.settings });
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const itemsTotalBDT = cart.reduce((sum, item) => sum + item.product.priceBDT * item.quantity, 0);
  const itemsTotalUSD = cart.reduce((sum, item) => sum + item.product.priceUSD * item.quantity, 0);

  const discountBDT = cart.length > 0 ? Math.min(itemsTotalBDT, settings.discountFlat) : 0;
  const afterDiscount = Math.max(0, itemsTotalBDT - discountBDT);
  const baseShipping =
    area === "INSIDE_DHAKA" ? settings.deliveryInsideDhaka : settings.deliveryOutsideDhaka;
  const shippingBDT =
    cart.length === 0
      ? 0
      : settings.freeShippingThreshold > 0 && itemsTotalBDT >= settings.freeShippingThreshold
        ? 0
        : baseShipping;
  const totalBDT = afterDiscount + shippingBDT;
  const rate = itemsTotalBDT > 0 ? itemsTotalUSD / itemsTotalBDT : 0;
  const afterDiscountUSD = Math.round(afterDiscount * rate);
  const totalUSD = Math.round(totalBDT * rate);

  const itemCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const activeNumber = paymentMethod === "BKASH" ? settings.bkashNumber : settings.nagadNumber;

  const copyNumber = async () => {
    if (!activeNumber) return;
    try {
      await navigator.clipboard.writeText(activeNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (cart.length === 0) return;
    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      setError("নাম, মোবাইল নম্বর ও ঠিকানা অবশ্যই দিতে হবে।");
      return;
    }
    if ((paymentMethod === "BKASH" || paymentMethod === "NAGAD") && !paymentRef.trim()) {
      setError("bKash/Nagad Transaction ID দিন।");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: fullName,
          phone,
          email,
          address,
          area,
          notes,
          paymentMethod,
          paymentRef,
          items: cart.map((item) => ({
            productId: item.product.id,
            size: item.size,
            color: item.color,
            quantity: item.quantity,
          })),
        }),
      });

      const json = (await response.json()) as {
        ok?: boolean;
        error?: string;
        orderNumber?: string;
        totalBDT?: number;
      };

      if (!response.ok || !json.ok || !json.orderNumber) {
        setError(json.error || "অর্ডার সেভ করা যায়নি। আবার চেষ্টা করুন।");
        return;
      }

      setPlaced({
        orderNumber: json.orderNumber,
        totalBDT: json.totalBDT ?? totalBDT,
        paymentMethod,
      });
      clearCart();
    } catch {
      setError("ইন্টারনেট সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setSubmitting(false);
    }
  };

  if (placed) {
    return (
      <div className="relative overflow-hidden bg-[#F5EFE6] min-h-[75vh] flex items-center justify-center px-4 py-16">
        <BotanicalCorner position="top-left" />
        <BotanicalCorner position="bottom-right" />
        <div className="relative z-10 max-w-lg w-full glass-card rounded-3xl p-8 text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-[#5A6439] stroke-[1.4]" />
          <h1 className="mt-4 font-serif text-3xl text-[#2C221E]">অর্ডার কনফার্ম হয়েছে!</h1>
          <p className="mt-2 text-sm text-[#5B4B42] leading-relaxed">
            ধন্যবাদ, <span className="font-medium text-[#2C221E]">{fullName}</span>। আমরা
            শীঘ্রই আপনার নম্বরে কল দিয়ে অর্ডারটি নিশ্চিত করব।
          </p>

          <div className="mt-5 rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] px-4 py-4">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#8A7668]">Order number</p>
            <p className="mt-1 font-mono text-xl font-semibold text-[#2C221E]">
              {placed.orderNumber}
            </p>
            <p className="mt-1 text-xs text-[#6E5D53]">
              মোট {formatBDT(placed.totalBDT)} ·{" "}
              {placed.paymentMethod === "COD" ? "Cash on Delivery" : placed.paymentMethod}
            </p>
            <p className="mt-2 text-[11px] text-[#8A7668]">
              এই নম্বরটি সংরক্ষণ করুন —{" "}
              <Link href="/track" className="font-medium text-[#A65E3E] underline">
                Track order
              </Link>{" "}
              পেজে দেখতে পারবেন।
            </p>
          </div>

          {(placed.paymentMethod === "BKASH" || placed.paymentMethod === "NAGAD") && (
            <div className="mt-4 rounded-2xl border border-[#EAD6AC] bg-[#FBF1DC] px-4 py-3 text-left text-xs text-[#8A5A12]">
              <p className="font-medium">পেমেন্ট যাচাই করা হচ্ছে</p>
              <p className="mt-1 leading-relaxed">
                আমাদের টিম আপনার TrxID যাচাই করে অর্ডারটি কনফার্ম করবে।
                {settings.paymentInstructions && ` ${settings.paymentInstructions}`}
              </p>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Link
              href="/track"
              className="inline-flex items-center justify-center gap-2 rounded-full btn-espresso px-7 py-3 text-xs font-medium uppercase tracking-wider"
            >
              Track Order
            </Link>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#A65E3E] px-7 py-3 text-xs font-medium uppercase tracking-wider text-[#A65E3E] hover:bg-[#F3E3DA]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-xl soft-input px-4 py-2.5 text-sm text-[#2C221E] placeholder-[#8E7C70] focus:outline-none";

  return (
    <div className="relative overflow-hidden bg-[#F5EFE6] min-h-[82vh] py-8 sm:py-12">
      <BotanicalCorner position="top-left" />
      <BotanicalCorner position="top-right" />
      <BotanicalCorner position="bottom-left" />
      <BotanicalCorner position="bottom-right" />

      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-10">
        <nav className="text-xs text-[#6E5D53] mb-1.5">
          <Link href="/" className="hover:text-[#A65E3E]">
            Home
          </Link>{" "}
          &gt; <span className="text-[#2C221E]">Checkout</span>
        </nav>
        <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#2C221E] mb-7">
          Order Details
        </h1>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-lg font-medium text-[#2C221E]">Shipping Address</h2>

            <div>
              <label htmlFor="fullName" className="block text-xs font-medium text-[#2C221E] mb-1.5">
                Full Name<span className="text-[#B83B2A]">*</span>
              </label>
              <input
                id="fullName"
                type="text"
                required
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Enter your full name"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-xs font-medium text-[#2C221E] mb-1.5">
                Phone Number<span className="text-[#B83B2A]">*</span>
              </label>
              <div className="flex items-center rounded-xl soft-input overflow-hidden">
                <div className="flex items-center gap-2 border-r border-[#D8CBB8] px-3.5 py-2.5 text-xs font-medium text-[#2C221E] bg-[#EFE7DC]/55 shrink-0">
                  <span
                    className="inline-flex h-3.5 w-5 items-center justify-center rounded-[2px] bg-[#006A4E]"
                    aria-hidden="true"
                  >
                    <span className="h-2 w-2 rounded-full bg-[#F42A41]" />
                  </span>
                  <span>+880</span>
                </div>
                <input
                  id="phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="01712345678"
                  className="w-full bg-transparent px-3.5 py-2.5 text-sm text-[#2C221E] placeholder-[#8E7C70] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-xs font-medium text-[#2C221E] mb-1.5">
                Email address (optional)
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="address" className="block text-xs font-medium text-[#2C221E] mb-1.5">
                Address<span className="text-[#B83B2A]">*</span>
              </label>
              <textarea
                id="address"
                required
                rows={2}
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="বাসা/রোড/এলাকা, জেলা"
                className={inputClass}
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-[#2C221E] mb-1.5">Delivery area</span>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "INSIDE_DHAKA", label: "Inside Dhaka", charge: settings.deliveryInsideDhaka },
                    { id: "OUTSIDE_DHAKA", label: "Outside Dhaka", charge: settings.deliveryOutsideDhaka },
                  ] as const
                ).map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setArea(option.id)}
                    className={`rounded-xl border px-3 py-2.5 text-left text-xs transition-colors ${
                      area === option.id
                        ? "border-[#A65E3E] bg-[#F3E3DA] text-[#2C221E]"
                        : "border-[#DDD0BF] bg-[#FAF6F0] text-[#5B4B42]"
                    }`}
                  >
                    <span className="block font-medium">{option.label}</span>
                    <span className="text-[10px] text-[#8A7668]">
                      {formatBDT(option.charge)} delivery
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="notes" className="block text-xs font-medium text-[#2C221E] mb-1.5">
                Order notes (optional)
              </label>
              <input
                id="notes"
                type="text"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Share your notes"
                className={inputClass}
              />
            </div>

            <div className="hidden lg:block pt-2">
              {error && (
                <div className="mb-3 flex items-start gap-2 rounded-xl border border-[#E7C3BA] bg-[#FBEDEA] px-3.5 py-2.5 text-xs text-[#9A3B2C]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              <button
                type="submit"
                disabled={cart.length === 0 || submitting}
                className="flex w-full items-center justify-center gap-2 rounded-full btn-espresso py-3.5 text-sm font-medium shadow-lg disabled:opacity-50"
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {submitting ? "Placing order..." : "Place Order"}
                {!submitting && <ArrowUpRight className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div className="glass-card rounded-3xl p-5 sm:p-6">
              <h2 className="text-center text-lg font-medium text-[#2C221E] mb-4">Your order</h2>

              {cart.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm text-[#6E5D53]">Your bag is currently empty.</p>
                  <Link
                    href="/shop"
                    className="mt-3 inline-block text-xs font-medium text-[#A65E3E] underline"
                  >
                    Browse Handmade Pieces
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.map((item) => (
                    <div
                      key={`${item.product.id}-${item.size}-${item.color}`}
                      className="flex gap-3.5 rounded-2xl bg-[#FAF6F0]/80 p-3 border border-[#E5D9C8]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="h-24 w-24 rounded-xl object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-medium text-[#2C221E] leading-snug">
                          {item.product.name}
                        </h3>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#5B4B42]">
                          <span>Size</span>
                          <span className="rounded-md bg-[#EFE7DC] px-2 py-0.5 font-medium text-[#2C221E] border border-[#DDD0BF]">
                            {item.size}
                          </span>
                          <span>Color: {item.color}</span>
                          <span
                            className="h-4 w-4 rounded-full border border-black/15 inline-block"
                            style={{ backgroundColor: item.colorHex }}
                          />
                        </div>

                        <div className="mt-2.5 flex flex-wrap items-center gap-2 pr-1">
                          <span className="text-xs text-[#6E5D53]">Quantity</span>
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.product.id, item.size, item.color, -1)
                              }
                              className="flex h-6 w-6 items-center justify-center rounded-full border border-[#D8CBB8] bg-[#FAF6F0] text-[#5B4B42] hover:border-[#A65E3E]"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="text-xs font-medium w-4 text-center">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.product.id, item.size, item.color, 1)
                              }
                              className="flex h-6 w-6 items-center justify-center rounded-full border border-[#D8CBB8] bg-[#FAF6F0] text-[#5B4B42] hover:border-[#A65E3E]"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.product.id, item.size, item.color)}
                            className="ml-auto text-xs font-medium text-[#8A7668] underline hover:text-[#9A3B2C]"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-5">
                <p className="text-xs font-medium text-[#2C221E] mb-2.5">How you&apos;ll pay</p>
                <div className="grid grid-cols-1 gap-2">
                  {PAYMENT_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    const active = paymentMethod === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setPaymentMethod(option.id)}
                        className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all ${
                          active
                            ? "border-[#A65E3E] bg-[#F3E3DA]"
                            : "border-[#E5D9C8] bg-white/70 hover:border-[#C9B6A4]"
                        }`}
                      >
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                            active ? "bg-[#A65E3E] text-white" : "bg-[#EFE7DC] text-[#8A6A52]"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="flex-1">
                          <span className="block text-xs font-medium text-[#2C221E]">
                            {option.label}
                          </span>
                          <span className="block text-[10px] text-[#8A7668]">{option.hint}</span>
                        </span>
                        <span
                          className={`h-3.5 w-3.5 rounded-full border ${
                            active ? "border-[#A65E3E] bg-[#A65E3E]" : "border-[#C9B6A4]"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                {(paymentMethod === "BKASH" || paymentMethod === "NAGAD") && (
                  <div className="mt-3 rounded-xl border border-[#EAD6AC] bg-[#FBF1DC] px-3.5 py-3">
                    <p className="text-[11px] font-medium text-[#8A5A12]">
                      {paymentMethod === "BKASH" ? "bKash" : "Nagad"} Send Money নম্বর
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="font-mono text-sm font-semibold text-[#2C221E]">
                        {activeNumber || "Admin এখনো নম্বর যোগ করেনি"}
                      </span>
                      {activeNumber && (
                        <button
                          type="button"
                          onClick={copyNumber}
                          className="inline-flex items-center gap-1 rounded-md border border-[#D8CBB8] px-2 py-0.5 text-[10px] text-[#5B4B42] hover:border-[#A65E3E]"
                        >
                          <Copy className="h-3 w-3" /> {copied ? "Copied" : "Copy"}
                        </button>
                      )}
                    </div>
                    <label
                      htmlFor="paymentRef"
                      className="mt-2.5 block text-[11px] font-medium text-[#8A5A12]"
                    >
                      Transaction ID (TrxID)
                    </label>
                    <input
                      id="paymentRef"
                      type="text"
                      value={paymentRef}
                      onChange={(event) => setPaymentRef(event.target.value)}
                      placeholder="যেমন: 9F7A2K1LMN"
                      className="mt-1 w-full rounded-lg border border-[#DDD0BF] bg-white/80 px-3 py-2 text-sm text-[#2C221E] placeholder-[#B3A496] focus:border-[#A65E3E] focus:outline-none"
                    />
                    {settings.paymentInstructions && (
                      <p className="mt-1.5 text-[10px] leading-relaxed text-[#8A5A12]">
                        {settings.paymentInstructions}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-5 space-y-2 border-t border-[#DFD2C2] pt-4 text-xs sm:text-sm text-[#2C221E]">
                <div className="flex justify-between">
                  <span className="text-[#5B4B42]">Item(s) total</span>
                  <span>{formatPrice(itemsTotalBDT, itemsTotalUSD)}</span>
                </div>
                {discountBDT > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[#5B4B42]">Shop discount</span>
                    <span>-{formatBDT(discountBDT)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[#E5D9C8] pt-2">
                  <span className="text-[#5B4B42]">Subtotal</span>
                  <span>{formatPrice(afterDiscount, afterDiscountUSD)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5B4B42]">Delivery</span>
                  <span>{shippingBDT === 0 ? "Free" : formatBDT(shippingBDT)}</span>
                </div>
                <div className="flex justify-between border-t border-[#D8CBB8] pt-2.5 text-base font-bold">
                  <span>
                    Total ({itemCount} {itemCount === 1 ? "item" : "items"})
                  </span>
                  <span>{formatPrice(totalBDT, totalUSD)}</span>
                </div>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-[#E7C3BA] bg-[#FBEDEA] px-3.5 py-2.5 text-xs text-[#9A3B2C] lg:hidden">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="lg:hidden">
              <button
                type="submit"
                disabled={cart.length === 0 || submitting}
                className="flex w-full items-center justify-between rounded-full btn-espresso px-6 py-4 text-sm font-medium shadow-lg disabled:opacity-50"
              >
                <span className="mx-auto">{submitting ? "Placing order..." : "Place Order"}</span>
                {submitting ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                ) : (
                  <ArrowUpRight className="h-4 w-4 shrink-0" />
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5EFE6]" />}>
      <CheckoutContent />
    </Suspense>
  );
}
