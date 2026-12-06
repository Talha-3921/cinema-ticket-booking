import { Suspense } from "react";
import { requireUser } from "@/lib/auth-user";
import { Button } from "@/components/ui/Button";
import { PageBackground } from "@/components/layout/PageBackground";
import { listOwnedBookings } from "@/lib/db/bookings";

export const metadata = { title: "Dashboard", description: "Review your account, upcoming shows and Newxlist ticket history." };
async function DashboardContent() {
  const user = await requireUser("/dashboard");
  const bookings = await listOwnedBookings(user.id);
  const upcoming = bookings.filter(item => item.canCancel).sort((a, b) => a.showtime.startsAt.localeCompare(b.showtime.startsAt));
  const displayTime = new Intl.DateTimeFormat("en-PK", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" });
  return <main className="tickets-content account-dashboard">
    <header className="tickets-heading"><h1>YOUR DASHBOARD.</h1><p>Welcome, {user.name}.</p></header>
    <div className="tickets-main dashboard-body">
      <dl className="dashboard-stats">
        <div><dt>Total bookings</dt><dd>{bookings.length}</dd></div>
        <div><dt>Upcoming</dt><dd>{upcoming.length}</dd></div>
        <div><dt>Cancelled</dt><dd>{bookings.filter(item => item.status === "cancelled").length}</dd></div>
      </dl>
      <section className="dashboard-screenings" aria-labelledby="upcoming-heading">
        <h2 id="upcoming-heading">UPCOMING SCREENINGS</h2>
        {upcoming.length ? <ul>{upcoming.slice(0, 5).map(item => <li key={item.id}>
          <div><strong>{item.movie.title}</strong><p>{item.cinema.name} · {displayTime.format(new Date(item.showtime.startsAt))}</p></div>
          <Button href={"/dashboard/bookings/" + item.id} variant="secondary">View Ticket</Button>
        </li>)}</ul> : <p>Choose a screening to start your next cinema visit.</p>}
      </section>
      <nav className="dashboard-actions" aria-label="Account shortcuts">
        <Button href="/movies">Browse Movies</Button><Button href="/tickets" variant="secondary">My Tickets</Button>
        {user.role === "ADMIN" && <Button href="/admin" variant="secondary">Admin Dashboard</Button>}
      </nav>
    </div>
  </main>;
}
export default function Dashboard() {
  return <PageBackground src="/assets/backgrounds/dune.webp" className="tickets-page" preload lockOnScroll>
    <Suspense fallback={<p role="status" className="account-status">Loading dashboard…</p>}><DashboardContent /></Suspense>
  </PageBackground>;
}
