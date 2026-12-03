import { NextResponse } from "next/server";
import { getPublicSettings } from "@/lib/settings";

export async function GET() {
  try {
    const settings = await getPublicSettings();
    return NextResponse.json({ ok: true, settings });
  } catch (error) {
    console.error("[api/store] error:", error);
    return NextResponse.json({ ok: false, error: "Settings load failed" }, { status: 500 });
  }
}
