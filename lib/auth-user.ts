import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { safeCallback } from "@/lib/auth-input";

export async function getCurrentUser() {
  await connection();
  const session = await auth();
  const id = session?.user?.id;
  if (!id || !/^[a-f0-9]{24}$/i.test(id)) return null;
  return prisma.user.findUnique({ where: { id }, select: { id: true, name: true, email: true, role: true } });
}

export async function requireUser(path = "/dashboard") {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=" + encodeURIComponent(safeCallback(path)));
  return user;
}

export async function requireAdmin(path = "/admin") {
  const user = await requireUser(path);
  if (user.role !== "ADMIN") redirect("/403");
  return user;
}

export async function authorizeApi(adminOnly = false) {
  const user = await getCurrentUser();
  const headers = { "Cache-Control": "private, no-store" };
  if (!user) return { error: Response.json({ error: "Unauthorized" }, { status: 401, headers }) };
  if (adminOnly && user.role !== "ADMIN") return { error: Response.json({ error: "Forbidden" }, { status: 403, headers }) };
  return { user };
}
