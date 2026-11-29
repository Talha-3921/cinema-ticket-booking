import assert from "node:assert/strict";
import {
  readdirSync,
  readFileSync,
  existsSync,
  statSync,
  writeFileSync,
  mkdirSync,
} from "node:fs";
import path from "node:path";
import ts from "typescript";
import { movies } from "../data/movies";

const root = process.cwd();
const routes = [
  "app/page.tsx",
  "app/movies/page.tsx",
  "app/movies/[id]/page.tsx",
  "app/booking/[id]/page.tsx",
  "app/checkout/page.tsx",
  "app/confirmation/page.tsx",
  "app/tickets/page.tsx",
  "app/about/page.tsx",
];
const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? walk(path.join(dir, entry.name))
      : [path.join(dir, entry.name)],
  );
const files = ["app", "components", "lib", "context", "data", "types"]
  .flatMap((dir) => walk(dir))
  .filter((file) => /\.tsx?$/.test(file));
const propsInterfaces: { file: string; name: string }[] = [];
const statefulClients: string[] = [];
const imageFiles: string[] = [];
const mapKeys: { file: string; key: string }[] = [];
const dependencies = new Map<string, string[]>();
const sourceByFile = new Map(
  files.map((file) => [path.resolve(file), readFileSync(file, "utf8")]),
);
let rawImages = 0;
for (const file of files) {
  const source = readFileSync(file, "utf8");
  const tree = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const imports: string[] = [];
  function visit(node: ts.Node) {
    if (ts.isInterfaceDeclaration(node) && /Props$/.test(node.name.text))
      propsInterfaces.push({ file, name: node.name.text });
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      const spec = node.moduleSpecifier.text;
      if (spec === "next/image") imageFiles.push(file);
      if (spec.startsWith("@/") || spec.startsWith(".")) {
        const base = spec.startsWith("@/")
          ? path.join(root, spec.slice(2))
          : path.resolve(path.dirname(file), spec);
        const target = [
          base,
          base + ".ts",
          base + ".tsx",
          path.join(base, "index.ts"),
          path.join(base, "index.tsx"),
        ].find(
          (candidate) => existsSync(candidate) && statSync(candidate).isFile(),
        );
        if (target) imports.push(path.resolve(target));
      }
    }
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      if (node.tagName.getText(tree) === "img") rawImages++;
      const key = node.attributes.properties.find(
        (item) => ts.isJsxAttribute(item) && item.name.getText(tree) === "key",
      );
      if (key) {
        const text = key.getText(tree);
        assert.ok(
          !/key=\{(?:index|i)\}/.test(text),
          file + " uses an unstable entity index key",
        );
        mapKeys.push({ file, key: text });
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(tree);
  dependencies.set(path.resolve(file), imports);
  if (
    /^['"]use client['"]/m.test(source) &&
    /useState\(/.test(source) &&
    /on(?:Click|Change|Submit)=/.test(source)
  )
    statefulClients.push(file);
  for (const match of source.matchAll(/["'](\/assets\/[^"'`]+)["']/g)) {
    assert.ok(
      existsSync(path.join(root, "public", match[1])),
      file + " missing " + match[1],
    );
  }
}
for (const file of routes) {
  const source = readFileSync(file, "utf8");
  assert.ok(
    !/^['"]use client['"]/m.test(source),
    file + " must remain a Server Component",
  );
  assert.ok(
    /export const metadata|export async function generateMetadata/.test(source),
    file + " metadata missing",
  );
  assert.ok(/description:/.test(source), file + " description missing");
}
for (const file of ["app/movies/[id]/page.tsx", "app/booking/[id]/page.tsx"]) {
  const source = readFileSync(file, "utf8");
  assert.match(source, /await params/);
  assert.match(source, /notFound\(\)/);
  assert.match(source, /Promise<\{ id: string \}>/);
}
for (const file of [
  "app/layout.tsx",
  "app/not-found.tsx",
  "app/loading.tsx",
  "app/movies/loading.tsx",
])
  assert.ok(existsSync(file));
assert.ok(!/^['"]use client['"]/m.test(readFileSync("app/layout.tsx", "utf8")));
assert.ok(movies.length >= 15);
assert.equal(new Set(movies.map((movie) => movie.id)).size, movies.length);
assert.ok(
  propsInterfaces.filter((item) => item.file.startsWith("components")).length >=
    8,
);
assert.ok(statefulClients.length >= 2);
assert.equal(rawImages, 0);
const reached = new Set<string>();
function reach(file: string) {
  if (reached.has(file)) return;
  reached.add(file);
  for (const child of dependencies.get(file) ?? []) reach(child);
}
for (const file of files.filter((file) => file.startsWith("app")))
  reach(path.resolve(file));
const unusedSource = files.filter(
  (file) => !file.startsWith("types") && !reached.has(path.resolve(file)),
);
const body = Array.from(sourceByFile.values()).join("\n");
const unusedIcons = walk("public/assets/icons").filter(
  (file) =>
    !body.includes("/" + file.replaceAll("\\", "/").replace(/^public\//, "")) &&
    !/ticket-|checkout-/.test(file),
);
const duplicates = new Map<string, string[]>();
for (const file of files.filter((file) => file.startsWith("components"))) {
  const normalized = readFileSync(file, "utf8").replace(/\s/g, "");
  duplicates.set(normalized, [...(duplicates.get(normalized) ?? []), file]);
}
assert.ok(
  Array.from(duplicates.values()).every((group) => group.length === 1),
  "Exact duplicated component source",
);
const result = {
  routes,
  uniqueMovies: movies.length,
  typedPropsInterfaces: propsInterfaces.length,
  propsInterfaces,
  statefulClients,
  nextImageFiles: [...new Set(imageFiles)],
  rawImages,
  mapKeys,
  unusedSource,
  retainedLegacyIconExports: unusedIcons,
};
mkdirSync("artifacts/phase-3.6", { recursive: true });
writeFileSync(
  "artifacts/phase-3.6/source-audit.json",
  JSON.stringify(result, null, 2),
);
console.log(
  `PASS source compliance: ${routes.length} Server routes with metadata, ${movies.length} unique typed movies, ${propsInterfaces.length} typed props interfaces, ${statefulClients.length} stateful event-driven clients, ${new Set(imageFiles).size} next/image modules and ${mapKeys.length} explicit stable keys`,
);
console.log("Source reachability review:", JSON.stringify(unusedSource));
console.log("Retained original/legacy icon exports:", unusedIcons.length);
