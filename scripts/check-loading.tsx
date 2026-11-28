import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import Loading from "../app/loading";
import MoviesLoading from "../app/movies/loading";

for (const [name, Component, label] of [
  ["root", Loading, "Loading page…"],
  ["movies", MoviesLoading, "Loading movies…"],
] as const) {
  const markup = renderToStaticMarkup(<Component />);
  assert.ok(markup.includes('role="status"'));
  assert.ok(markup.includes('aria-busy="true"'));
  assert.ok(markup.includes(label));
  assert.equal((markup.match(/class="movie-card-skeleton /g) ?? []).length, 3);
  assert.ok(markup.includes("motion-reduce:animate-none"));
  assert.ok(markup.includes("rounded-card"));
  console.log(
    `PASS ${name}: server-rendered loading status, three skeleton cards, existing radii, reduced-motion support`,
  );
}
