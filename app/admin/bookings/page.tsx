import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth-user";
import { adminStats, recentBookings } from "@/lib/db/admin";
import { AdminHeader, BookingTable, Pages } from "@/components/admin/AdminUI";

export const metadata = { title: "Booking Administration" };
export default function Bookings(props: PageProps<"/admin/bookings">) {
  return <Suspense fallback={<p role="status">Loading bookings…</p>}><BookingsContent {...props} /></Suspense>;
}

async function BookingsContent({ searchParams }: PageProps<"/admin/bookings">) {
  await requireAdmin("/admin/bookings");
  const raw = Number((await searchParams).page);
  const page = Number.isInteger(raw) && raw > 0 && raw <= 10000 ? raw : 1;
  const [bookings, stats] = await Promise.all([recentBookings((page - 1) * 25), adminStats()]);
  return <><AdminHeader title="BOOKINGS." description="Review database ticket records and their simulated booking values." />
    <BookingTable rows={bookings} /><Pages path="/admin/bookings" page={page} pages={Math.ceil(stats.bookings / 25)} />
  </>;
}
