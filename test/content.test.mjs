import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { test } from "node:test";
import { sourceMetadata } from "../scripts/source-metadata.mjs";

const root = resolve(process.env.MODELER_ROOT ?? "../modeler-v2");
test("[DOC-R006] catalogue preserves canonical metadata and exact Markdown bytes", async () => {
  const { documents } = JSON.parse(
    await readFile("generated/sources.json", "utf8"),
  );
  assert.ok(documents.length > 40);
  for (const entry of documents) {
    const original = await readFile(resolve(root, entry.path));
    const snapshot = await readFile(`public${entry.url}`);
    assert.deepEqual(snapshot, original);
    assert.equal(
      createHash("sha256").update(original).digest("hex"),
      entry.sha256,
    );
    assert.ok(
      !entry.path.endsWith("_template.md") &&
        !entry.path.endsWith("TRACEABILITY.md"),
    );
  }
  assert.equal(documents.find((d) => d.id === "SPEC-0190")?.status, "Verified");
  assert.equal(documents.find((d) => d.id === "SPEC-0310")?.status, "Verified");
  assert.ok(documents.some((d) => d.kind === "adr" && d.status === "Accepted"));
  assert.ok(documents.some((d) => d.status === "Approved"));
});
test("[DOC-R004] guides cover actual engine/editor scopes and local fonts", async () => {
  const required = [
    "index.mdx",
    "quickstart.mdx",
    "guides/language.mdx",
    "guides/profiles.mdx",
    "guides/fonts.mdx",
    "guides/vscode.mdx",
    "guides/rendering.mdx",
    "reference/api.mdx",
    "reference/specifications.mdx",
  ];
  for (const path of required) {
    const text = await readFile(`content/docs/${path}`, "utf8");
    assert.match(text, /title:/);
    assert.match(text, /description:/);
    assert.ok(text.length > 600);
    assert.ok(!text.includes("Hello World"));
  }
  const fonts = await readFile("content/docs/guides/fonts.mdx", "utf8");
  assert.match(fonts, /GLYPHS/);
  assert.match(fonts, /local-font/);
  assert.match(fonts, /shaping/i);
  const editor = await readFile("content/docs/guides/vscode.mdx", "utf8");
  assert.match(editor, /ray tracing/i);
  assert.match(editor, /module/i);
  assert.match(editor, /not published/i);
  const render = await readFile("content/docs/guides/rendering.mdx", "utf8");
  assert.match(render, /photon/i);
  assert.match(render, /Verified/);
});

test("[DOC-R006] preserves proposal statuses and absent ADR dates without normalization", () => {
  for (const status of [
    "Draft",
    "In review",
    "Approved",
    "Implemented",
    "Verified",
  ])
    assert.equal(
      sourceMetadata(
        "spec",
        "example.md",
        `---\nid: SPEC-9999\ntitle: Example\nstatus: ${status}\n---\n`,
      ).status,
      status,
    );
  const adr = sourceMetadata(
    "adr",
    "0001-example.md",
    "# A decision\n\n- **Status:** Accepted\n",
  );
  assert.equal(adr.status, "Accepted");
  assert.equal(adr.date, null);
  assert.equal(adr.updated, null);
});
