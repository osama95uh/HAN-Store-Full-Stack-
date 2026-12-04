"use client";

import React from "react";
import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Save, Send } from "lucide-react";
import { saveSettingsAction, type SettingsState } from "@/app/admin/_actions/settings";

export interface SettingsFormValues {
  storeName: string;
  phone: string;
  email: string;
  address: string;
  facebook: string;
  instagram: string;
  deliveryInsideDhaka: number;
  deliveryOutsideDhaka: number;
  freeShippingThreshold: number;
  discountFlat: number;
  bkashNumber: string;
  nagadNumber: string;
  paymentInstructions: string;
  telegramChatId: string;
  lowStockThreshold: number;
}

export function SettingsForm({ initial }: { initial: SettingsFormValues }) {
  const [state, formAction, pending] = useActionState<SettingsState, FormData>(
    saveSettingsAction,
    null
  );
  const [chatId, setChatId] = React.useState(initial.telegramChatId);
  const [testing, setTesting] = React.useState(false);
  const [testResult, setTestResult] = React.useState<{ ok: boolean; message: string } | null>(null);

  const inputClass =
    "w-full rounded-xl border border-[#DDD0BF] bg-white/70 px-3.5 py-2.5 text-sm text-[#2C221E] placeholder-[#B3A496] focus:border-[#A65E3E] focus:outline-none";
  const labelClass = "mb-1.5 block text-xs font-medium text-[#2C221E]";
  const hintClass = "mt-1 text-[11px] text-[#8A7668]";

  const sendTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const response = await fetch("/api/admin/telegram-test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId }),
      });
      const json = (await response.json()) as { ok: boolean; error?: string };
      setTestResult(
        json.ok
          ? { ok: true, message: "Telegram test message পাঠানো হয়েছে ✅" }
          : { ok: false, message: json.error || "Telegram test ব্যর্থ" }
      );
    } catch {
      setTestResult({ ok: false, message: "Telegram test ব্যর্থ হয়েছে" });
    } finally {
      setTesting(false);
    }
  };

  return (
    <form action={formAction} className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <div className="space-y-4 xl:col-span-2">
        <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-4 sm:p-5">
          <h2 className="mb-1 font-serif text-xl text-[#2C221E]">Store info &amp; Contact page</h2>
          <p className="mb-4 text-[11px] text-[#8A7668]">
            এই তথ্যগুলো Contact পেজ, ইনভয়েস ও ফুটারে দেখাবে।
          </p>
          <div className="space-y-4">
            <div>
              <label htmlFor="storeName" className={labelClass}>
                Store name
              </label>
              <input id="storeName" name="storeName" defaultValue={initial.storeName} className={inputClass} />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="phone" className={labelClass}>
                  Phone
                </label>
                <input id="phone" name="phone" defaultValue={initial.phone} className={inputClass} />
              </div>
              <div>
                <label htmlFor="email" className={labelClass}>
                  Email
                </label>
                <input id="email" name="email" defaultValue={initial.email} className={inputClass} />
              </div>
            </div>

            <div>
              <label htmlFor="address" className={labelClass}>
                Address
              </label>
              <input id="address" name="address" defaultValue={initial.address} className={inputClass} />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="facebook" className={labelClass}>
                  Facebook URL
                </label>
                <input id="facebook" name="facebook" defaultValue={initial.facebook} className={inputClass} />
              </div>
              <div>
                <label htmlFor="instagram" className={labelClass}>
                  Instagram URL
                </label>
                <input id="instagram" name="instagram" defaultValue={initial.instagram} className={inputClass} />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-4 sm:p-5">
          <h2 className="mb-1 font-serif text-xl text-[#2C221E]">Delivery & discount</h2>
          <p className="mb-4 text-[11px] text-[#8A7668]">
            checkout-এ এই চার্জগুলো স্বয়ংক্রিয়ভাবে যোগ হবে।
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
            <div>
              <label htmlFor="deliveryInsideDhaka" className={labelClass}>
                Inside Dhaka (৳)
              </label>
              <input
                id="deliveryInsideDhaka"
                name="deliveryInsideDhaka"
                type="number"
                min={0}
                defaultValue={initial.deliveryInsideDhaka}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="deliveryOutsideDhaka" className={labelClass}>
                Outside Dhaka (৳)
              </label>
              <input
                id="deliveryOutsideDhaka"
                name="deliveryOutsideDhaka"
                type="number"
                min={0}
                defaultValue={initial.deliveryOutsideDhaka}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="freeShippingThreshold" className={labelClass}>
                Free shipping over (৳)
              </label>
              <input
                id="freeShippingThreshold"
                name="freeShippingThreshold"
                type="number"
                min={0}
                defaultValue={initial.freeShippingThreshold}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="discountFlat" className={labelClass}>
                Flat discount (৳)
              </label>
              <input
                id="discountFlat"
                name="discountFlat"
                type="number"
                min={0}
                defaultValue={initial.discountFlat}
                className={inputClass}
              />
            </div>
          </div>
          <p className={hintClass}>
            Free shipping threshold 0 দিলে ফ্রি শিপিং বন্ধ থাকবে। Flat discount সব অর্ডারে প্রযোজ্য হবে।
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-4 sm:p-5">
          <h2 className="mb-1 font-serif text-xl text-[#2C221E]">Payment</h2>
          <p className="mb-4 text-[11px] text-[#8A7668]">
            bKash/Nagad নম্বর checkout-এ কাস্টমারকে দেখানো হবে।
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="bkashNumber" className={labelClass}>
                bKash number
              </label>
              <input id="bkashNumber" name="bkashNumber" defaultValue={initial.bkashNumber} className={inputClass} />
            </div>
            <div>
              <label htmlFor="nagadNumber" className={labelClass}>
                Nagad number
              </label>
              <input id="nagadNumber" name="nagadNumber" defaultValue={initial.nagadNumber} className={inputClass} />
            </div>
          </div>

          <div className="mt-3">
            <label htmlFor="paymentInstructions" className={labelClass}>
              Payment instructions
            </label>
            <textarea
              id="paymentInstructions"
              name="paymentInstructions"
              rows={3}
              defaultValue={initial.paymentInstructions}
              placeholder="যেমন: Send Money করে TrxID দিন..."
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-4 sm:p-5">
          <h2 className="mb-1 font-serif text-xl text-[#2C221E]">Telegram</h2>
          <p className="mb-4 text-[11px] text-[#8A7668]">
            নতুন অর্ডার হলে এই গ্রুপ/চ্যানেলে নোটিফিকেশন যাবে।
          </p>

          <label htmlFor="telegramChatId" className={labelClass}>
            Chat ID
          </label>
          <input
            id="telegramChatId"
            name="telegramChatId"
            value={chatId}
            onChange={(event) => setChatId(event.target.value)}
            placeholder="-1001234567890"
            className={inputClass}
          />
          <p className={hintClass}>
            গ্রুপের জন্য negative ID (যেমন -100...)। Bot-কে গ্রুপে admin করুন।
          </p>

          <button
            type="button"
            onClick={sendTest}
            disabled={testing}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-[#A65E3E] px-4 py-2 text-xs font-medium text-[#A65E3E] hover:bg-[#F3E3DA] disabled:opacity-60"
          >
            {testing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            {testing ? "Sending..." : "Send test message"}
          </button>

          {testResult && (
            <p
              className={`mt-2 rounded-lg px-3 py-2 text-[11px] ${
                testResult.ok
                  ? "bg-[#EBF5EE] text-[#2F6B3D]"
                  : "bg-[#FBEDEA] text-[#9A3B2C]"
              }`}
            >
              {testResult.message}
            </p>
          )}

          <p className="mt-3 rounded-lg bg-[#EFE7DC] px-3 py-2 text-[10px] leading-relaxed text-[#6E5D53]">
            Bot token <code>.env.local</code>-এ <code>TELEGRAM_BOT_TOKEN</code> হিসেবে থাকবে।
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5D9C8] bg-[#FAF6F0] p-5">
          <h2 className="mb-1 font-serif text-xl text-[#2C221E]">Inventory</h2>
          <label htmlFor="lowStockThreshold" className={`${labelClass} mt-3`}>
            Default low stock alert
          </label>
          <input
            id="lowStockThreshold"
            name="lowStockThreshold"
            type="number"
            min={0}
            defaultValue={initial.lowStockThreshold}
            className={inputClass}
          />
        </div>

        {state?.error && (
          <div className="flex items-start gap-2 rounded-xl border border-[#E7C3BA] bg-[#FBEDEA] px-3.5 py-2.5 text-xs text-[#9A3B2C]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{state.error}</span>
          </div>
        )}
        {state?.success && (
          <div className="flex items-center gap-2 rounded-xl border border-[#BFDCC6] bg-[#EBF5EE] px-3.5 py-2.5 text-xs text-[#2F6B3D]">
            <CheckCircle2 className="h-4 w-4" />
            {state.success}
          </div>
        )}

        <button
          type="submit"
          disabled={pending}
          className="flex w-full items-center justify-center gap-2 rounded-full btn-espresso py-3 text-sm font-medium shadow-md disabled:opacity-60"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {pending ? "Saving..." : "Save settings"}
        </button>
      </div>
    </form>
  );
}
