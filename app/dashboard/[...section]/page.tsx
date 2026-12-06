import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth-user";

async function MissingDashboardSection(): Promise<never> {
  await requireUser();
  notFound();
}
export default function DashboardSection() {
  return <Suspense fallback={<p role="status" className="account-status">Checking account access…</p>}><MissingDashboardSection /></Suspense>;
}
