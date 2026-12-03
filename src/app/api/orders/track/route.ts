import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getOrderForTracking } from "@/lib/orders";
import { rateLimit } from "@/lib/rate-limit";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const orderNumber = searchParams.get("orderNumber")?.trim() || "";
  const phone = searchParams.get("phone")?.trim() || "";

  if (!orderNumber || !phone) {
    return NextResponse.json(
      { error: "Order number এবং ফোন নম্বর দুটোই দিন।" },
      { status: 400 }
    );
  }

  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`track:${ip}`, 20, 10 * 60 * 1000).allowed) {
    return NextResponse.json({ error: "অনেকবার চেষ্টা হয়েছে। পরে আবার দিন।" }, { status: 429 });
  }

  try {
    const order = await getOrderForTracking(orderNumber, phone);

    if (!order) {
      return NextResponse.json(
        { error: "এই order number ও ফোন নম্বর দিয়ে কোনো অর্ডার পাওয়া যায়নি।" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      order: {
        orderNumber: order.orderNumber,
        status: order.status,
        createdAt: order.createdAt,
        customerName: order.customerName,
        phone: order.phone,
        address: order.address,
        area: order.area,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        subtotalBDT: order.subtotalBDT,
        discountBDT: order.discountBDT,
        shippingBDT: order.shippingBDT,
        totalBDT: order.totalBDT,
        notes: order.notes,
        items: order.items.map((item) => ({
          name: item.name,
          image: item.image,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
          lineTotalBDT: item.lineTotalBDT,
        })),
      },
    });
  } catch (error) {
    console.error("[api/orders/track] error:", error);
    return NextResponse.json({ error: "অর্ডার খোঁজা যায়নি।" }, { status: 500 });
  }
}
