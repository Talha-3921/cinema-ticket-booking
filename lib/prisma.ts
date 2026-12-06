import "server-only";
import { PrismaClient } from "@prisma/client";

const globalPrisma = globalThis as typeof globalThis & { newxlistPrisma?: PrismaClient };
export const prisma = globalPrisma.newxlistPrisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") globalPrisma.newxlistPrisma = prisma;
