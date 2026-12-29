import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";

import { exampleRoot as root, sourceRoot } from "../scripts/engines.mjs";

test("[DOC-R021] comparison places twelve beads with the stated radius and spacing", async () => {
  const text = await readFile("content/docs/comparison.mdx", "utf8");
  const { compileGeometry } = await import(
    pathToFileURL(resolve(root, "dist/modeler.es.js")).href
  );
  const model = compileGeometry(text.match(/```mdg[^\n]*\n([\s\S]*?)```/)[1]);
  assert.ok(model.ok, JSON.stringify(model.diagnostics));
  const { positions } = model.geometry;
  const sectors = new Set();
  const step = Math.PI / 6;
  // The ring has disjoint beads. Assign each vertex to its nearest angular sector.
  for (let i = 0; i < positions.length; i += 4) {
    const [x, y, z] = positions.subarray(i, i + 3);
    const sector = (Math.round(Math.atan2(y, x) / step) + 12) % 12;
    sectors.add(sector);
    const angle = sector * step;
    const radius = Math.hypot(
      x - 1.4 * Math.cos(angle),
      y - 1.4 * Math.sin(angle),
      z,
    );
    assert.ok(Math.abs(radius - 0.18) < 1e-5);
  }
  assert.equal(sectors.size, 12);
  const modules = [...text.matchAll(/```js[^\n]*\n([\s\S]*?)```/g)];
  assert.equal(modules.length, 2);
  for (const [, input] of modules)
    execFileSync(process.execPath, ["--input-type=module", "--check"], {
      input,
    });
});

async function pages(dir) {
  let result = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const path = `${dir}/${e.name}`;
    if (e.isDirectory()) result = result.concat(await pages(path));
    else if (e.name.endsWith(".mdx"))
      result.push({ path, text: await readFile(path, "utf8") });
  }
  return result;
}
test("[DOC-R005] every mdg fence compiles deterministically with the actual engine", async () => {
  const { createModeler, VERSION } = await import(
    pathToFileURL(resolve(root, "dist/modeler.es.js")).href
  );
  const { engineVersion } = JSON.parse(
    await readFile("generated/sources.json", "utf8"),
  );
  assert.equal(VERSION, engineVersion, "Example runtime and API label differ");
  const { loadFont } = await import(
    pathToFileURL(resolve(root, "dist/fonts.js")).href
  );
  const font = loadFont(
    Uint8Array.from(
      await readFile(resolve(sourceRoot, "test/fixtures/fonts/profile.otf")),
    ).buffer,
  );
  assert.ok(font.ok);
  let count = 0;
  for (const { path, text } of await pages("content/docs"))
    for (const match of text.matchAll(/```mdg[^\n]*\n([\s\S]*?)```/g)) {
      const backend = {
        resize() {},
        upload() {},
        uploadParts() {},
        render() {},
        isAvailable: () => false,
        capturePixels: async () => new Uint8Array(),
        dispose() {},
      };
      const model = createModeler({
        backend,
        fonts: { "local-font": font.font },
      });
      try {
        const a = model.compile(match[1]);
        assert.ok(a.ok, `${path}: ${JSON.stringify(a.diagnostics)}`);
        const bytes = model.exportSTL();
        assert.ok(bytes.length > 84, `${path}: empty example`);
        assert.ok(model.compile(match[1]).ok);
        assert.deepEqual(
          model.exportSTL(),
          bytes,
          `${path}: not deterministic`,
        );
        count++;
      } finally {
        model.dispose();
      }
    }
  assert.ok(count >= 6, `Expected at least6complete examples, got${count}`);
});
test("[DOC-R005] [DOC-R016] TypeScript and standalone API examples match the current public declarations", async () => {
  const directory = "generated/type-examples";
  await mkdir(directory, { recursive: true });
  const files = [];
  const snippets = new Map();
  try {
    for (const { text } of await pages("content/docs")) {
      for (const [, language, header, body] of text.matchAll(
        /```(typescript|ts|html)\b([^\n]*)\n([\s\S]*?)```/g,
      )) {
        const name = header.match(/title="([^"]+)"/)?.[1];
        const script =
          language === "html"
            ? body.match(/<script>([\s\S]*?)<\/script>/)?.[1]
            : body;
        assert.ok(script, name);
        const path = resolve(directory, `${files.length}.ts`);
        const prefix =
          language === "html"
            ? 'import * as Modeler from "@longknot/modeler";\n'
            : "";
        await writeFile(path, prefix + script);
        files.push(path);
        if (name) snippets.set(name, script);
      }
    }
    assert.ok(files.length >= 5);
    assert.match(snippets.get("export.mjs"), /compileGeometry\(/);
    assert.match(snippets.get("save-pose.ts"), /view\.getGeometry\(\)/);
    assert.match(snippets.get("index.html"), /Modeler\.createModeler\(/);
    const options = {
      noEmit: true,
      strict: true,
      skipLibCheck: true,
      target: "ES2022",
      module: "ESNext",
      moduleResolution: "Bundler",
      lib: ["ES2022", "DOM"],
      types: ["node"],
      paths: {
        "@longknot/modeler": [resolve(root, "dist/types/index.d.ts")],
        "@longknot/modeler/fonts": [
          resolve(root, "dist/types/fonts/index.d.ts"),
        ],
        "@longknot/modeler/render": [
          resolve(root, "dist/types/render/index.d.ts"),
        ],
      },
    };
    await writeFile(
      resolve(directory, "tsconfig.json"),
      JSON.stringify({ compilerOptions: options, files }),
    );
    execFileSync(
      process.execPath,
      [resolve("node_modules/typescript/bin/tsc"), "-p", resolve(directory)],
      { encoding: "utf8", stdio: "pipe" },
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("[DOC-R005] [DOC-R010] downloadable tutorial programs compile and seek deterministically", async () => {
  const { createModeler } = await import(
    pathToFileURL(resolve(root, "dist/modeler.es.js")).href
  );
  const { loadFont } = await import(
    pathToFileURL(resolve(root, "dist/fonts.js")).href
  );
  const font = loadFont(
    Uint8Array.from(await readFile("public/tutorials/modeler-tutorial.otf"))
      .buffer,
  );
  assert.ok(font.ok);
  for (const chapter of JSON.parse(
    await readFile("lib/tutorials.json", "utf8"),
  )) {
    const source = await readFile(`public/tutorials/${chapter.file}`, "utf8");
    const backend = {
      resize() {},
      upload() {},
      render() {},
      isAvailable: () => false,
      capturePixels: async () => new Uint8Array(),
      dispose() {},
    };
    const view = createModeler({ backend, fonts: { "local-font": font.font } });
    try {
      const result = view.compile(source);
      assert.ok(
        result.ok,
        `${chapter.file}: ${JSON.stringify(result.diagnostics)}`,
      );
      if (chapter.time) view.seek(chapter.time);
      const bytes = view.exportSTL();
      assert.ok(bytes.length > 84);
      assert.ok(view.compile(source).ok);
      if (chapter.time) view.seek(chapter.time);
      assert.deepEqual(bytes, view.exportSTL());
    } finally {
      view.dispose();
    }
  }
});
test("[DOC-R005] [DOC-R015] motion downloads match the guide and the walking foot moves through a full revolution", async () => {
  const { compileGeometry } = await import(
    pathToFileURL(resolve(root, "dist/modeler.es.js")).href
  );
  const files = new Map();
  for (const { text } of await pages("content/docs/motion")) {
    for (const [, name, source] of text.matchAll(
      /```mdg title="([\w-]+\.mdg)"\n([\s\S]*?)```/g,
    )) {
      assert.ok(text.includes(`href="/motion/${name}" download`));
      assert.equal(await readFile(`public/motion/${name}`, "utf8"), source);
      files.set(name, source);
    }
  }
  assert.ok(files.has("projection.mdg"));
  const leg = files.get("walking-leg.mdg");
  assert.ok(leg);
  const steps = [];
  for (const time of [0, 0.5, 1, 1.5, 2]) {
    const result = compileGeometry(leg, { time });
    assert.ok(result.ok, JSON.stringify(result.diagnostics));
    const { positions, colors } = result.geometry;
    assert.ok(positions.length && positions.every(Number.isFinite));
    // Only the foot has a magenta marker. Use its centroid, independent of the crank.
    let x = 0,
      y = 0,
      count = 0;
    for (let i = 0; i < colors.length; i += 4) {
      if (colors[i] === 1 && colors[i + 1] === 0 && colors[i + 2] === 1) {
        x += positions[i];
        y += positions[i + 1];
        count++;
      }
    }
    assert.ok(count > 0);
    steps.push([x / count, y / count]);
  }
  const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  assert.ok(distance(steps[0], steps[4]) < 0.001, JSON.stringify(steps));
  assert.ok(distance(steps[0], steps[2]) > 0.05, JSON.stringify(steps));
});
