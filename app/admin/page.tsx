import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth-user";
import { adminStats, recentBookings } from "@/lib/db/admin";
import { AdminHeader, BookingTable, StatCard } from "@/components/admin/AdminUI";

export const metadata = { title: "Admin Dashboard" };
async function AdminContent() {
  await requireAdmin();
  const [stats, bookings] = await Promise.all([adminStats(), recentBookings(0, 5)]);
  return <><AdminHeader title="ADMIN DASHBOARD." description="Manage the Newxlist catalog, cinemas and screening schedule." />
    <div className="admin-stats">{([["Movies", stats.movies], ["Cinemas", stats.cinemas], ["Showtimes", stats.showtimes], ["Registered users", stats.users], ["Bookings", stats.bookings]] as const).map(([title, value]) => <StatCard key={title} title={title} value={value} />)}</div>
    <StatCard title="Simulated confirmed booking value (PKR)" value={stats.simulatedBookingValuePkr} />
    <section className="admin-section"><h2>Recent bookings</h2><BookingTable rows={bookings} /></section>
  </>;
}
export default function Admin() {
  return <Suspense fallback={<p role="status" className="account-status">Loading admin dashboard…</p>}><AdminContent /></Suspense>;
}
