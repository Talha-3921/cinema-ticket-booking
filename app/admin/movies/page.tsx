import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth-user";
import { listMovies } from "@/lib/db/movies";
import { movieQuery } from "@/lib/db/contracts";
import { deleteMovieAction } from "../actions";
import { AdminHeader, DataTable, EmptyState, Notice, Pages, StatusBadge } from "@/components/admin/AdminUI";
import { DeleteRecord } from "@/components/admin/MutationForm";

export const metadata = { title: "Manage Movies" };
export default function Movies(props: PageProps<"/admin/movies">) {
  return <Suspense fallback={<p role="status">Loading movies…</p>}><MoviesContent {...props} /></Suspense>;
}

async function MoviesContent({ searchParams }: PageProps<"/admin/movies">) {
  await requireAdmin("/admin/movies");
  const raw = await searchParams;
  const parsed = movieQuery.safeParse({ q: raw.q, status: raw.status || undefined, page: raw.page, limit: 12 });
  const filters = parsed.success ? parsed.data : movieQuery.parse({ limit: 12 });
  const { data, pagination } = await listMovies(filters);
  return <><AdminHeader title="MOVIES." description="Manage the films, releases and artwork shown across Newxlist.">
    <Link href="/admin/movies/new" className="admin-button admin-primary">Add movie</Link>
  </AdminHeader>
    <Notice value={raw.notice} />
    <form action="/admin/movies" className="admin-toolbar"><label>Search movies<input name="q" type="search" defaultValue={filters.q} placeholder="Title or genre" maxLength={120} /></label>
      <label>Release status<select name="status" defaultValue={filters.status ?? ""}><option value="">All films</option><option value="now-showing">Now Showing</option><option value="coming-soon">Coming Soon</option></select></label>
      <button className="admin-button" type="submit">Apply filters</button>
    </form>
    <p className="admin-result-count">{pagination.total} films</p>
    {data.length ? <DataTable title="Movies" columns={["Film", "Genre", "Language", "Duration", "Release", "Featured", "Actions"]}>
      {data.map(movie => <tr key={movie.id}>
        <td data-label="Film"><div className="admin-film"><Image src={movie.poster} alt="" width={44} height={58} /><div><strong>{movie.title}</strong><small>{movie.year}</small></div></div></td>
        <td data-label="Genre">{movie.genre}</td><td data-label="Language">{movie.language}</td><td data-label="Duration">{movie.durationMinutes} min</td>
        <td data-label="Release"><StatusBadge value={movie.status} /></td><td data-label="Featured">{movie.featured ? "Featured" : "—"}</td>
        <td data-label="Actions"><div className="admin-actions"><Link className="admin-button" href={"/movies/" + movie.id}>View</Link>
          <Link className="admin-button" href={"/admin/movies/" + movie.id + "/edit"}>Edit</Link><DeleteRecord action={deleteMovieAction} id={movie.id} name={movie.title} /></div></td>
      </tr>)}
    </DataTable> : <EmptyState>No movies match these filters.</EmptyState>}
    <Pages path="/admin/movies" page={pagination.page} pages={pagination.pages} filters={{ q: filters.q ?? "", status: filters.status ?? "" }} />
  </>;
}
