import { redirect } from "next/navigation";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth-user";

/** Preserve links from earlier phases while /tickets is the canonical history route. */
export default function LegacyTicketsPage() {
  return <Suspense fallback={<p role="status">Loading tickets…</p>}><TicketsRedirect /></Suspense>;
}
async function TicketsRedirect(): Promise<never> {
  await requireUser("/my-tickets");
  redirect("/tickets");
}
