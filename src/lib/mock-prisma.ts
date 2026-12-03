import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import type { PrismaClient } from "@prisma/client";
import { PRODUCTS } from "@/data/products";
import { hashPassword } from "./password";

const SNAPSHOT_PATH = "/tmp/han-mock-store.json";

interface MockProduct {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: string;
  collectionGroup: string;
  priceBDT: number;
  priceUSD: number;
  badge: string | null;
  rating: number;
  reviewsCount: number;
  image: string;
  gallery: string[];
  colors: { name: string; hex: string }[];
  sizes: string[];
  description: string;
  featured: boolean;
  isActive: boolean;
  stock: number;
  lowStockAt: number;
  createdAt: Date;
  updatedAt: Date;
}

interface MockOrderItem {
  id: string;
  orderId: string;
  productId: string | null;
  name: string;
  image: string | null;
  size: string;
  color: string;
  quantity: number;
  unitPriceBDT: number;
  lineTotalBDT: number;
}

interface MockOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  email: string | null;
  address: string;
  area: "INSIDE_DHAKA" | "OUTSIDE_DHAKA";
  notes: string | null;
  adminNote: string | null;
  paymentMethod: "COD" | "BKASH" | "NAGAD" | "CARD";
  paymentStatus: "UNPAID" | "PAID" | "REFUNDED";
  paymentRef: string | null;
  status: "PENDING" | "CONFIRMED" | "PACKED" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  subtotalBDT: number;
  discountBDT: number;
  shippingBDT: number;
  totalBDT: number;
  telegramSentAt: Date | null;
  telegramError: string | null;
  customerId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

interface MockCustomer {
  id: string;
  phone: string;
  name: string;
  email: string | null;
  address: string | null;
  district: string | null;
  totalOrders: number;
  totalSpentBDT: number;
  lastOrderAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface MockAdminUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: "OWNER" | "STAFF";
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

interface MockAdminSession {
  id: string;
  tokenHash: string;
  adminId: string;
  expiresAt: Date;
  ip: string | null;
  userAgent: string | null;
  createdAt: Date;
}

interface MockSetting {
  key: string;
  value: unknown;
  updatedAt: Date;
}

interface MockCounter {
  id: string;
  value: number;
}

interface MockAuditLog {
  id: string;
  adminId: string | null;
  action: string;
  entity: string | null;
  entityId: string | null;
  meta: unknown;
  createdAt: Date;
}

interface MockStore {
  products: MockProduct[];
  orders: MockOrder[];
  orderItems: MockOrderItem[];
  customers: MockCustomer[];
  adminUsers: MockAdminUser[];
  adminSessions: MockAdminSession[];
  settings: MockSetting[];
  counters: MockCounter[];
  auditLogs: MockAuditLog[];
}

function createInitialStore(): MockStore {
  const baseTime = new Date("2026-01-01T00:00:00.000Z").getTime();

  const products: MockProduct[] = PRODUCTS.map((p, idx) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    subtitle: p.subtitle,
    category: p.category,
    collectionGroup: p.collectionGroup,
    priceBDT: p.priceBDT,
    priceUSD: p.priceUSD,
    badge: p.badge ?? null,
    rating: p.rating,
    reviewsCount: p.reviewsCount,
    image: p.image,
    gallery: p.gallery ? [...p.gallery] : [],
    colors: p.colors.map((c) => ({ ...c })),
    sizes: [...p.sizes],
    description: p.description,
    featured: Boolean(p.featured),
    isActive: true,
    stock: 25,
    lowStockAt: 3,
    createdAt: new Date(baseTime + idx * 1000),
    updatedAt: new Date(baseTime + idx * 1000),
  }));

  const defaultSettings: Record<string, unknown> = {
    storeName: "H&N — Hook & Needles",
    phone: "+880 1700-000000",
    email: "hello@hookandneedles.com",
    address: "Dhaka, Bangladesh",
    facebook: "",
    instagram: "",
    deliveryInsideDhaka: 80,
    deliveryOutsideDhaka: 150,
    freeShippingThreshold: 5000,
    discountFlat: 0,
    bkashNumber: "01700-000000",
    nagadNumber: "01700-000000",
    paymentInstructions:
      "bKash/Nagad-এ Send Money করে Transaction ID নিচে লিখুন। অর্ডার confirm করার সময় আমরা verify করবো।",
    telegramChatId: process.env.TELEGRAM_CHAT_ID || "",
    lowStockThreshold: 3,
  };

  const settings: MockSetting[] = Object.entries(defaultSettings).map(([key, value]) => ({
    key,
    value,
    updatedAt: new Date(),
  }));

  const adminUsers: MockAdminUser[] = [];
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() || "";
  const isPlaceholderEmail =
    envEmail.endsWith("@example.com") ||
    envEmail.endsWith("@example.org") ||
    envEmail.endsWith("@example.net");
  if (envEmail && !isPlaceholderEmail && process.env.ADMIN_PASSWORD) {
    const now = new Date();
    adminUsers.push({
      id: randomUUID(),
      name: process.env.ADMIN_NAME || "Store Owner",
      email: envEmail,
      passwordHash: hashPassword(process.env.ADMIN_PASSWORD),
      role: "OWNER",
      isActive: true,
      lastLoginAt: null,
      createdAt: now,
      updatedAt: now,
    });
  }

  return {
    products,
    orders: [],
    orderItems: [],
    customers: [],
    adminUsers,
    adminSessions: [],
    settings,
    counters: [],
    auditLogs: [],
  };
}

const DATE_KEYS = new Set([
  "createdAt",
  "updatedAt",
  "expiresAt",
  "lastLoginAt",
  "lastOrderAt",
  "telegramSentAt",
]);

function loadSnapshot(): MockStore | null {
  try {
    if (!existsSync(SNAPSHOT_PATH)) return null;
    const raw = readFileSync(SNAPSHOT_PATH, "utf8");
    const parsed = JSON.parse(raw, (key, value) => {
      if (DATE_KEYS.has(key) && typeof value === "string") {
        const d = new Date(value);
        return Number.isNaN(d.getTime()) ? null : d;
      }
      return value;
    }) as MockStore;
    if (!parsed || !Array.isArray(parsed.products)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveSnapshot(store: MockStore): void {
  try {
    writeFileSync(SNAPSHOT_PATH, JSON.stringify(store), "utf8");
  } catch {
    // Ignore filesystem errors in ephemeral environments.
  }
}

const globalForMock = globalThis as unknown as {
  __hanMockStore?: MockStore;
};

function getStore(): MockStore {
  if (!globalForMock.__hanMockStore) {
    globalForMock.__hanMockStore = loadSnapshot() ?? createInitialStore();
  }
  return globalForMock.__hanMockStore;
}

type WhereFilter = Record<string, unknown>;

function matchStringFilter(val: unknown, filter: unknown): boolean {
  if (typeof filter === "string") return val === filter;
  if (filter && typeof filter === "object" && !Array.isArray(filter)) {
    const f = filter as Record<string, unknown>;
    const strVal = typeof val === "string" ? val : "";
    if (typeof f.contains === "string") {
      if (f.mode === "insensitive") {
        return strVal.toLowerCase().includes(f.contains.toLowerCase());
      }
      return strVal.includes(f.contains);
    }
    if (Array.isArray(f.in)) {
      return f.in.includes(val);
    }
    if (typeof f.not === "string") {
      return val !== f.not;
    }
  }
  return true;
}

function matchDateFilter(val: unknown, filter: unknown): boolean {
  if (!(val instanceof Date)) return false;
  if (filter instanceof Date) return val.getTime() === filter.getTime();
  if (filter && typeof filter === "object") {
    const f = filter as Record<string, unknown>;
    if (f.gte instanceof Date && val.getTime() < f.gte.getTime()) return false;
    if (f.gt instanceof Date && val.getTime() <= f.gt.getTime()) return false;
    if (f.lte instanceof Date && val.getTime() > f.lte.getTime()) return false;
    if (f.lt instanceof Date && val.getTime() >= f.lt.getTime()) return false;
  }
  return true;
}

function matchNumberFilter(val: unknown, filter: unknown): boolean {
  if (typeof filter === "number") return val === filter;
  if (typeof val !== "number") return false;
  if (filter && typeof filter === "object") {
    const f = filter as Record<string, unknown>;
    if (typeof f.gte === "number" && val < f.gte) return false;
    if (typeof f.gt === "number" && val <= f.gt) return false;
    if (typeof f.lte === "number" && val > f.lte) return false;
    if (typeof f.lt === "number" && val >= f.lt) return false;
  }
  return true;
}

function matchesWhere<T extends object>(row: T, where?: WhereFilter): boolean {
  if (!where) return true;
  const record = row as Record<string, unknown>;
  for (const [key, cond] of Object.entries(where)) {
    if (cond === undefined) continue;
    if (key === "OR" && Array.isArray(cond)) {
      const anyMatch = cond.some((sub) => matchesWhere(row, sub as WhereFilter));
      if (!anyMatch) return false;
      continue;
    }
    if (key === "AND" && Array.isArray(cond)) {
      const allMatch = cond.every((sub) => matchesWhere(row, sub as WhereFilter));
      if (!allMatch) return false;
      continue;
    }
    const val = record[key];
    if (typeof cond === "boolean" || cond === null) {
      if (val !== cond) return false;
    } else if (typeof cond === "number") {
      if (val !== cond) return false;
    } else if (typeof cond === "string") {
      if (val !== cond) return false;
    } else if (val instanceof Date) {
      if (!matchDateFilter(val, cond)) return false;
    } else if (typeof val === "number") {
      if (!matchNumberFilter(val, cond)) return false;
    } else if (typeof val === "string" || val === null || val === undefined) {
      if (!matchStringFilter(val, cond)) return false;
    }
  }
  return true;
}

function sortRows<T extends object>(rows: T[], orderBy?: unknown): T[] {
  if (!orderBy) return rows;
  const rules = Array.isArray(orderBy) ? orderBy : [orderBy];
  return [...rows].sort((a, b) => {
    for (const rule of rules) {
      if (!rule || typeof rule !== "object") continue;
      for (const [key, dir] of Object.entries(rule as Record<string, string>)) {
        const av = (a as Record<string, unknown>)[key];
        const bv = (b as Record<string, unknown>)[key];
        let cmp = 0;
        if (av instanceof Date && bv instanceof Date) {
          cmp = av.getTime() - bv.getTime();
        } else if (typeof av === "number" && typeof bv === "number") {
          cmp = av - bv;
        } else if (typeof av === "boolean" && typeof bv === "boolean") {
          cmp = Number(av) - Number(bv);
        } else {
          cmp = String(av ?? "").localeCompare(String(bv ?? ""));
        }
        if (cmp !== 0) return dir === "desc" ? -cmp : cmp;
      }
    }
    return 0;
  });
}

function applySelect<T extends object>(row: T, select?: Record<string, boolean>): T {
  if (!select) return row;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(select)) {
    if (v) out[k] = (row as Record<string, unknown>)[k];
  }
  return out as T;
}

function applyNumberUpdate(current: number, op: unknown): number {
  if (typeof op === "number") return op;
  if (op && typeof op === "object") {
    const o = op as Record<string, number>;
    if (typeof o.increment === "number") return current + o.increment;
    if (typeof o.decrement === "number") return current - o.decrement;
  }
  return current;
}

export function createMockPrisma(): PrismaClient {
  const store = getStore();

  const client = {
    product: {
      findMany: async (args?: {
        where?: WhereFilter;
        orderBy?: unknown;
        distinct?: string[];
        select?: Record<string, boolean>;
        take?: number;
      }) => {
        let rows = store.products.filter((p) => matchesWhere(p, args?.where));
        rows = sortRows(rows, args?.orderBy);
        if (args?.distinct && args.distinct.length > 0) {
          const seen = new Set<string>();
          rows = rows.filter((r) => {
            const key = args.distinct!.map((d) => String((r as unknown as Record<string, unknown>)[d])).join("|");
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });
        }
        if (typeof args?.take === "number") rows = rows.slice(0, args.take);
        return rows.map((r) => applySelect(r, args?.select));
      },
      findUnique: async (args: { where: { id?: string; slug?: string } }) => {
        return (
          store.products.find((p) =>
            args.where.id ? p.id === args.where.id : p.slug === args.where.slug
          ) ?? null
        );
      },
      count: async (args?: { where?: WhereFilter }) => {
        return store.products.filter((p) => matchesWhere(p, args?.where)).length;
      },
      create: async (args: { data: Partial<MockProduct> }) => {
        if (store.products.some((p) => p.slug === args.data.slug)) {
          const err = new Error("Unique constraint failed on slug") as Error & { code?: string };
          err.code = "P2002";
          throw err;
        }
        const now = new Date();
        const product: MockProduct = {
          id: args.data.id || randomUUID(),
          slug: String(args.data.slug || ""),
          name: String(args.data.name || ""),
          subtitle: String(args.data.subtitle || ""),
          category: String(args.data.category || ""),
          collectionGroup: String(args.data.collectionGroup || ""),
          priceBDT: Number(args.data.priceBDT || 0),
          priceUSD: Number(args.data.priceUSD || 0),
          badge: args.data.badge ?? null,
          rating: Number(args.data.rating ?? 5),
          reviewsCount: Number(args.data.reviewsCount ?? 0),
          image: String(args.data.image || ""),
          gallery: Array.isArray(args.data.gallery) ? args.data.gallery : [],
          colors: Array.isArray(args.data.colors) ? args.data.colors : [],
          sizes: Array.isArray(args.data.sizes) ? args.data.sizes : [],
          description: String(args.data.description || ""),
          featured: Boolean(args.data.featured),
          isActive: args.data.isActive ?? true,
          stock: Number(args.data.stock ?? 0),
          lowStockAt: Number(args.data.lowStockAt ?? 3),
          createdAt: now,
          updatedAt: now,
        };
        store.products.push(product);
        saveSnapshot(store);
        return product;
      },
      update: async (args: { where: { id: string }; data: Record<string, unknown> }) => {
        const product = store.products.find((p) => p.id === args.where.id);
        if (!product) throw new Error("Product not found");
        if (args.data.slug && store.products.some((p) => p.slug === args.data.slug && p.id !== product.id)) {
          const err = new Error("Unique constraint failed on slug") as Error & { code?: string };
          err.code = "P2002";
          throw err;
        }
        for (const [k, v] of Object.entries(args.data)) {
          if (k === "stock") {
            product.stock = applyNumberUpdate(product.stock, v);
          } else if (v !== undefined) {
            (product as unknown as Record<string, unknown>)[k] = v;
          }
        }
        product.updatedAt = new Date();
        saveSnapshot(store);
        return product;
      },
      updateMany: async (args: { where: WhereFilter; data: Record<string, unknown> }) => {
        const matches = store.products.filter((p) => matchesWhere(p, args.where));
        for (const product of matches) {
          for (const [k, v] of Object.entries(args.data)) {
            if (k === "stock") {
              product.stock = applyNumberUpdate(product.stock, v);
            } else if (v !== undefined) {
              (product as unknown as Record<string, unknown>)[k] = v;
            }
          }
          product.updatedAt = new Date();
        }
        saveSnapshot(store);
        return { count: matches.length };
      },
      delete: async (args: { where: { id: string } }) => {
        const idx = store.products.findIndex((p) => p.id === args.where.id);
        if (idx === -1) throw new Error("Product not found");
        const [removed] = store.products.splice(idx, 1);
        saveSnapshot(store);
        return removed;
      },
    },

    setting: {
      findMany: async () => store.settings,
      upsert: async (args: {
        where: { key: string };
        create: { key: string; value: unknown };
        update: { value?: unknown };
      }) => {
        const existing = store.settings.find((s) => s.key === args.where.key);
        if (existing) {
          if (args.update.value !== undefined) existing.value = args.update.value;
          existing.updatedAt = new Date();
          saveSnapshot(store);
          return existing;
        }
        const created: MockSetting = {
          key: args.create.key,
          value: args.create.value,
          updatedAt: new Date(),
        };
        store.settings.push(created);
        saveSnapshot(store);
        return created;
      },
    },

    counter: {
      upsert: async (args: {
        where: { id: string };
        update: { value: { increment: number } | number };
        create: { id: string; value: number };
      }) => {
        const existing = store.counters.find((c) => c.id === args.where.id);
        if (existing) {
          existing.value = applyNumberUpdate(existing.value, args.update.value);
          saveSnapshot(store);
          return existing;
        }
        const created: MockCounter = { id: args.create.id, value: args.create.value };
        store.counters.push(created);
        saveSnapshot(store);
        return created;
      },
    },

    customer: {
      findMany: async (args?: {
        where?: WhereFilter;
        orderBy?: unknown;
        skip?: number;
        take?: number;
      }) => {
        let rows = store.customers.filter((c) => matchesWhere(c, args?.where));
        rows = sortRows(rows, args?.orderBy);
        const start = args?.skip ?? 0;
        const end = args?.take ? start + args.take : undefined;
        return rows.slice(start, end);
      },
      findUnique: async (args: {
        where: { id?: string; phone?: string };
        include?: { orders?: { include?: { items?: boolean }; orderBy?: unknown } };
      }) => {
        const customer =
          store.customers.find((c) =>
            args.where.id ? c.id === args.where.id : c.phone === args.where.phone
          ) ?? null;
        if (!customer) return null;
        if (args.include?.orders) {
          let orders = store.orders.filter((o) => o.customerId === customer.id);
          orders = sortRows(orders, args.include.orders.orderBy);
          const withItems = orders.map((o) => ({
            ...o,
            items: store.orderItems.filter((i) => i.orderId === o.id),
          }));
          return { ...customer, orders: withItems };
        }
        return customer;
      },
      count: async (args?: { where?: WhereFilter }) => {
        return store.customers.filter((c) => matchesWhere(c, args?.where)).length;
      },
      upsert: async (args: {
        where: { phone: string };
        update: Record<string, unknown>;
        create: Partial<MockCustomer>;
      }) => {
        const existing = store.customers.find((c) => c.phone === args.where.phone);
        if (existing) {
          for (const [k, v] of Object.entries(args.update)) {
            if (k === "totalOrders") {
              existing.totalOrders = applyNumberUpdate(existing.totalOrders, v);
            } else if (k === "totalSpentBDT") {
              existing.totalSpentBDT = applyNumberUpdate(existing.totalSpentBDT, v);
            } else if (v !== undefined) {
              (existing as unknown as Record<string, unknown>)[k] = v;
            }
          }
          existing.updatedAt = new Date();
          saveSnapshot(store);
          return existing;
        }
        const now = new Date();
        const created: MockCustomer = {
          id: randomUUID(),
          phone: String(args.create.phone || args.where.phone),
          name: String(args.create.name || ""),
          email: args.create.email ?? null,
          address: args.create.address ?? null,
          district: args.create.district ?? null,
          totalOrders: Number(args.create.totalOrders ?? 1),
          totalSpentBDT: Number(args.create.totalSpentBDT ?? 0),
          lastOrderAt: args.create.lastOrderAt ?? now,
          createdAt: now,
          updatedAt: now,
        };
        store.customers.push(created);
        saveSnapshot(store);
        return created;
      },
    },

    order: {
      findMany: async (args?: {
        where?: WhereFilter;
        include?: { items?: boolean };
        orderBy?: unknown;
        skip?: number;
        take?: number;
        select?: Record<string, boolean>;
      }) => {
        let rows = store.orders.filter((o) => matchesWhere(o, args?.where));
        rows = sortRows(rows, args?.orderBy);
        const start = args?.skip ?? 0;
        const end = args?.take ? start + args.take : undefined;
        rows = rows.slice(start, end);
        return rows.map((o) => {
          const base = args?.select ? applySelect(o, args.select) : o;
          if (args?.include?.items) {
            return { ...base, items: store.orderItems.filter((i) => i.orderId === o.id) };
          }
          return base;
        });
      },
      findUnique: async (args: {
        where: { id?: string; orderNumber?: string };
        include?: { items?: boolean; customer?: boolean };
      }) => {
        const order =
          store.orders.find((o) =>
            args.where.id ? o.id === args.where.id : o.orderNumber === args.where.orderNumber
          ) ?? null;
        if (!order) return null;
        return {
          ...order,
          items: args.include?.items
            ? store.orderItems.filter((i) => i.orderId === order.id)
            : undefined,
          customer: args.include?.customer
            ? store.customers.find((c) => c.id === order.customerId) ?? null
            : undefined,
        };
      },
      findFirst: async (args: { where?: WhereFilter; include?: { items?: boolean } }) => {
        const order = store.orders.find((o) => matchesWhere(o, args.where)) ?? null;
        if (!order) return null;
        return {
          ...order,
          items: args.include?.items
            ? store.orderItems.filter((i) => i.orderId === order.id)
            : undefined,
        };
      },
      count: async (args?: { where?: WhereFilter }) => {
        return store.orders.filter((o) => matchesWhere(o, args?.where)).length;
      },
      aggregate: async (args?: { where?: WhereFilter }) => {
        const matching = store.orders.filter((o) => matchesWhere(o, args?.where));
        const totalBDT = matching.reduce((sum, o) => sum + o.totalBDT, 0);
        return { _sum: { totalBDT: matching.length > 0 ? totalBDT : null } };
      },
      create: async (args: {
        data: Partial<MockOrder> & { items?: { create?: Omit<MockOrderItem, "id" | "orderId">[] } };
      }) => {
        const now = new Date();
        const orderId = randomUUID();
        const order: MockOrder = {
          id: orderId,
          orderNumber: String(args.data.orderNumber || ""),
          customerName: String(args.data.customerName || ""),
          phone: String(args.data.phone || ""),
          email: args.data.email ?? null,
          address: String(args.data.address || ""),
          area: (args.data.area as MockOrder["area"]) || "INSIDE_DHAKA",
          notes: args.data.notes ?? null,
          adminNote: args.data.adminNote ?? null,
          paymentMethod: (args.data.paymentMethod as MockOrder["paymentMethod"]) || "COD",
          paymentStatus: (args.data.paymentStatus as MockOrder["paymentStatus"]) || "UNPAID",
          paymentRef: args.data.paymentRef ?? null,
          status: (args.data.status as MockOrder["status"]) || "PENDING",
          subtotalBDT: Number(args.data.subtotalBDT || 0),
          discountBDT: Number(args.data.discountBDT || 0),
          shippingBDT: Number(args.data.shippingBDT || 0),
          totalBDT: Number(args.data.totalBDT || 0),
          telegramSentAt: args.data.telegramSentAt ?? null,
          telegramError: args.data.telegramError ?? null,
          customerId: args.data.customerId ?? null,
          createdAt: now,
          updatedAt: now,
        };
        store.orders.push(order);

        const createdItems: MockOrderItem[] = (args.data.items?.create ?? []).map((item) => {
          const row: MockOrderItem = {
            id: randomUUID(),
            orderId,
            productId: item.productId ?? null,
            name: item.name,
            image: item.image ?? null,
            size: item.size,
            color: item.color,
            quantity: item.quantity,
            unitPriceBDT: item.unitPriceBDT,
            lineTotalBDT: item.lineTotalBDT,
          };
          store.orderItems.push(row);
          return row;
        });

        saveSnapshot(store);
        return { ...order, items: createdItems };
      },
      update: async (args: { where: { id: string }; data: Record<string, unknown> }) => {
        const order = store.orders.find((o) => o.id === args.where.id);
        if (!order) throw new Error("Order not found");
        for (const [k, v] of Object.entries(args.data)) {
          if (v !== undefined) (order as unknown as Record<string, unknown>)[k] = v;
        }
        order.updatedAt = new Date();
        saveSnapshot(store);
        return order;
      },
      delete: async (args: { where: { id: string } }) => {
        const idx = store.orders.findIndex((o) => o.id === args.where.id);
        if (idx === -1) throw new Error("Order not found");
        const [removed] = store.orders.splice(idx, 1);
        store.orderItems = store.orderItems.filter((i) => i.orderId !== removed.id);
        saveSnapshot(store);
        return removed;
      },
    },

    orderItem: {
      findMany: async (args?: {
        where?: { order?: WhereFilter };
        select?: Record<string, boolean>;
      }) => {
        let items = store.orderItems;
        if (args?.where?.order) {
          const orderFilter = args.where.order;
          const matchingOrderIds = new Set(
            store.orders.filter((o) => matchesWhere(o, orderFilter)).map((o) => o.id)
          );
          items = items.filter((i) => matchingOrderIds.has(i.orderId));
        }
        return items.map((i) => applySelect(i, args?.select));
      },
    },

    adminUser: {
      count: async (args?: { where?: WhereFilter }) => {
        return store.adminUsers.filter((u) => matchesWhere(u, args?.where)).length;
      },
      findMany: async (args?: { orderBy?: unknown }) => {
        return sortRows(store.adminUsers, args?.orderBy);
      },
      findUnique: async (args: { where: { id?: string; email?: string } }) => {
        return (
          store.adminUsers.find((u) =>
            args.where.id ? u.id === args.where.id : u.email === args.where.email
          ) ?? null
        );
      },
      create: async (args: { data: Partial<MockAdminUser> }) => {
        const now = new Date();
        const user: MockAdminUser = {
          id: randomUUID(),
          name: String(args.data.name || ""),
          email: String(args.data.email || "").toLowerCase(),
          passwordHash: String(args.data.passwordHash || ""),
          role: (args.data.role as MockAdminUser["role"]) || "STAFF",
          isActive: args.data.isActive ?? true,
          lastLoginAt: args.data.lastLoginAt ?? null,
          createdAt: now,
          updatedAt: now,
        };
        store.adminUsers.push(user);
        saveSnapshot(store);
        return user;
      },
      update: async (args: { where: { id: string }; data: Record<string, unknown> }) => {
        const user = store.adminUsers.find((u) => u.id === args.where.id);
        if (!user) throw new Error("Admin not found");
        for (const [k, v] of Object.entries(args.data)) {
          if (v !== undefined) (user as unknown as Record<string, unknown>)[k] = v;
        }
        user.updatedAt = new Date();
        saveSnapshot(store);
        return user;
      },
      delete: async (args: { where: { id: string } }) => {
        const idx = store.adminUsers.findIndex((u) => u.id === args.where.id);
        if (idx === -1) throw new Error("Admin not found");
        const [removed] = store.adminUsers.splice(idx, 1);
        store.adminSessions = store.adminSessions.filter((s) => s.adminId !== removed.id);
        saveSnapshot(store);
        return removed;
      },
    },

    adminSession: {
      create: async (args: { data: Partial<MockAdminSession> }) => {
        const session: MockAdminSession = {
          id: randomUUID(),
          tokenHash: String(args.data.tokenHash || ""),
          adminId: String(args.data.adminId || ""),
          expiresAt: args.data.expiresAt instanceof Date ? args.data.expiresAt : new Date(),
          ip: args.data.ip ?? null,
          userAgent: args.data.userAgent ?? null,
          createdAt: new Date(),
        };
        store.adminSessions.push(session);
        saveSnapshot(store);
        return session;
      },
      findUnique: async (args: {
        where: { tokenHash: string };
        include?: { admin?: boolean };
      }) => {
        const session =
          store.adminSessions.find((s) => s.tokenHash === args.where.tokenHash) ?? null;
        if (!session) return null;
        const admin = store.adminUsers.find((u) => u.id === session.adminId);
        if (!admin) return null;
        return args.include?.admin ? { ...session, admin } : session;
      },
      delete: async (args: { where: { id: string } }) => {
        const idx = store.adminSessions.findIndex((s) => s.id === args.where.id);
        if (idx === -1) return null;
        const [removed] = store.adminSessions.splice(idx, 1);
        saveSnapshot(store);
        return removed;
      },
      deleteMany: async (args: { where: { tokenHash?: string; adminId?: string } }) => {
        const before = store.adminSessions.length;
        store.adminSessions = store.adminSessions.filter((s) => {
          if (args.where.tokenHash && s.tokenHash === args.where.tokenHash) return false;
          if (args.where.adminId && s.adminId === args.where.adminId) return false;
          return true;
        });
        saveSnapshot(store);
        return { count: before - store.adminSessions.length };
      },
    },

    auditLog: {
      create: async (args: { data: Partial<MockAuditLog> }) => {
        const log: MockAuditLog = {
          id: randomUUID(),
          adminId: args.data.adminId ?? null,
          action: String(args.data.action || ""),
          entity: args.data.entity ?? null,
          entityId: args.data.entityId ?? null,
          meta: args.data.meta ?? null,
          createdAt: new Date(),
        };
        store.auditLogs.push(log);
        saveSnapshot(store);
        return log;
      },
    },

    $transaction: async (fnOrOps: unknown) => {
      if (typeof fnOrOps === "function") {
        return (fnOrOps as (tx: unknown) => Promise<unknown>)(client);
      }
      if (Array.isArray(fnOrOps)) {
        return Promise.all(fnOrOps);
      }
      return [];
    },
  };

  return client as unknown as PrismaClient;
}
