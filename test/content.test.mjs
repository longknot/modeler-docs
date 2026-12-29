import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { test } from "node:test";
import { exampleRoot, sourceRoot as root } from "../scripts/engines.mjs";
import { sourceMetadata } from "../scripts/source-metadata.mjs";

test("[DOC-R020] comparison connects six workflows to the quickstart and export guides", async () => {
  const { pages } = JSON.parse(
    await readFile("content/docs/meta.json", "utf8"),
  );
  assert.deepEqual(pages.slice(0, 3), ["index", "comparison", "quickstart"]);
  const text = await readFile("content/docs/comparison.mdx", "utf8");
  for (const term of [
    "modeler.js",
    "Three.js",
    "Babylon.js",
    "Spline",
    "OpenSCAD",
    "Context Free",
    "AI",
    "GLB",
    "compileGeometry",
    "getGeometry",
    "/docs/quickstart",
    "/docs/guides/glb",
  ])
    assert.ok(text.includes(term), term);
});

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
test("[DOC-R004] [DOC-R015] [DOC-R016] guides connect the playground, motion and package workflows", async () => {
  const page = (name) => readFile(`content/docs/${name}.mdx`, "utf8");
  const quick = await page("quickstart");
  assert.match(quick, /https:\/\/playground\.modelerjs\.org\//);
  assert.ok(quick.includes("cd ../modeler-playground"));
  const api = await page("reference/api");
  const pkg = JSON.parse(
    await readFile(resolve(exampleRoot, "package.json"), "utf8"),
  );
  for (const key of Object.keys(pkg.exports)) {
    const path = pkg.name + key.slice(1);
    assert.ok(api.includes(`\`${path}\``), path);
  }
  assert.ok(api.includes(`npm install ${pkg.name}\n`));
  assert.ok(
    api.includes(
      "https://cdn.jsdelivr.net/npm/@longknot/modeler@latest/dist/modeler.js",
    ),
  );
  assert.ok(api.includes("<VerifiedVersion"));
  const { engineVersion } = JSON.parse(
    await readFile("generated/sources.json", "utf8"),
  );
  assert.equal(engineVersion, pkg.version);
  const motion = await page("motion/tracks");
  for (const term of [
    "spline",
    "FRAME(0)",
    "index",
    "~TURN",
    "rotation(",
    "position(",
    "color(",
    "weight(",
    "scale(",
  ])
    assert.ok(motion.includes(term), term);
  const links = await page("motion/connections");
  assert.match(links, /connect\(GUIDE\)/);
  assert.match(links, /connect\(GUIDE, /);
  const leg = await page("motion/walking-leg");
  assert.ok(
    leg.includes(
      "https://playground.modelerjs.org/?sample=mechanical/kustvind.mdg",
    ),
  );
  const tide = await page("guides/tide-pool");
  assert.ok(
    tide.includes(
      "https://playground.modelerjs.org/?sample=nature/hidden-tide-pool.mdg",
    ),
  );
  for (const rule of ["SWELL", "SCUTTLE", "STEP"])
    assert.ok(tide.includes(rule));
  const performance = await page("motion/performance");
  for (const term of ["rigid", "dynamic", "ANIM-E005", "ANIM-E006"])
    assert.ok(performance.includes(term));
  const chat = await page("guides/chatgpt");
  for (const term of [
    "ChatGPT",
    "https://chatgpt.com/plugins/plugins_6b1c3555571c819181c94e088d4f732c",
    "Install plugin",
    "mechanical clock",
    "https://playground.modelerjs.org/",
    "parameter",
    ".mdg",
  ])
    assert.ok(chat.includes(term));
  const glb = await page("guides/glb");
  for (const call of ["compileGeometry(", "getGeometry()", "exportGLB("])
    assert.ok(glb.includes(call));
});
