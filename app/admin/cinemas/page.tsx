import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-user";
import { listCinemas } from "@/lib/db/cinemas";
import { listAuditoriums } from "@/lib/db/auditoriums";
import { deleteCinemaAction } from "../actions";
import { AdminHeader, DataTable, EmptyState, Notice } from "@/components/admin/AdminUI";
import { CinemaForm } from "@/components/admin/CinemaForm";
import { DeleteRecord } from "@/components/admin/MutationForm";

export const metadata = { title: "Manage Cinemas" };
export default function Cinemas(props: PageProps<"/admin/cinemas">) {
  return <Suspense fallback={<p role="status">Loading cinemas…</p>}><CinemasContent {...props} /></Suspense>;
}

async function CinemasContent({ searchParams }: PageProps<"/admin/cinemas">) {
  await requireAdmin("/admin/cinemas");
  const query = await searchParams;
  const cinemas = await listCinemas();
  const editing = cinemas.find(cinema => cinema.id === query.edit);
  if (query.edit && !editing) notFound();
  const halls = await Promise.all(cinemas.map(async cinema => [cinema.id, await listAuditoriums(cinema.id)] as const));
  const auditoriumMap = new Map(halls);
  return <><AdminHeader title="CINEMAS." description="Manage locations, supported projection formats and auditorium seating.">
    <Link className="admin-button admin-primary" href="/admin/cinemas?new=1#cinema-form">Add cinema</Link>
  </AdminHeader><Notice value={query.notice} />
    {(editing || query.new === "1") && <section id="cinema-form" className="admin-section">
      <h2>{editing ? "Edit " + editing.name : "New cinema"}</h2><CinemaForm key={editing?.id ?? "new"} cinema={editing} />
      <Link className="admin-button" href="/admin/cinemas">Close form</Link>
    </section>}
    {cinemas.length ? <DataTable title="Cinemas" columns={["Cinema", "Location", "Formats", "Auditoriums", "Actions"]}>
      {cinemas.map(cinema => <tr key={cinema.id}>
        <td data-label="Cinema"><strong>{cinema.name}</strong><small>{cinema.city}</small></td>
        <td data-label="Location">{cinema.location}<small>{cinema.address}</small></td>
        <td data-label="Formats">{cinema.supportedFormats.join(" / ")}</td>
        <td data-label="Auditoriums">{auditoriumMap.get(cinema.id)?.length ? auditoriumMap.get(cinema.id)?.map(hall => <small key={hall.id}>{hall.name} · {hall.rows.length * hall.seatsPerRow} seats</small>) : "No auditoriums"}</td>
        <td data-label="Actions"><div className="admin-actions"><Link className="admin-button" href={"/admin/cinemas?edit=" + cinema.id + "#cinema-form"}>Edit</Link>
          <DeleteRecord action={deleteCinemaAction} id={cinema.id} name={cinema.name} /></div></td>
      </tr>)}
    </DataTable> : <EmptyState>No cinemas have been added.</EmptyState>}
  </>;
}
