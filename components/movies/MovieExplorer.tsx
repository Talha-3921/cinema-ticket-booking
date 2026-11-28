"use client";
import { useState } from "react";
import type { Movie } from "@/types";
import { SearchBar } from "@/components/ui/SearchBar";
import { FilterDropdown } from "@/components/ui/FilterDropdown";
import { FilterTabs, type ShowingFilter } from "@/components/ui/FilterTabs";
import { Button } from "@/components/ui/Button";
import { MovieGrid } from "./MovieGrid";
export interface MovieExplorerProps {
  movies: readonly Movie[];
}
export function MovieExplorer({ movies }: MovieExplorerProps) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ShowingFilter>("all");
  const [genre, setGenre] = useState("");
  const [language, setLanguage] = useState("");
  const genres = [...new Set(movies.map((movie) => movie.genre))].sort();
  const languages = [...new Set(movies.map((movie) => movie.language))].sort();
  const search = query.trim().toLocaleLowerCase("en");
  const matches = movies.filter(
    (movie) =>
      (movie.title.toLocaleLowerCase("en").includes(search) ||
        movie.genre.toLocaleLowerCase("en").includes(search)) &&
      (status === "all" || movie.status === status) &&
      (genre === "" || movie.genre === genre) &&
      (language === "" || movie.language === language),
  );
  function clearFilters() {
    setQuery("");
    setStatus("all");
    setGenre("");
    setLanguage("");
  }
  return (
    <div className="movie-explorer">
      <div className="explore-search-area">
        <SearchBar value={query} onChange={setQuery} />
        <div className="explore-filters">
          <FilterTabs value={status} onChange={setStatus} />
          <FilterDropdown
            label="Genre"
            value={genre}
            options={genres}
            onChange={setGenre}
          />
          <FilterDropdown
            label="Language"
            value={language}
            options={languages}
            onChange={setLanguage}
          />
        </div>
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {matches.length} {matches.length === 1 ? "movie" : "movies"} found.
      </p>
      {matches.length ? (
        <MovieGrid movies={matches} />
      ) : (
        <div className="explore-empty cinema-panel">
          <h2 className="font-display text-[36px] leading-tight">
            NO MATCHING MOVIES
          </h2>
          <p className="my-5 font-sans text-sm leading-7 text-white/80">
            Try another title or genre, or clear your filters to see all films.
          </p>
          <Button onClick={clearFilters}>Clear Filters</Button>
        </div>
      )}
    </div>
  );
}
