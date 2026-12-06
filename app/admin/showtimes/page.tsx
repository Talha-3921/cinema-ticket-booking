import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-user";
import { findShowtime, listShowtimes } from "@/lib/db/showtimes";
import { movieOptions } from "@/lib/db/movies";
import { listCinemas } from "@/lib/db/cinemas";
import { listAuditoriums } from "@/lib/db/auditoriums";
import { deleteShowtimeAction } from "../actions";
import { AdminHeader, DataTable, EmptyState, Notice, Pages, StatusBadge } from "@/components/admin/AdminUI";
import { ShowtimeForm } from "@/components/admin/ShowtimeForm";
import { DeleteRecord } from "@/components/admin/MutationForm";

export const metadata = { title: "Manage Showtimes" };
export default function Showtimes(props: PageProps<"/admin/showtimes">) {
  return <Suspense fallback={<p role="status">Loading showtimes…</p>}><ShowtimesContent {...props} /></Suspense>;
}

async function ShowtimesContent({ searchParams }: PageProps<"/admin/showtimes">) {
  await requireAdmin("/admin/showtimes");
  const query = await searchParams;
  const page = Number(query.page);
  const [results, editing] = await Promise.all([
    listShowtimes({ page: Number.isInteger(page) && page > 0 && page <= 10000 ? page : 1, limit: 20 }, true),
    typeof query.edit === "string" ? findShowtime(query.edit, true) : null,
  ]);
  if (query.edit && !editing) notFound();
  const showForm = editing || query.new === "1";
  const [movieRows, cinemas] = showForm ? await Promise.all([
    movieOptions(editing?.movieId),
    listCinemas(),
  ]) : [[], []];
  const cinemaOptions = await Promise.all(cinemas.map(async cinema => ({ ...cinema, auditoriums: await listAuditoriums(cinema.id) })));
  return <><AdminHeader title="SHOWTIMES." description="Schedule screenings, validate auditorium availability and set per-seat pricing. Times use Asia/Karachi.">
    <Link className="admin-button admin-primary" href="/admin/showtimes?new=1#showtime-form">Add showtime</Link>
  </AdminHeader><Notice value={query.notice} />
    {showForm && <section id="showtime-form" className="admin-section"><h2>{editing ? "Edit screening" : "New screening"}</h2>
      <ShowtimeForm key={editing?.id ?? "new"} showtime={editing ?? undefined} cinemas={cinemaOptions} movies={movieRows.map(movie => ({ id: movie.publicId, title: movie.title }))} />
      <Link className="admin-button" href="/admin/showtimes">Close form</Link>
    </section>}
    {results.data.length ? <DataTable title="Screening schedule" columns={["Film", "Cinema", "Karachi time", "Format", "Seat price", "Status", "Actions"]}>
      {results.data.map(slot => <tr key={slot.id}><td data-label="Film"><strong>{slot.movieTitle}</strong></td>
        <td data-label="Cinema">{slot.cinema.name}<small>{slot.auditorium}</small></td><td data-label="Karachi time">{slot.date} · {slot.time}</td>
        <td data-label="Format">{slot.format}</td><td data-label="Seat price">PKR {slot.pricePkr.toLocaleString("en-PK")}</td>
        <td data-label="Status"><StatusBadge value={slot.status === "SCHEDULED" && !slot.isFuture ? "Elapsed" : slot.status} /></td>
        <td data-label="Actions"><div className="admin-actions"><Link className="admin-button" href={"/admin/showtimes?edit=" + slot.id + "#showtime-form"}>Edit</Link>
          <DeleteRecord action={deleteShowtimeAction} id={slot.id} name={slot.movieTitle + " screening at " + slot.time} /></div></td></tr>)}
    </DataTable> : <EmptyState>No screenings on this page.</EmptyState>}
    <Pages path="/admin/showtimes" page={results.pagination.page} pages={results.pagination.pages} />
  </>;
}
