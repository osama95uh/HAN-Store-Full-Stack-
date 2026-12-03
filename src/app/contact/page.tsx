"use client";

import React, { useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { BotanicalCorner } from "@/components/BrandMark";

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="relative overflow-hidden bg-[#F5EFE6] py-12 sm:py-16">
      <BotanicalCorner position="top-left" />
      <BotanicalCorner position="bottom-right" />

      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-10">
        <div className="text-center mb-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#A65E3E]">
            GET IN TOUCH
          </p>
          <h1 className="mt-2 font-serif text-4xl font-normal text-[#2C221E]">
            Contact Hook &amp; Needles
          </h1>
          <p className="mt-2 text-sm text-[#5B4B42]">
            Custom sizing, wholesale orders, or yarn questions — we&apos;d love
            to hear from you.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="soft-card rounded-2xl p-6 space-y-5">
              <div className="flex items-start gap-3.5">
                <Phone className="h-5 w-5 text-[#A65E3E] mt-0.5 shrink-0" />
                <div>
                  <h2 className="text-sm font-semibold text-[#2C221E]">Phone</h2>
                  <p className="text-xs text-[#6E5D53] mt-0.5">
                    +880 1700-000000 (10 AM – 8 PM)
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <Mail className="h-5 w-5 text-[#A65E3E] mt-0.5 shrink-0" />
                <div>
                  <h2 className="text-sm font-semibold text-[#2C221E]">Email</h2>
                  <p className="text-xs text-[#6E5D53] mt-0.5">
                    hello@hookandneedles.com
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <MapPin className="h-5 w-5 text-[#A65E3E] mt-0.5 shrink-0" />
                <div>
                  <h2 className="text-sm font-semibold text-[#2C221E]">
                    Studio
                  </h2>
                  <p className="text-xs text-[#6E5D53] mt-0.5">
                    Dhanmondi, Dhaka 1209, Bangladesh
                  </p>
                </div>
              </div>
            </div>

            <div id="returns" className="soft-card rounded-2xl p-6">
              <h3 id="faq" className="font-serif text-xl text-[#2C221E]">
                Shipping &amp; Returns
              </h3>
              <p className="mt-2 text-xs text-[#6E5D53] leading-relaxed">
                Inside Dhaka delivery within 2–3 business days; nationwide
                within 4–5 days. Unused handmade items can be exchanged within 7
                days of delivery.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 glass-card rounded-3xl p-6 sm:p-8">
            {sent ? (
              <div className="py-12 text-center">
                <h2 className="font-serif text-2xl text-[#2C221E]">
                  Message Received ♡
                </h2>
                <p className="mt-2 text-sm text-[#5B4B42]">
                  Thank you for reaching out! We&apos;ll reply within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#2C221E] mb-1.5">
                      Your Name*
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Enter your name"
                      className="w-full rounded-xl soft-input px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#2C221E] mb-1.5">
                      Email*
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      className="w-full rounded-xl soft-input px-4 py-2.5 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2C221E] mb-1.5">
                    Subject
                  </label>
                  <input
                    type="text"
                    placeholder="Custom order, sizing question, etc."
                    className="w-full rounded-xl soft-input px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2C221E] mb-1.5">
                    Message*
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Write your message..."
                    className="w-full rounded-xl soft-input px-4 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full btn-espresso px-7 py-3 text-sm font-medium"
                >
                  <Send className="h-4 w-4" />
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
