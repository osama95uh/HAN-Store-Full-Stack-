import { z } from "zod";

/** Normalise Bangladeshi phone numbers to `01XXXXXXXXX`. */
export function normalizePhone(input: string): string {
  const digits = input.replace(/[^\d+]/g, "");
  if (digits.startsWith("+880")) return `0${digits.slice(4)}`;
  if (digits.startsWith("880")) return `0${digits.slice(3)}`;
  if (digits.startsWith("1") && digits.length === 10) return `0${digits}`;
  return digits;
}

export const phoneSchema = z
  .string()
  .trim()
  .transform(normalizePhone)
  .refine((value) => /^01[3-9]\d{8}$/.test(value), "সঠিক মোবাইল নম্বর দিন (যেমন 01712345678)");

export const orderItemSchema = z.object({
  productId: z.string().min(1),
  size: z.string().trim().max(40).default("One Size"),
  color: z.string().trim().max(60).default("Natural"),
  quantity: z.coerce.number().int().min(1).max(20),
});

export const orderInputSchema = z
  .object({
    customerName: z.string().trim().min(2, "নাম লিখুন").max(80),
    phone: phoneSchema,
    email: z.string().trim().email("সঠিক email দিন").max(120).optional().or(z.literal("")),
    address: z.string().trim().min(5, "সম্পূর্ণ ঠিকানা লিখুন").max(300),
    area: z.enum(["INSIDE_DHAKA", "OUTSIDE_DHAKA"]).default("INSIDE_DHAKA"),
    notes: z.string().trim().max(500).optional().or(z.literal("")),
    paymentMethod: z.enum(["COD", "BKASH", "NAGAD", "CARD"]).default("COD"),
    paymentRef: z.string().trim().max(80).optional().or(z.literal("")),
    items: z.array(orderItemSchema).min(1, "কার্ট খালি").max(50),
  })
  .superRefine((value, ctx) => {
    if ((value.paymentMethod === "BKASH" || value.paymentMethod === "NAGAD") && !value.paymentRef) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["paymentRef"],
        message: "bKash/Nagad Transaction ID দিন",
      });
    }
  });

export type OrderInput = z.infer<typeof orderInputSchema>;

export const productInputSchema = z.object({
  name: z.string().trim().min(2).max(140),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug শুধু ছোট হাতের অক্ষর, সংখ্যা ও ড্যাশ দিয়ে হবে"),
  subtitle: z.string().trim().max(180).optional().or(z.literal("")),
  category: z.string().trim().min(1).max(60),
  collectionGroup: z.string().trim().min(1).max(60),
  priceBDT: z.coerce.number().int().min(0).max(10_000_000),
  priceUSD: z.coerce.number().int().min(0).max(1_000_000),
  badge: z.string().trim().max(30).optional().or(z.literal("")),
  rating: z.coerce.number().min(0).max(5).default(5),
  reviewsCount: z.coerce.number().int().min(0).default(0),
  description: z.string().trim().max(4000).optional().or(z.literal("")),
  stock: z.coerce.number().int().min(0).max(1_000_000).default(0),
  lowStockAt: z.coerce.number().int().min(0).max(10_000).default(3),
  sizes: z.string().trim().max(500).optional().or(z.literal("")),
  colors: z.string().trim().max(2000).optional().or(z.literal("")),
  gallery: z.string().trim().max(50_000_000).optional().or(z.literal("")),
  imageUrl: z.string().trim().max(10_000_000).optional().or(z.literal("")),
  featured: z.coerce.boolean().default(false),
  isActive: z.coerce.boolean().default(true),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email("সঠিক email দিন").max(160),
  password: z.string().min(6, "পাসওয়ার্ড কমপক্ষে ৬ অক্ষর").max(200),
});

export const adminSetupSchema = adminLoginSchema.extend({
  name: z.string().trim().min(2, "নাম লিখুন").max(80),
});

export const adminCreateSchema = adminSetupSchema.extend({
  role: z.enum(["OWNER", "STAFF"]).default("STAFF"),
});

export const settingsSchema = z.object({
  storeName: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(40),
  email: z.string().trim().max(160),
  address: z.string().trim().max(300),
  facebook: z.string().trim().max(300),
  instagram: z.string().trim().max(300),
  deliveryInsideDhaka: z.coerce.number().int().min(0).max(100_000),
  deliveryOutsideDhaka: z.coerce.number().int().min(0).max(100_000),
  freeShippingThreshold: z.coerce.number().int().min(0).max(10_000_000),
  discountFlat: z.coerce.number().int().min(0).max(10_000_000),
  bkashNumber: z.string().trim().max(60),
  nagadNumber: z.string().trim().max(60),
  paymentInstructions: z.string().trim().max(1000),
  telegramChatId: z.string().trim().max(80),
  lowStockThreshold: z.coerce.number().int().min(0).max(10_000),
});
