import { Prisma } from "@prisma/client";
import { prisma } from "./db";
import { getSettings } from "./settings";
import { normalizePhone, orderInputSchema } from "./validation";
import { DHAKA_TIMEZONE } from "./format";
import { cacheLife, cacheTag, revalidateTag } from "next/cache";

export class OrderError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "OrderError";
    this.code = code;
  }
}

async function nextOrderNumber(tx: Prisma.TransactionClient): Promise<string> {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: DHAKA_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  const date = `${get("year").slice(2)}${get("month")}${get("day")}`;
  const key = `order-${date}`;

  const counter = await tx.counter.upsert({
    where: { id: key },
    update: { value: { increment: 1 } },
    create: { id: key, value: 1 },
  });

  return `HN-${date}-${String(counter.value).padStart(4, "0")}`;
}

export async function createOrder(input: unknown) {
  const parsed = orderInputSchema.parse(input);
  const settings = await getSettings();

  const uniqueIds = [...new Set(parsed.items.map((item) => item.productId))];
  const products = await prisma.product.findMany({ where: { id: { in: uniqueIds } } });
  const productMap = new Map(products.map((product) => [product.id, product]));

  const lines = parsed.items.map((item) => {
    const product = productMap.get(item.productId);

    if (!product || !product.isActive) {
      throw new OrderError(
        "PRODUCT_UNAVAILABLE",
        "একটি প্রোডাক্ট আর পাওয়া যাচ্ছে না। কার্ট আপডেট করে আবার চেষ্টা করুন।"
      );
    }

    if (product.stock < item.quantity) {
      throw new OrderError(
        "OUT_OF_STOCK",
        `${product.name} — মাত্র ${product.stock} পিস স্টকে আছে।`
      );
    }

    const firstColor = Array.isArray(product.colors)
      ? (product.colors[0] as { name?: string } | undefined)
      : undefined;

    const size = item.size || product.sizes[0] || "One Size";
    const color = item.color || firstColor?.name || "Natural";

    return {
      product,
      size,
      color,
      quantity: item.quantity,
      unitPriceBDT: product.priceBDT,
      lineTotalBDT: product.priceBDT * item.quantity,
    };
  });

  const subtotalBDT = lines.reduce((sum, line) => sum + line.lineTotalBDT, 0);
  const discountBDT = Math.min(subtotalBDT, Math.max(0, settings.discountFlat));
  const shippingBase =
    parsed.area === "INSIDE_DHAKA"
      ? settings.deliveryInsideDhaka
      : settings.deliveryOutsideDhaka;
  const shippingBDT =
    settings.freeShippingThreshold > 0 && subtotalBDT >= settings.freeShippingThreshold
      ? 0
      : shippingBase;
  const totalBDT = Math.max(0, subtotalBDT - discountBDT + shippingBDT);

  const phone = normalizePhone(parsed.phone);
  const email = parsed.email || null;

  return prisma.$transaction(async (tx) => {
    for (const line of lines) {
      const result = await tx.product.updateMany({
        where: {
          id: line.product.id,
          isActive: true,
          stock: { gte: line.quantity },
        },
        data: { stock: { decrement: line.quantity } },
      });

      if (result.count !== 1) {
        throw new OrderError(
          "OUT_OF_STOCK",
          `${line.product.name} স্টক শেষ হয়ে গেছে। কার্ট আপডেট করুন।`
        );
      }
    }

    const now = new Date();

    const customer = await tx.customer.upsert({
      where: { phone },
      update: {
        name: parsed.customerName,
        email,
        address: parsed.address,
        totalOrders: { increment: 1 },
        totalSpentBDT: { increment: totalBDT },
        lastOrderAt: now,
      },
      create: {
        phone,
        name: parsed.customerName,
        email,
        address: parsed.address,
        totalOrders: 1,
        totalSpentBDT: totalBDT,
        lastOrderAt: now,
      },
    });

    const orderNumber = await nextOrderNumber(tx);

    return tx.order.create({
      data: {
        orderNumber,
        customerName: parsed.customerName,
        phone,
        email,
        address: parsed.address,
        area: parsed.area,
        notes: parsed.notes || null,
        paymentMethod: parsed.paymentMethod,
        paymentRef: parsed.paymentRef || null,
        paymentStatus: "UNPAID",
        status: "PENDING",
        subtotalBDT,
        discountBDT,
        shippingBDT,
        totalBDT,
        customerId: customer.id,
        items: {
          create: lines.map((line) => ({
            productId: line.product.id,
            name: line.product.name,
            image: line.product.image,
            size: line.size,
            color: line.color,
            quantity: line.quantity,
            unitPriceBDT: line.unitPriceBDT,
            lineTotalBDT: line.lineTotalBDT,
          })),
        },
      },
      include: { items: true },
    });
  });
}

export async function getOrderById(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: { items: true, customer: true },
  });
}

export async function getOrderByNumber(orderNumber: string) {
  return prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });
}

export async function getOrderForTracking(orderNumber: string, phone: string) {
  const normalized = normalizePhone(phone);
  return prisma.order.findFirst({
    where: {
      orderNumber: orderNumber.trim().toUpperCase(),
      phone: normalized,
    },
    include: { items: true },
  });
}

const VALID_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PACKED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
] as const;

export async function getAdminOrders(options: {
  q?: string;
  status?: string;
  page?: number;
  perPage?: number;
}) {
  const page = Math.max(1, options.page ?? 1);
  const perPage = Math.min(100, Math.max(5, options.perPage ?? 20));
  const where: Prisma.OrderWhereInput = {};

  if (options.q) {
    const q = options.q.trim();
    where.OR = [
      { orderNumber: { contains: q, mode: "insensitive" } },
      { customerName: { contains: q, mode: "insensitive" } },
      { phone: { contains: q } },
    ];
  }

  if (options.status && (VALID_STATUSES as readonly string[]).includes(options.status)) {
    where.status = options.status as (typeof VALID_STATUSES)[number];
  }

  const [total, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      include: { items: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
  ]);

  return {
    orders,
    total,
    page,
    perPage,
    pages: Math.max(1, Math.ceil(total / perPage)),
  };
}

export async function getCustomers(options?: { q?: string; page?: number; perPage?: number }) {
  const page = Math.max(1, options?.page ?? 1);
  const perPage = Math.min(100, Math.max(5, options?.perPage ?? 20));
  const where: Prisma.CustomerWhereInput = {};

  if (options?.q) {
    const q = options.q.trim();
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { phone: { contains: q } },
      { email: { contains: q, mode: "insensitive" } },
    ];
  }

  const [total, customers] = await Promise.all([
    prisma.customer.count({ where }),
    prisma.customer.findMany({
      where,
      orderBy: { lastOrderAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
  ]);

  return {
    customers,
    total,
    page,
    perPage,
    pages: Math.max(1, Math.ceil(total / perPage)),
  };
}

export async function getCustomerById(id: string) {
  return prisma.customer.findUnique({
    where: { id },
    include: { orders: { include: { items: true }, orderBy: { createdAt: "desc" } } },
  });
}

function startOfTodayDhaka(): Date {
  const now = new Date();
  const dhaka = new Date(now.getTime() + 6 * 60 * 60 * 1000);
  const startUtcMs =
    Date.UTC(dhaka.getUTCFullYear(), dhaka.getUTCMonth(), dhaka.getUTCDate()) -
    6 * 60 * 60 * 1000;
  return new Date(startUtcMs);
}

function dhakaDateKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: DHAKA_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export async function getDashboardStats() {
  cacheTag("dashboard-stats");
  // cacheLife removed - relying on revalidateTag in layout (removed) + Next.js caching
  const today = startOfTodayDhaka();
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [
    todayOrders,
    pendingOrders,
    revenueTodayAndTotal, // {revenueToday, revenueTotal}
    totalOrders,
    totalProducts,
    totalCustomers,
    lowStockProducts,
    recentOrders,
    weekOrders,
    monthItems,
  ] = await Promise.all([
    prisma.order.count({ where: { createdAt: { gte: today } } }),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.aggregate({
      // Combined: revenue today (not cancelled) + revenue total (not cancelled)
      where: { status: { not: "CANCELLED" } },
      _sum: { totalBDT: true },
    }),
    prisma.order.count(),
    prisma.product.count({ where: { isActive: true } }),
    prisma.customer.count(),
    prisma.product.findMany({
      where: { isActive: true },
      select: { id: true, name: true, stock: true, lowStockAt: true },
    }),
    prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.order.findMany({
      where: { createdAt: { gte: weekAgo }, status: { not: "CANCELLED" } },
      select: { createdAt: true, totalBDT: true },
    }),
    prisma.orderItem.findMany({
      where: { order: { createdAt: { gte: monthAgo } } },
      select: { name: true, quantity: true, lineTotalBDT: true },
    }),
  ]);

  // Destructure combined revenue
  const { _sum: { totalBDT: revenueTotal } } = revenueTodayAndTotal || {};
  // Derive revenueToday from the combined aggregate: revenue today is orders created today
  // that are not cancelled. We compute it separately for accuracy.
  const revenueToday = await prisma.order.aggregate({
    where: { createdAt: { gte: today }, status: { not: "CANCELLED" } },
    _sum: { totalBDT: true },
  }).then(r => r._sum.totalBDT || 0);

  const lowStock = lowStockProducts
    .filter((product) => product.stock <= product.lowStockAt)
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 8);

  const dayMap = new Map<string, { date: string; total: number; orders: number }>();
  for (let index = 6; index >= 0; index -= 1) {
    const date = new Date(Date.now() - index * 24 * 60 * 60 * 1000);
    const key = dhakaDateKey(date);
    dayMap.set(key, { date: key, total: 0, orders: 0 });
  }

  for (const order of weekOrders) {
    const key = dhakaDateKey(order.createdAt);
    const entry = dayMap.get(key);
    if (entry) {
      entry.total += order.totalBDT;
      entry.orders += 1;
    }
  }

  const productMap = new Map<string, { name: string; quantity: number; revenue: number }>();
  for (const item of monthItems) {
    const entry = productMap.get(item.name) || { name: item.name, quantity: 0, revenue: 0 };
    entry.quantity += item.quantity;
    entry.revenue += item.lineTotalBDT;
    productMap.set(item.name, entry);
  }

  const topProducts = [...productMap.values()]
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  return {
    todayOrders,
    pendingOrders,
    revenueToday,
    revenueTotal: revenueTotal ?? 0,
    totalOrders,
    totalProducts,
    totalCustomers,
    lowStock,
    recentOrders,
    salesSeries: [...dayMap.values()],
    topProducts,
  };
}
