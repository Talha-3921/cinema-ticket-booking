import type { Movie } from "@/types";
export const featuredMovie = {
  id: "movie-spider-man-brand-new-day",
  title: "Spider-Man: Brand New Day",
} as const;
/** Display metadata intentionally follows the assignment's Figma, including years. */
export const homeMovies: Movie[] = [
  {
    id: "movie-dune",
    slug: "dune",
    title: "Dune",
    year: 2026,
    genre: "Thriller",
    durationMinutes: 114,
    ageRating: "14+",
    artwork: "/assets/movies/dune-landscape.webp",
    artworkAlt: "Dune desert landscape",
    poster: "/assets/movies/dune-portrait.webp",
  },
  {
    id: "movie-tron-ares",
    slug: "tron-ares",
    title: "Tron Ares",
    year: 2020,
    genre: "Thriller",
    durationMinutes: 114,
    ageRating: "14+",
    artwork: "/assets/movies/tron-ares-landscape.webp",
    artworkAlt: "Tron Ares rider and red light cycle",
  },
  {
    id: "movie-arcane",
    slug: "arcane",
    title: "Arcane",
    year: 2019,
    genre: "Thriller",
    durationMinutes: 114,
    ageRating: "14+",
    artwork: "/assets/movies/arcane-landscape.webp",
    artworkAlt: "Arcane character artwork",
    titleOffsetY: -4,
  },
];
