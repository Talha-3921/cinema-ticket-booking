import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth-user";
import { Button } from "@/components/ui/Button";

export const metadata = { title: "Admin Dashboard" };
async function AdminContent() {
  const admin = await requireAdmin();
  return <main className="account-status"><h1>ADMIN DASHBOARD.</h1>
    <p>Signed in as {admin.name}. Administrator access is ready. Catalog and cinema management will be added in Phase 2.</p>
    <Button href="/dashboard">Your Dashboard</Button>
  </main>;
}
export default function Admin() {
  return <Suspense fallback={<p role="status" className="account-status">Loading admin dashboard…</p>}><AdminContent /></Suspense>;
}
