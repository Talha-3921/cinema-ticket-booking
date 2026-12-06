import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/layout/Container";
import { PageBackground } from "@/components/layout/PageBackground";
import { MovieCarousel } from "@/components/movies/MovieCarousel";
import { homeMovies } from "@/lib/db/movies";
import { MovieLoadingState } from "@/components/movies/MovieLoadingState";

export const metadata: Metadata = {
  title: "Home | Newxlist",
  description:
    "Discover the films everyone is talking about on Newxlist, featuring Spider-Man: Brand New Day and our spotlight movie selection.",
};
export default function Home() {
  return <Suspense fallback={<MovieLoadingState />}><HomeContent /></Suspense>;
}

async function HomeContent() {
  await connection();
  const { featured: featuredMovie, spotlight } = await homeMovies();
  return (
    <PageBackground
      src={!featuredMovie || featuredMovie.id === "movie-spider-man-brand-new-day" ? "/assets/backgrounds/spider-man.webp" : featuredMovie.backdrop}
      preload
      className="home-page"
      position="center top"
    >
      <main>
        <Container className="home-container">
          {featuredMovie ? <section
            className="home-feature"
            aria-labelledby="featured-movie-title"
          >
            <h1 id="featured-movie-title" className="home-title">
              {featuredMovie.id === "movie-spider-man-brand-new-day" ? <Image
                src="/assets/branding/spider-man-title.png"
                alt={featuredMovie.title}
                width={823}
                height={564}
                sizes="(max-width: 767px) 94vw, (max-width: 1439px) 60vw, 823px"
                preload
                className="h-auto w-full"
              /> : <span className="font-display text-6xl font-bold">{featuredMovie.title}</span>}
            </h1>
            <Button
              href={`/movies/${featuredMovie.id}`}
              className="home-book-button"
            >
              Book Tickets
            </Button>
          </section> : <section className="py-32"><h1 className="font-display text-5xl">Discover Newxlist</h1><Button href="/movies">Explore Movies</Button></section>}
          <MovieCarousel
            movies={spotlight}
            title="IN THE SPOTLIGHT"
            subtitle="The Films Everyone is Talking About"
            movieHrefBase="/movies"
            className="home-spotlight"
          />
        </Container>
      </main>
    </PageBackground>
  );
}
