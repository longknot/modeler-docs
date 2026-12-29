import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { exampleRoot } from "../scripts/engines.mjs";

const read = (file) => readFile(file, "utf8");

test("[DOC-R017] Moonhop lessons take the reader from play to performance", async () => {
  const root = "content/docs";
  assert.ok(
    JSON.parse(await read(`${root}/meta.json`)).pages.includes("games"),
  );
  assert.match(await read(`${root}/index.mdx`), /\]\(\/docs\/games\)/);
  const lessons = {
    index: ["Moonhop", "const level", "Restart"],
    world: ['PAD["pad"]', "getAnchors", "position"],
    simulation: ["hop(", "collected", "target"],
    rendering: ["setLiveParams(", "seek(", "batch(", "Lift"],
    controls: ["unprojectToPlane", "touch", "WASD"],
    testing: ["Restart", "requestAnimationFrame", "Performance"],
  };
  const nav = JSON.parse(await read(`${root}/games/meta.json`));
  const game = (await read("examples/moonhop.html")).replace(/\s+/g, " ");
  assert.equal(nav.title, "Game development");
  assert.deepEqual(nav.pages, Object.keys(lessons));
  for (const [i, name] of nav.pages.entries()) {
    const page = await read(`${root}/games/${name}.mdx`);
    for (const term of lessons[name])
      assert.ok(page.includes(term), `${name} needs ${term}`);
    for (const [, snippet] of page.matchAll(/```js\n([\s\S]*?)```/g))
      assert.ok(
        game.includes(snippet.trim().replace(/\s+/g, " ")),
        `${name} excerpt differs from the game`,
      );
    const next = nav.pages[i + 1];
    if (next) assert.ok(page.includes(`](/docs/games/${next})`));
  }
});

test("[DOC-R018] play and download share a self-contained, editable Moonhop", async () => {
  const guide = await read("content/docs/games/index.mdx");
  const links = guide.match(
    /<DocumentLink\b[^>]*href="\/games\/moonhop.html"[^>]*>/g,
  );
  assert.equal(links?.length, 2);
  assert.equal(links.filter((link) => link.includes("download")).length, 1);
  const html = await read("public/games/moonhop.html");
  const [engine] = (await read(join(exampleRoot, "dist/modeler.js"))).split(
    "//# sourceMappingURL=",
  );
  assert.ok(html.includes(engine));
  assert.ok(!html.includes("//# sourceMappingURL="));
  assert.doesNotMatch(html, /<script\b[^>]*\bsrc=/i);
  assert.ok(
    html.indexOf("const level") > 0 &&
      html.indexOf("const level") < html.indexOf(engine),
  );
  assert.match(html, /PAD\["pad"\]/);
});
