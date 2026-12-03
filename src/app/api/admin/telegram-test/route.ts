import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getCurrentAdmin, recordAudit } from "@/lib/auth";
import { saveSettings, getSettings } from "@/lib/settings";
import { sendTelegramTest } from "@/lib/telegram";
import { revalidateTag } from "next/cache";

export async function POST(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Login করুন" }, { status: 401 });
  }

  let chatId = "";
  try {
    const body = (await request.json()) as { chatId?: string };
    chatId = String(body.chatId || "").trim();
  } catch {
    chatId = "";
  }

  if (chatId) {
    const settings = await getSettings();
    await saveSettings({ ...settings, telegramChatId: chatId });
    revalidateTag("settings", "max");
  }

  const result = await sendTelegramTest();

  await recordAudit(admin.id, "TEST_TELEGRAM", "setting", "store", {
    ok: result.ok,
    error: result.error,
  });

  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
