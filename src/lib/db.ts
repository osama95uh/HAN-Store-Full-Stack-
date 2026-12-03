import { PrismaClient } from "@prisma/client";
import { createMockPrisma } from "./mock-prisma";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  prismaUseMock?: boolean;
};

function hasValidPostgresUrl(url: string | undefined): boolean {
  if (!url) return false;
  if (!/^postgres(ql)?:\/\//i.test(url)) return false;
  try {
    const parsed = new URL(url);
    return Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

function isDbConnectionError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as { name?: string; code?: string; message?: string };
  if (err.name === "PrismaClientInitializationError") return true;
  if (err.code && ["P1000", "P1001", "P1002", "P1003", "P1012", "P1013", "P1017"].includes(err.code)) {
    return true;
  }
  const msg = err.message || "";
  return (
    msg.includes("Error parsing connection string") ||
    msg.includes("Can't reach database server") ||
    msg.includes("Environment variable not found: DATABASE_URL") ||
    msg.includes("Connection refused") ||
    msg.includes("ECONNREFUSED")
  );
}

function createResilientPrisma(): PrismaClient {
  const mock = createMockPrisma();

  if (!hasValidPostgresUrl(process.env.DATABASE_URL)) {
    console.warn("[AI Studio] Database URL missing or invalid — using in-memory database mock");
    globalForPrisma.prismaUseMock = true;
    return mock;
  }

  let real: PrismaClient;
  try {
    real = new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
  } catch {
    console.warn("[AI Studio] Database not connected — using in-memory database mock");
    globalForPrisma.prismaUseMock = true;
    return mock;
  }

  const wrapModel = (modelKey: keyof PrismaClient) => {
    const mockModel = mock[modelKey] as unknown as Record<string, (...args: unknown[]) => Promise<unknown>>;
    const realModel = real[modelKey] as unknown as Record<string, (...args: unknown[]) => Promise<unknown>>;

    return new Proxy(realModel, {
      get(target, methodProp) {
        const key = String(methodProp);
        const realFn = target[key];
        const mockFn = mockModel?.[key];
        if (typeof realFn !== "function") return realFn;

        return async (...args: unknown[]) => {
          if (globalForPrisma.prismaUseMock && typeof mockFn === "function") {
            return mockFn.apply(mockModel, args);
          }
          try {
            return await realFn.apply(target, args);
          } catch (error) {
            if (isDbConnectionError(error) && typeof mockFn === "function") {
              console.warn("[AI Studio] Database unreachable — switching to in-memory database mock");
              globalForPrisma.prismaUseMock = true;
              return mockFn.apply(mockModel, args);
            }
            throw error;
          }
        };
      },
    });
  };

  return new Proxy(real, {
    get(target, prop) {
      if (prop === "$transaction") {
        return async (...args: unknown[]) => {
          if (globalForPrisma.prismaUseMock) {
            return (mock.$transaction as (...a: unknown[]) => Promise<unknown>)(...args);
          }
          try {
            return await (target.$transaction as (...a: unknown[]) => Promise<unknown>)(...args);
          } catch (error) {
            if (isDbConnectionError(error)) {
              console.warn("[AI Studio] Database unreachable — switching to in-memory database mock");
              globalForPrisma.prismaUseMock = true;
              return (mock.$transaction as (...a: unknown[]) => Promise<unknown>)(...args);
            }
            throw error;
          }
        };
      }

      if (typeof prop === "string" && prop in mock && !prop.startsWith("$")) {
        return wrapModel(prop as keyof PrismaClient);
      }

      const val = (target as unknown as Record<string | symbol, unknown>)[prop];
      return typeof val === "function" ? val.bind(target) : val;
    },
  });
}

export const prisma: PrismaClient = globalForPrisma.prisma ?? createResilientPrisma();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
