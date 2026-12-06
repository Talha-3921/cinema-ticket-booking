import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export class CatalogError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export function missing(message: string): never { throw new CatalogError(404, message); }
export function conflict(message: string): never { throw new CatalogError(409, message); }
export function pageResult<T>(data: T[], total: number, page: number, limit: number) {
  return { data, pagination: { total, page, limit, pages: Math.ceil(total / limit) } };
}
export function describeError(error: unknown): CatalogError {
  if (error instanceof CatalogError) return error;
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") return new CatalogError(409, "A record with that unique value already exists.");
    if (error.code === "P2025") return new CatalogError(404, "Record not found.");
    if (error.code === "P2034") return new CatalogError(409, "Another catalog change is in progress. Please retry.");
  }
  return new CatalogError(500, "The catalog could not complete this request.");
}

// A real write gives MongoDB a shared conflict point for catalog invariants.
export async function catalogWrite<T>(work: (db: Prisma.TransactionClient) => Promise<T>) {
  return prisma.$transaction(async db => {
    await db.catalogWriteLock.upsert({
      where: { id: "catalog" }, create: { id: "catalog", revision: 1 }, update: { revision: { increment: 1 } },
    });
    return work(db);
  }, { timeout: 20000 });
}

export function karachiParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => parts.find(part => part.type === type)?.value;
  return { date: get("year") + "-" + get("month") + "-" + get("day"), time: get("hour") + ":" + get("minute") };
}
export function karachiInstant(date: string, time: string) { return new Date(date + "T" + time + ":00+05:00"); }
