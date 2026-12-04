"use client";

import React, { useState } from "react";
import { Send } from "lucide-react";

export function ContactForm() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  if (sent) {
    return (
      <div className="py-12 text-center">
        <h2 className="font-serif text-2xl text-[#2C221E]">Message Received ♡</h2>
        <p className="mt-2 text-sm text-[#5B4B42]">
          Thank you for reaching out! We&apos;ll reply within 24 hours.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#2C221E]">Your Name*</label>
          <input
            type="text"
            required
            placeholder="Enter your name"
            className="w-full rounded-xl soft-input px-4 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#2C221E]">Email*</label>
          <input
            type="email"
            required
            placeholder="you@example.com"
            className="w-full rounded-xl soft-input px-4 py-2.5 text-sm"
          />
        </div>
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-medium text-[#2C221E]">Subject</label>
        <input
          type="text"
          placeholder="Custom order, sizing question, etc."
          className="w-full rounded-xl soft-input px-4 py-2.5 text-sm"
        />
      </div>
      <div>
        <label className="mb-1.5 block text-xs font-medium text-[#2C221E]">Message*</label>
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
  );
}
