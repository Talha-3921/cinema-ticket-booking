import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-user";
import { findMovie } from "@/lib/db/movies";
import { AdminHeader } from "@/components/admin/AdminUI";
import { MovieForm } from "@/components/admin/MovieForm";
export const metadata = { title: "Edit Movie" };
export default function EditMovie(props: PageProps<"/admin/movies/[id]/edit">) {
  return <Suspense fallback={<p role="status">Loading the movie form…</p>}><EditMovieContent {...props} /></Suspense>;
}

async function EditMovieContent({ params }: PageProps<"/admin/movies/[id]/edit">) {
  const { id } = await params;
  await requireAdmin("/admin/movies/" + encodeURIComponent(id) + "/edit");
  const movie = await findMovie(id);
  if (!movie) notFound();
  return <><AdminHeader title="EDIT MOVIE." description={movie.title}><Link href="/admin/movies" className="admin-button">Back to movies</Link></AdminHeader><MovieForm movie={movie} /></>;
}
