"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { MovieQuery } from "@/lib/db/contracts";
import type { Movie } from "@/types";
import { SearchBar } from "@/components/ui/SearchBar";
import { FilterDropdown } from "@/components/ui/FilterDropdown";
import { FilterTabs, type ShowingFilter } from "@/components/ui/FilterTabs";
import { Button } from "@/components/ui/Button";
import { MovieGrid } from "./MovieGrid";
export interface MovieExplorerProps {
  movies: readonly Movie[];
  filters: MovieQuery;
  genres: string[];
  languages: string[];
  pagination: { page: number; pages: number; total: number };
}
export function MovieExplorer({ movies: matches, filters, genres, languages, pagination }: MovieExplorerProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState(filters.q ?? "");
  const draft = useRef(filters);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  useEffect(() => {
    function restoreSearch() {
      const url = new URL(window.location.href);
      const status = url.searchParams.get("status");
      if (timer.current) clearTimeout(timer.current);
      draft.current = { ...draft.current, q: url.searchParams.get("q") ?? undefined, genre: url.searchParams.get("genre") ?? undefined,
        language: url.searchParams.get("language") ?? undefined, status: status === "now-showing" || status === "coming-soon" ? status : undefined };
      setQuery(draft.current.q ?? "");
    }
    window.addEventListener("popstate", restoreSearch);
    return () => window.removeEventListener("popstate", restoreSearch);
  }, []);
  function update(patch: Partial<MovieQuery>, delay = 0) {
    if (timer.current) clearTimeout(timer.current);
    draft.current = { ...draft.current, page: 1, ...patch };
    const submit = () => {
      const next = new URLSearchParams();
      for (const [key, value] of Object.entries(draft.current)) {
        if (value && key !== "limit" && !(key === "page" && value === 1)) next.set(key, String(value));
      }
      startTransition(() => router.replace(next.size ? "/movies?" + next : "/movies", { scroll: false }));
    };
    if (delay) timer.current = setTimeout(submit, delay);
    else submit();
  }
  function clearFilters() {
    setQuery("");
    update({ q: undefined, status: undefined, genre: undefined, language: undefined });
  }
  return (
    <div className="movie-explorer">
      <div className="explore-search-area">
        <SearchBar value={query} onChange={value => { setQuery(value.slice(0, 120)); update({ q: value.slice(0, 120) }, 300); }} />
        <div className="explore-filters">
          <FilterTabs value={filters.status ?? "all"} onChange={(status: ShowingFilter) => update({ status: status === "all" ? undefined : status })} />
          <FilterDropdown
            label="Genre"
            value={filters.genre ?? ""}
            options={genres}
            onChange={genre => update({ genre: genre || undefined })}
          />
          <FilterDropdown
            label="Language"
            value={filters.language ?? ""}
            options={languages}
            onChange={language => update({ language: language || undefined })}
          />
        </div>
      </div>
      <p role="status" aria-live="polite" className="sr-only">
        {pending ? "Updating movie results…" : pagination.total + " movies found."}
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
      {(pagination.page > 1 || pagination.pages > 1) && <nav aria-label="Movie results pages" className="catalog-pages">
        <Button disabled={pending || pagination.page <= 1} variant="secondary" onClick={() => update({ page: pagination.page - 1 })}>Previous</Button>
        <span>Page {pagination.page} of {Math.max(1, pagination.pages)}</span>
        <Button disabled={pending || pagination.page >= pagination.pages} variant="secondary" onClick={() => update({ page: pagination.page + 1 })}>Next</Button>
      </nav>}
    </div>
  );
}
