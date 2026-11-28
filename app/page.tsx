import type { Metadata } from "next";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/layout/Container";
import { PageBackground } from "@/components/layout/PageBackground";
import { MovieCarousel } from "@/components/movies/MovieCarousel";
import { featuredMovie, homeMovies } from "@/data/movies";

export const metadata: Metadata = {
  title: "Home | Newxlist",
  description:
    "Discover the films everyone is talking about on Newxlist, featuring Spider-Man: Brand New Day and our spotlight movie selection.",
};
export default function Home() {
  return (
    <PageBackground
      src="/assets/backgrounds/spider-man.webp"
      preload
      className="home-page"
      position="center top"
    >
      <main>
        <Container className="home-container">
          <section
            className="home-feature"
            aria-labelledby="featured-movie-title"
          >
            <h1 id="featured-movie-title" className="home-title">
              <Image
                src="/assets/branding/spider-man-title.png"
                alt={featuredMovie.title}
                width={823}
                height={564}
                sizes="(max-width: 767px) 94vw, (max-width: 1439px) 60vw, 823px"
                preload
                className="h-auto w-full"
              />
            </h1>
            <Button
              href={`/movies/${featuredMovie.id}`}
              className="home-book-button"
            >
              Book Tickets
            </Button>
          </section>
          <MovieCarousel
            movies={homeMovies}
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
