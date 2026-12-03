import { after, type NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { createOrder, OrderError } from "@/lib/orders";
import { sendOrderNotification } from "@/lib/telegram";
import { rateLimit } from "@/lib/rate-limit";
import { normalizePhone } from "@/lib/validation";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const requestHost =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    new URL(request.url).host;
  const allowedOrigin = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;

  if (origin) {
    let originHost = "";
    try {
      originHost = new URL(origin).host;
    } catch {
      originHost = "";
    }
    if (
      origin !== new URL(request.url).origin &&
      origin !== allowedOrigin &&
      originHost !== requestHost
    ) {
      return NextResponse.json({ error: "অনুমোদিত origin নয়" }, { status: 403 });
    }
  }

  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "local";
  const ipLimit = rateLimit(`order-ip:${ip}`, 10, 10 * 60 * 1000);

  if (!ipLimit.allowed) {
    return NextResponse.json(
      { error: "অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।" },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (body && typeof body === "object" && "phone" in body) {
    const phone = normalizePhone(String((body as { phone?: unknown }).phone || ""));
    if (phone) {
      const phoneLimit = rateLimit(`order-phone:${phone}`, 4, 10 * 60 * 1000);
      if (!phoneLimit.allowed) {
        return NextResponse.json(
          { error: "এই নম্বর থেকে অনেকবার অর্ডার করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।" },
          { status: 429 }
        );
      }
    }
  }

  try {
    const order = await createOrder(body);

    // Send Telegram after the response so a slow bot never blocks checkout.
    after(async () => {
      await sendOrderNotification(order.id);
    });

    return NextResponse.json(
      {
        ok: true,
        orderId: order.id,
        orderNumber: order.orderNumber,
        totalBDT: order.totalBDT,
        subtotalBDT: order.subtotalBDT,
        shippingBDT: order.shippingBDT,
        discountBDT: order.discountBDT,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message || "তথ্য সঠিক নয়", issues: error.issues },
        { status: 400 }
      );
    }

    if (error instanceof OrderError) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: 400 });
    }

    console.error("[api/orders] unexpected error:", error);
    return NextResponse.json(
      { error: "অর্ডার সেভ করা যায়নি। একটু পরে আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }
}
