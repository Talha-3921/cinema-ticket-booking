import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth-user";
import { adminBookings } from "@/lib/db/bookings";
import { adminBookingQuery } from "@/lib/booking-input";
import { AdminHeader, DataTable, EmptyState, Pages, StatusBadge } from "@/components/admin/AdminUI";
import { CancelBookingButton } from "@/components/admin/CancelBookingButton";

export const metadata = { title: "Booking Administration" };
export default function Bookings(props: PageProps<"/admin/bookings">) {
  return <Suspense fallback={<p role="status">Loading bookings…</p>}><BookingsContent {...props} /></Suspense>;
}

async function BookingsContent({ searchParams }: PageProps<"/admin/bookings">) {
  await requireAdmin("/admin/bookings");
  const raw = await searchParams;
  const parsed = adminBookingQuery.safeParse({ q: raw.q, status: raw.status || undefined, page: raw.page });
  const filters = parsed.success ? parsed.data : adminBookingQuery.parse({});
  const { data, pagination } = await adminBookings(filters);
  const format = new Intl.DateTimeFormat("en-PK", { timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "short" });
  return <><AdminHeader title="BOOKINGS." description="Review database ticket records and their simulated booking values." />
    <form action="/admin/bookings" className="admin-toolbar">
      <label>Search bookings<input name="q" type="search" defaultValue={filters.q} placeholder="Reference, name or email" maxLength={120} /></label>
      <label>Status<select name="status" defaultValue={filters.status ?? ""}>
        <option value="">All statuses</option><option value="CONFIRMED">Confirmed</option><option value="CANCELLED">Cancelled</option><option value="PENDING">Pending</option>
      </select></label>
      <button className="admin-button" type="submit">Apply filters</button>
    </form>
    {data.length ? <DataTable title="Bookings" columns={["Reference", "Customer", "Screening", "Seats", "Total", "Status", "Manage"]}>
      {data.map(row => <tr key={row.id}>
        <td data-label="Reference">{row.id}</td>
        <td data-label="Customer"><div>{row.customer.fullName}<small>{row.customer.email}</small><small>{row.customer.phone}</small></div></td>
        <td data-label="Screening"><div>{row.movie.title}<small>{row.cinema.name} · {row.showtime.auditorium}</small><small>{format.format(new Date(row.showtime.startsAt))}</small></div></td>
        <td data-label="Seats">{row.seatLabels.join(", ") || "—"}</td>
        <td data-label="Total">PKR {row.totalPkr.toLocaleString("en-PK")}</td>
        <td data-label="Status"><StatusBadge value={row.status.toUpperCase()} /></td>
        <td data-label="Manage">{row.canCancel ? <CancelBookingButton id={row.id} /> : "—"}</td>
      </tr>)}
    </DataTable> : <EmptyState>No bookings match these filters.</EmptyState>}
    <Pages path="/admin/bookings" page={pagination.page} pages={pagination.pages} filters={{ q: filters.q ?? "", status: filters.status ?? "" }} />
  </>;
}
