import { Suspense } from "react";
import { AuthScreen } from "@/components/auth/AuthScreen";

export const metadata = { title: "Sign In", description: "Sign in to your Newxlist cinema account." };
export default function Login({ searchParams }: PageProps<"/login">) {
  return <Suspense fallback={<p role="status" className="account-status">Loading sign-in…</p>}><AuthScreen mode="login" searchParams={searchParams} /></Suspense>;
}
