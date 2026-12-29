import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { engineIdentity } from "../scripts/engine-identity.mjs";
import { renderRoot } from "../scripts/engines.mjs";

const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const chapters = JSON.parse(await readFile("lib/tutorials.json", "utf8"));
test("[DOC-R008] each chapter has source-derived complete code, download and expected image", async () => {
  assert.equal(chapters.length, 5);
  for (const chapter of chapters) {
    const mdx = await readFile(
      `content/docs/tutorials/${chapter.slug}.mdx`,
      "utf8",
    );
    assert.ok(mdx.includes(`<TutorialExample file="${chapter.file}"`));
    assert.match(mdx, /## /);
    const source = await readFile(`public/tutorials/${chapter.file}`, "utf8");
    assert.match(source, /startshape /);
    assert.ok(chapter.alt.length > 25);
  }
});
test("[DOC-R009] [DOC-R010] reference images match rendered source/font hashes and real PNG dimensions", async () => {
  const manifest = JSON.parse(
    await readFile("public/tutorials/renders.json", "utf8"),
  );
  assert.deepEqual(
    manifest.engine,
    await engineIdentity(await renderRoot(manifest.engine.version)),
  );
  assert.ok(manifest.browser);
  assert.ok(manifest.adapter);
  assert.equal(
    manifest.font.sha256,
    hash(await readFile("public/tutorials/modeler-tutorial.otf")),
  );
  assert.equal(manifest.renders.length, 5);
  for (const chapter of chapters) {
    const record = manifest.renders.find((r) => r.file === chapter.file);
    assert.ok(record);
    assert.equal(
      record.sourceSha256,
      hash(await readFile(`public/tutorials/${chapter.file}`)),
    );
    const png = await readFile(`public/tutorials/${chapter.image}`);
    assert.equal(record.imageSha256, hash(png));
    assert.equal(png.readUInt32BE(16), 768);
    assert.equal(png.readUInt32BE(20), 768);
    assert.equal(record.seed, 0);
    assert.equal(record.time, chapter.time);
    assert.equal(record.backend, chapter.backend);
  }
  assert.equal(manifest.renders.at(-1).samples, 256);
  assert.equal(manifest.renders.at(-1).backend, "path-traced");
});

test("[DOC-R009] [DOC-R015] walking leg pictures match the downloadable program at each quarter turn", async () => {
  const { leg } = JSON.parse(
    await readFile("public/tutorials/renders.json", "utf8"),
  );
  const source = await readFile("public/motion/walking-leg.mdg");
  assert.deepEqual(
    leg.map((r) => r.time),
    [0, 0.5, 1, 1.5],
  );
  for (const [index, frame] of leg.entries()) {
    assert.equal(frame.file, "walking-leg.mdg");
    assert.equal(frame.sourceSha256, hash(source));
    assert.equal(frame.backend, "webgl2");
    assert.equal(frame.image, `leg-${index}.png`);
    assert.equal(
      frame.imageSha256,
      hash(await readFile(`public/tutorials/${frame.image}`)),
    );
  }
});
