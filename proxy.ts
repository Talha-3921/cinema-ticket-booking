import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import authConfig from "./auth.config";
import { safeCallback } from "@/lib/auth-input";

const { auth } = NextAuth(authConfig);

export default auth(request => {
  const { pathname, search } = request.nextUrl;
  const guestPage = pathname === "/login" || pathname === "/register";
  if (!guestPage && !request.auth?.user?.id) {
    const login = new URL("/login", request.url);
    login.searchParams.set("callbackUrl", safeCallback(pathname + search));
    return NextResponse.redirect(login);
  }
  // Guest pages and admin routes do the authoritative database check themselves.
  return NextResponse.next();
});

export const config = {
  matcher: ["/login", "/register", "/dashboard/:path*", "/admin/:path*", "/tickets", "/my-tickets", "/booking/:path*", "/checkout", "/confirmation"],
};
