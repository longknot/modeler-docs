import assert from "node:assert/strict";
import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import { basePath } from "../lib/base-path.mjs";

async function pages(dir) {
  const files = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, e.name);
    if (e.isDirectory()) files.push(...(await pages(path)));
    else if (e.name.endsWith(".html")) files.push(path);
  }
  return files;
}
const root = resolve("out"),
  files = await pages(root);
assert.ok(
  files.length >= 11,
  "Expected home,404 and initial documentation pages.",
);
let links = 0;
for (const file of files) {
  const html = await readFile(file, "utf8");
  assert.match(html, /<title>[^<]+/);
  const route = `/${relative(root, file)
    .replace(/\\/g, "/")
    .replace(/index\.html$/, "")}`;
  for (const match of html.matchAll(
    /<(?:a|link|script|img)\b[^>]*?\b(?:href|src)=["']([^"']+)["']/g,
  )) {
    const href = match[1].replaceAll("&amp;", "&");
    if (!href || /^(?:data:|blob:|mailto:|https?:|tel:)/.test(href)) continue;
    const url = new URL(href, `http://local${basePath}${route}`);
    if (basePath)
      assert.ok(
        url.pathname === basePath || url.pathname.startsWith(`${basePath}/`),
        `Escaped base ${href} in ${file}`,
      );
    const pathname = url.pathname.slice(basePath.length);
    let target = resolve(root, `.${decodeURIComponent(pathname)}`);
    assert.ok(!relative(root, target).startsWith(".."));
    let info;
    try {
      info = await stat(target);
    } catch {
      throw Error(`Broken link ${href} in ${relative(root, file)}`);
    }
    if (info.isDirectory()) target = join(target, "index.html");
    await stat(target);
    links++;
  }
}
assert.ok(files.some((f) => f.endsWith("/docs/guides/fonts/index.html")));
const source = JSON.parse(await readFile("generated/sources.json", "utf8"));
const api = await readFile("out/docs/reference/api/index.html", "utf8");
assert.ok(
  api.includes(`Examples verified with modeler.js ${source.engineVersion}`),
  "[DOC-R004] API reference must display the tested version",
);
for (const entry of source.documents)
  assert.deepEqual(
    await readFile(`public${entry.url}`),
    await readFile(`out${entry.url}`),
  );
const search = await readFile("out/api/search");
assert.ok(search.length > 100, "Missing static search index");
assert.ok(
  !files.some((f) => f.endsWith("/api/search/index.html")),
  "Search must be static data, not a rendered API error.",
);
console.log(
  `PASS [DOC-R001] [DOC-R003] [DOC-R007] ${files.length} static HTML pages, ${links} local links/assets, ${source.documents.length} source snapshots, ${search.length} search bytes.`,
);
