import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth-user";
import { AdminHeader } from "@/components/admin/AdminUI";
import { MovieForm } from "@/components/admin/MovieForm";
export const metadata = { title: "Add Movie" };
export default function NewMovie() {
  return <Suspense fallback={<p role="status">Loading the movie form…</p>}><NewMovieContent /></Suspense>;
}

async function NewMovieContent() {
  await requireAdmin("/admin/movies/new");
  return <><AdminHeader title="ADD A MOVIE." description="Publish a new film in the Newxlist catalog."><Link href="/admin/movies" className="admin-button">Back to movies</Link></AdminHeader><MovieForm /></>;
}
