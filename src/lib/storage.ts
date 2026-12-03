import { randomUUID } from "node:crypto";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "product-images";
const MAX_BYTES = 5 * 1024 * 1024;

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

let client: SupabaseClient | null = null;
let bucketReady: Promise<void> | null = null;

function getClient(): SupabaseClient {
  if (client) return client;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secret) {
    throw new Error("Supabase URL বা secret key সেট করা নেই");
  }

  client = createClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

async function ensureBucket(): Promise<void> {
  if (bucketReady) return bucketReady;

  bucketReady = (async () => {
    const supabase = getClient();
    const { data } = await supabase.storage.getBucket(BUCKET);
    if (data) return;

    const { error } = await supabase.storage.createBucket(BUCKET, {
      public: true,
      fileSizeLimit: "5MB",
    });

    if (error && !error.message.toLowerCase().includes("already exists")) {
      throw new Error(`Storage bucket তৈরি করা যায়নি: ${error.message}`);
    }
  })();

  try {
    await bucketReady;
  } catch (error) {
    bucketReady = null;
    throw error;
  }
}

export class StorageError extends Error {}

export async function uploadProductImage(file: File): Promise<string> {
  if (!file || file.size === 0) {
    throw new StorageError("কোনো ছবি নির্বাচন করা হয়নি");
  }
  if (file.size > MAX_BYTES) {
    throw new StorageError("ছবির সাইজ ৫ MB এর কম হতে হবে");
  }

  const extension = ALLOWED_TYPES[file.type];
  if (!extension) {
    throw new StorageError("JPG, PNG, WEBP, GIF বা AVIF ছবি দিন");
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) {
    const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");
    return `data:${file.type};base64,${base64}`;
  }

  await ensureBucket();

  const supabase = getClient();
  const objectPath = `products/${Date.now()}-${randomUUID()}${extension}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await supabase.storage.from(BUCKET).upload(objectPath, buffer, {
    contentType: file.type,
    upsert: false,
    cacheControl: "31536000",
  });

  if (error) {
    throw new StorageError(`ছবি upload ব্যর্থ: ${error.message}`);
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(objectPath);
  return data.publicUrl;
}

export function getStorageFilename(url: string): string | null {
  try {
    return path.basename(new URL(url).pathname);
  } catch {
    return null;
  }
}
