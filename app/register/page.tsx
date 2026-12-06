import { Suspense } from "react";
import { AuthScreen } from "@/components/auth/AuthScreen";

export const metadata = { title: "Create Account", description: "Create your Newxlist cinema account." };
export default function Register({ searchParams }: PageProps<"/register">) {
  return <Suspense fallback={<p role="status" className="account-status">Loading registration…</p>}><AuthScreen mode="register" searchParams={searchParams} /></Suspense>;
}
