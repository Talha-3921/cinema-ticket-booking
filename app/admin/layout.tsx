import { Suspense, type ReactNode } from "react";
import { requireAdmin } from "@/lib/auth-user";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import "./admin.css";

async function AdminShell({ children }: { children: ReactNode }) {
  const user = await requireAdmin();
  return <div className="admin-shell"><Suspense fallback={<aside className="admin-sidebar" />}><AdminSidebar name={user.name} /></Suspense>
    <main id="admin-content" className="admin-main">{children}</main>
  </div>;
}
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={<p role="status" className="account-status">Opening the control room…</p>}><AdminShell>{children}</AdminShell></Suspense>;
}
