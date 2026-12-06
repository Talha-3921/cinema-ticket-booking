"use server";

import { AuthError } from "next-auth";
import { Prisma } from "@prisma/client";
import { hash } from "bcryptjs";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { loginSchema, registerSchema, safeCallback } from "@/lib/auth-input";

type AuthState = { message?: string; errors?: Partial<Record<"name" | "email" | "password" | "confirmation", string[]>> };

export async function loginAction(_previous: AuthState, data: FormData): Promise<AuthState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(data));
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };
  try {
    await signIn("credentials", { ...parsed.data, redirectTo: safeCallback(data.get("callbackUrl")) });
  } catch (error) {
    if (error instanceof AuthError) {
      return { message: error.type === "CredentialsSignin" ? "Email or password is incorrect." : "Sign-in is temporarily unavailable. Try again shortly." };
    }
    throw error;
  }
  return {};
}

export async function registerAction(_previous: AuthState, data: FormData): Promise<AuthState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(data));
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };
  const { name, email, password } = parsed.data;
  try {
    await prisma.user.create({ data: { name, email, passwordHash: await hash(password, 12), role: "USER" } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { errors: { email: ["An account already uses this email address."] } };
    }
    return { message: "Registration is temporarily unavailable. Try again shortly." };
  }
  const query = new URLSearchParams({ registered: "1", callbackUrl: safeCallback(data.get("callbackUrl")) });
  redirect("/login?" + query);
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
