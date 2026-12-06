import { Suspense } from "react";
import { requireUser } from "@/lib/auth-user";
import { Button } from "@/components/ui/Button";

export const metadata = { title: "Dashboard" };
async function DashboardContent() {
  const user = await requireUser("/dashboard");
  return <main className="account-status"><h1>YOUR DASHBOARD.</h1>
    <p>Signed in as {user.name}. Account access is ready. Reservation management will be added with persistent booking.</p>
    <div className="flex flex-wrap gap-3"><Button href="/movies">Browse Movies</Button>
    {user.role === "ADMIN" && <Button href="/admin" variant="secondary">Admin Dashboard</Button>}</div>
  </main>;
}
export default function Dashboard() {
  return <Suspense fallback={<p role="status" className="account-status">Loading dashboard…</p>}><DashboardContent /></Suspense>;
}
