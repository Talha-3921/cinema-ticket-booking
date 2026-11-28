import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { movies, homeMovies, featuredMovie } from "../data/movies";
import { cinemas } from "../data/cinemas";
import { showtimes } from "../data/showtimes";
import {
  getMovieById,
  getMovieBySlug,
  getRelatedMovies,
  getCinemaById,
  getCinemas,
  getCinemasForMovie,
  getShowtimes,
  getShowtimeById,
} from "../lib/catalog";
import { MovieCard } from "../components/movies/MovieCard";

async function checkCatalog() {
  assert.ok(movies.length >= 15);
  for (const records of [movies, cinemas, showtimes]) {
    assert.equal(
      new Set(records.map((record) => record.id)).size,
      records.length,
    );
  }
  assert.equal(new Set(movies.map((movie) => movie.slug)).size, movies.length);
  assert.equal(new Set(movies.map((movie) => movie.title)).size, movies.length);
  assert.ok(cinemas.length >= 3);
  const checkedAssets = new Set<string>();
  for (const movie of movies) {
    assert.ok(movie.synopsis && movie.tagline && movie.language);
    assert.ok(
      Number.isFinite(movie.audienceRating) &&
        movie.audienceRating >= 0 &&
        movie.audienceRating <= 10,
    );
    assert.ok(movie.durationMinutes > 0);
    for (const source of [movie.artwork, movie.poster, movie.backdrop]) {
      assert.ok(source.startsWith("/assets/"));
      const file = path.join(process.cwd(), "public", source);
      assert.ok(existsSync(file) && statSync(file).size > 0, source);
      if (!checkedAssets.has(file)) {
        const metadata = await sharp(file).metadata();
        assert.ok(metadata.width && metadata.height);
        if (file.endsWith(".svg")) {
          const svg = readFileSync(file, "utf8");
          assert.ok(
            !/https?:|<script|<image|@import/.test(
              svg.replace("http://www.w3.org/2000/svg", ""),
            ),
          );
          await sharp(file).resize({ width: 80 }).png().toBuffer();
        }
        checkedAssets.add(file);
      }
    }
    const scheduled = showtimes.filter(
      (showtime) => showtime.movieId === movie.id,
    );
    assert.deepEqual(
      movie.showtimeIds,
      scheduled.map((showtime) => showtime.id),
    );
    assert.equal(new Set(movie.showtimeIds).size, movie.showtimeIds.length);
    if (movie.status === "coming-soon") assert.equal(scheduled.length, 0);
    else assert.ok(scheduled.length >= 2);
    assert.equal(getMovieById(movie.id), movie);
    assert.equal(getMovieBySlug(movie.slug), movie);
  }
  for (const showtime of showtimes) {
    const movie = getMovieById(showtime.movieId);
    const cinema = getCinemaById(showtime.cinemaId);
    assert.ok(movie && cinema);
    assert.equal(movie.status, "now-showing");
    assert.ok(cinema.supportedFormats.includes(showtime.format));
    assert.match(showtime.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(showtime.time, /^([01]\d|2[0-3]):[0-5]\d$/);
    assert.equal(
      showtime.startsAt,
      `${showtime.date}T${showtime.time}:00+05:00`,
    );
    assert.ok(Number.isFinite(Date.parse(showtime.startsAt)));
    assert.equal(showtime.timeZone, "Asia/Karachi");
    assert.ok(Number.isInteger(showtime.pricePkr) && showtime.pricePkr > 0);
    assert.ok(showtime.auditorium);
    assert.equal(getShowtimeById(showtime.id), showtime);
    for (const other of showtimes) {
      if (
        other.id === showtime.id ||
        other.cinemaId !== showtime.cinemaId ||
        other.auditorium !== showtime.auditorium
      )
        continue;
      const start = Date.parse(showtime.startsAt);
      const otherStart = Date.parse(other.startsAt);
      if (otherStart >= start)
        assert.ok(
          otherStart >= start + (movie.durationMinutes + 20) * 60000,
          "No auditorium overlap, including 20-minute turnaround",
        );
    }
  }
  const sample = showtimes[0];
  assert.deepEqual(
    getShowtimes({
      movieId: sample.movieId,
      date: sample.date,
      cinemaId: sample.cinemaId,
    }),
    [sample],
  );
  assert.deepEqual(getShowtimes({ movieId: "missing" }), []);
  assert.deepEqual(getShowtimes({ date: "not-a-date" }), []);
  assert.equal(getMovieById("missing"), undefined);
  assert.equal(getCinemaById("missing"), undefined);
  assert.equal(getShowtimeById("missing"), undefined);
  assert.deepEqual(getRelatedMovies("missing"), []);
  assert.deepEqual(getRelatedMovies(sample.movieId, -1), []);
  assert.deepEqual(getRelatedMovies(sample.movieId, Number.NaN), []);
  assert.ok(
    getRelatedMovies(sample.movieId).every(
      (movie) => movie.id !== sample.movieId,
    ),
  );
  assert.equal(getRelatedMovies(sample.movieId, 100).length, movies.length - 1);
  assert.equal(getCinemas().length, 3);
  assert.equal(getCinemas("Islamabad").length, 1);
  assert.deepEqual(getCinemasForMovie("movie-winter-atlas"), []);
  assert.equal(getCinemasForMovie(sample.movieId).length, 3);
  assert.deepEqual(
    homeMovies.map((movie) => movie.id),
    ["movie-dune", "movie-tron-ares", "movie-arcane"],
  );
  for (const movie of homeMovies) {
    assert.equal(movie.genre, "Thriller");
    assert.equal(movie.durationMinutes, 114);
    assert.equal(movie.ageRating, "14+");
    const markup = renderToStaticMarkup(
      <MovieCard movie={movie} href={`/movies/${movie.id}`} />,
    );
    assert.ok(markup.includes(`/movies/${movie.id}`));
    assert.ok(markup.includes(movie.title));
  }
  assert.deepEqual(
    homeMovies.map((movie) => movie.year),
    [2026, 2020, 2019],
  );
  assert.equal(featuredMovie.id, "movie-spider-man-brand-new-day");
  console.log(
    `PASS: ${movies.length} movies, ${cinemas.length} cinemas, ${showtimes.length} showtimes, ${checkedAssets.size} valid local artwork assets; associations, scheduling, formats, helpers and Home cards verified.`,
  );
}

checkCatalog().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
