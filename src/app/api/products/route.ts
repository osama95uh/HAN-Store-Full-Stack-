import { NextResponse } from "next/server";
import { getStoreProducts } from "@/lib/products";

export async function GET() {
  try {
    const products = await getStoreProducts();
    return NextResponse.json(
      { ok: true, products },
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } }
    );
  } catch (error) {
    console.error("[api/products] error:", error);
    return NextResponse.json({ ok: false, products: [] }, { status: 500 });
  }
}
