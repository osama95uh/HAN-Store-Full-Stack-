import React from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { BotanicalCorner } from "@/components/BrandMark";
import { ContactForm } from "@/components/ContactForm";
import { getCachedSettings } from "@/lib/settings";

export default async function ContactPage() {
  const settings = await getCachedSettings();
  const phoneDisplay = settings.phone || "01882806631";
  const emailDisplay = settings.email || "hello@hookandneedles.com";
  const addressDisplay = settings.address || "Dhaka, Bangladesh";
  const telHref = `tel:${phoneDisplay.replace(/[^\d+]/g, "")}`;

  return (
    <div className="relative overflow-hidden bg-[#F5EFE6] py-12 sm:py-16">
      <BotanicalCorner position="top-left" />
      <BotanicalCorner position="bottom-right" />

      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-10">
        <div className="mb-10 text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#A65E3E]">
            GET IN TOUCH
          </p>
          <h1 className="mt-2 font-serif text-4xl font-normal text-[#2C221E]">
            Contact Hook &amp; Needles
          </h1>
          <p className="mt-2 text-sm text-[#5B4B42]">
            Custom sizing, wholesale orders, or yarn questions — we&apos;d love to hear from you.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="soft-card space-y-5 rounded-2xl p-6">
              <div className="flex items-start gap-3.5">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#A65E3E]" />
                <div>
                  <h2 className="text-sm font-semibold text-[#2C221E]">Phone</h2>
                  <p className="mt-0.5 text-xs text-[#6E5D53]">
                    <a href={telHref} className="hover:text-[#A65E3E]">
                      {phoneDisplay}
                    </a>{" "}
                    (10 AM – 8 PM)
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#A65E3E]" />
                <div>
                  <h2 className="text-sm font-semibold text-[#2C221E]">Email</h2>
                  <p className="mt-0.5 text-xs text-[#6E5D53]">
                    <a href={`mailto:${emailDisplay}`} className="break-all hover:text-[#A65E3E]">
                      {emailDisplay}
                    </a>
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#A65E3E]" />
                <div>
                  <h2 className="text-sm font-semibold text-[#2C221E]">Studio</h2>
                  <p className="mt-0.5 text-xs text-[#6E5D53]">{addressDisplay}</p>
                </div>
              </div>

              {(settings.facebook || settings.instagram) && (
                <div className="flex flex-wrap items-center gap-2 border-t border-[#E5D9C8] pt-4 text-xs">
                  {settings.facebook && (
                    <a
                      href={settings.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-[#DDD0BF] bg-[#FAF6F0] px-3.5 py-1.5 font-medium text-[#5B4B42] hover:border-[#A65E3E] hover:text-[#A65E3E]"
                    >
                      Facebook
                    </a>
                  )}
                  {settings.instagram && (
                    <a
                      href={settings.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-[#DDD0BF] bg-[#FAF6F0] px-3.5 py-1.5 font-medium text-[#5B4B42] hover:border-[#A65E3E] hover:text-[#A65E3E]"
                    >
                      Instagram
                    </a>
                  )}
                </div>
              )}
            </div>

            <div id="returns" className="soft-card rounded-2xl p-6">
              <h3 id="faq" className="font-serif text-xl text-[#2C221E]">
                Shipping &amp; Returns
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#6E5D53]">
                Inside Dhaka delivery within 2–3 business days; nationwide within 4–5 days. Unused
                handmade items can be exchanged within 7 days of delivery.
              </p>
            </div>
          </div>

          <div className="glass-card rounded-3xl p-6 sm:p-8 lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
