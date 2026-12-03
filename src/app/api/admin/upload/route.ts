import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { StorageError, uploadProductImage } from "@/lib/storage";

export async function POST(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Login করুন" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const files = [
      ...formData.getAll("files"),
      ...formData.getAll("file"),
    ].filter((entry): entry is File => entry instanceof File && entry.size > 0);

    if (files.length === 0) {
      return NextResponse.json({ ok: false, error: "কোনো ছবি নির্বাচন করা হয়নি" }, { status: 400 });
    }

    if (files.length > 12) {
      return NextResponse.json(
        { ok: false, error: "একবারে সর্বোচ্চ ১২টি ছবি আপলোড করা যাবে" },
        { status: 400 }
      );
    }

    const urls = await Promise.all(files.map((file) => uploadProductImage(file)));
    return NextResponse.json({ ok: true, urls });
  } catch (error) {
    if (error instanceof StorageError) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
    }
    console.error("[api/admin/upload] error:", error);
    return NextResponse.json(
      { ok: false, error: "ছবি upload করা যায়নি। আবার চেষ্টা করুন।" },
      { status: 500 }
    );
  }
}
