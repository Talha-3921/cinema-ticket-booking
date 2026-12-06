import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBackground } from "@/components/layout/PageBackground";
import { MovieExplorer } from "@/components/movies/MovieExplorer";
import { listMovies, movieLanguages } from "@/lib/db/movies";
import { listGenres } from "@/lib/db/genres";
import { movieQuery } from "@/lib/db/contracts";
import { MovieLoadingState } from "@/components/movies/MovieLoadingState";
export const metadata: Metadata = {
  title: "Explore Movies",
  description:
    "Find your next obsession. Search Newxlist movies by title or genre and filter by showing status, genre and language.",
};
export default function MoviesPage({ searchParams }: PageProps<"/movies">) {
  return (
    <PageBackground
      src="/assets/backgrounds/spider-man.webp"
      preload
      lockOnScroll
      className="explore-page"
      position="left top"
    >
      <main>
        <h1 className="explore-heading">
          FIND YOUR NEXT
          <br />
          <span> OBSESSION</span>
        </h1>
        <Suspense fallback={<MovieLoadingState />}><ExploreResults searchParams={searchParams} /></Suspense>
      </main>
    </PageBackground>
  );
}

async function ExploreResults({ searchParams }: Pick<PageProps<"/movies">, "searchParams">) {
  const query = movieQuery.safeParse(await searchParams);
  const filters = query.success ? query.data : movieQuery.parse({});
  const [results, genres, languages] = await Promise.all([listMovies(filters), listGenres(), movieLanguages()]);
  return <MovieExplorer movies={results.data} pagination={results.pagination} filters={filters} genres={genres.map(g => g.name)} languages={languages} />;
}
