import type { Metadata } from "next";
import { PageBackground } from "@/components/layout/PageBackground";
import { MovieExplorer } from "@/components/movies/MovieExplorer";
import { movies } from "@/data/movies";
export const metadata: Metadata = {
  title: "Explore Movies",
  description:
    "Find your next obsession. Search the Newxlist mock movie catalog by title or genre and filter by showing status, genre and language.",
};
export default function MoviesPage() {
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
        <MovieExplorer movies={movies} />
      </main>
    </PageBackground>
  );
}
