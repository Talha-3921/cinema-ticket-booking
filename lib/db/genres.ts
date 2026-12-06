import "server-only";
import { prisma } from "@/lib/prisma";
export function listGenres() {
  return prisma.genre.findMany({ where: { movieIds: { isEmpty: false } }, select: { name: true }, orderBy: { name: "asc" } });
}
