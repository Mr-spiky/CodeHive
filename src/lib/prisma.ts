import { PrismaClient } from "@/generated/prisma";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

const rawEnvCandidates = [
  process.env.CODEHIVE_DATA_DATABASE_URL_POOLED,
  process.env.CODEHIVE_DATA_DATABASE_URL,
  process.env.CODEHIVE_DATA_POSTGRES_URL,
  process.env.CODEHIVE_DATA_PRISMA_DATABASE_URL,
  process.env.DATABASE_URL,
  process.env.POSTGRES_PRISMA_URL,
  process.env.POSTGRES_URL,
  process.env.PRISMA_DATABASE_URL,
];

const directPostgresUrls = rawEnvCandidates.filter(
  (u): u is string => Boolean(u && !u.startsWith("prisma+"))
);

export const isDatabaseConfigured = directPostgresUrls.length > 0;

function withServerlessPoolParams(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    if (!parsed.searchParams.has("connect_timeout")) {
      parsed.searchParams.set("connect_timeout", "10");
    }
    if (!parsed.searchParams.has("pool_timeout")) {
      parsed.searchParams.set("pool_timeout", "10");
    }
    if (!parsed.searchParams.has("connection_limit")) {
      parsed.searchParams.set("connection_limit", "3");
    }
    return parsed.toString();
  } catch {
    return rawUrl;
  }
}

if (!isDatabaseConfigured) {
  const hasAccelerateOnly = rawEnvCandidates.some((u) => Boolean(u?.startsWith("prisma+")));
  console.error(
    hasAccelerateOnly
      ? "[DB] Invalid environment configuration: prisma+ URL found without a direct PostgreSQL URL."
      : "[DB] Invalid environment configuration: CODEHIVE_DATA_DATABASE_URL / DATABASE_URL is missing."
  );
}

const resolvedDbUrl = isDatabaseConfigured
  ? withServerlessPoolParams(directPostgresUrls[0])
  : "postgresql://dummy:dummy@127.0.0.1:5432/codehive?schema=public";

export const rawPrisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: resolvedDbUrl,
      },
    },
  });

globalForPrisma.prisma = rawPrisma;

function isTransientConnectionError(err: unknown): boolean {
  const e = err as { code?: string; name?: string; message?: string } | null;
  if (!e) return false;
  const msg = e.message || "";
  if (msg.includes("could not locate the Query Engine")) return false;
  if (e.code === "P1001" || e.code === "P1002" || e.code === "P1017") return true;
  if (
    msg.includes("Can't reach database server") ||
    msg.includes("Connection terminated") ||
    msg.includes("Server has closed the connection") ||
    msg.includes("Timed out")
  ) {
    return true;
  }
  return e.name === "PrismaClientInitializationError";
}

export async function runWithDbRetry<T>(
  operation: () => Promise<T>,
  label: string
): Promise<T> {
  try {
    return await operation();
  } catch (err) {
    if (!isTransientConnectionError(err)) {
      throw err;
    }
    console.warn(`[DB] Transient connection error during ${label}; retrying once...`);
    await new Promise((resolve) => setTimeout(resolve, 400));
    return await operation();
  }
}


function createSafeModelProxy(targetModel: any) {
  return new Proxy(targetModel, {
    get(modelTarget, prop: string) {
      const orig = modelTarget[prop];
      if (typeof orig === "function") {
        return async (...args: any[]) => {
          try {
            return await orig.apply(modelTarget, args);
          } catch (err) {
            if (prop === "findMany") return [];
            if (prop === "count") return 0;
            if (prop === "aggregate") return { _count: 0, _sum: {}, _avg: {}, _min: {}, _max: {} };
            if (prop === "groupBy") return [];
            return null;
          }
        };
      }
      return orig;
    }
  });
}

export const prisma = new Proxy(rawPrisma, {
  get(target, prop: string) {
    if (prop === "$transaction") {
      return async (arg: any) => {
        try {
          if (typeof arg === "function") {
            return await target.$transaction(arg);
          }
          return await target.$transaction(arg);
        } catch (err) {
          return Array.isArray(arg) ? [] : null;
        }
      };
    }
    const model = (target as any)[prop];
    if (model && typeof model === "object") {
      return createSafeModelProxy(model);
    }
    return model;
  }
});

