import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-user";

async function MissingAdminSection(): Promise<never> {
  await requireAdmin();
  notFound();
}
export default function AdminSection() {
  return <Suspense fallback={<p role="status" className="account-status">Checking administrator access…</p>}><MissingAdminSection /></Suspense>;
}
