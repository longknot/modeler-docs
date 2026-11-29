import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";

const root = resolve(process.env.MODELER_ROOT ?? "../modeler-v2");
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
  const { createModeler } = await import(
    pathToFileURL(resolve(root, "dist/modeler.es.js")).href
  );
  const { loadFont } = await import(
    pathToFileURL(resolve(root, "dist/fonts.js")).href
  );
  const font = loadFont(
    Uint8Array.from(
      await readFile(resolve(root, "test/fixtures/fonts/profile.otf")),
    ).buffer,
  );
  assert.ok(font.ok);
  let count = 0;
  for (const { path, text } of await pages("content/docs"))
    for (const match of text.matchAll(/```mdg[^\n]*\n([\s\S]*?)```/g)) {
      const backend = {
        resize() {},
        upload() {},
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
test("[DOC-R005] TypeScript API examples match the current public declarations", async () => {
  const directory = "generated/type-examples";
  await mkdir(directory, { recursive: true });
  let index = 0;
  const files = [];
  try {
    for (const { text } of await pages("content/docs"))
      for (const match of text.matchAll(
        /```(?:ts|typescript)[^\n]*\n([\s\S]*?)```/g,
      )) {
        const path = resolve(directory, `${index++}.ts`);
        await writeFile(path, match[1]);
        files.push(path);
      }
    assert.ok(files.length >= 2);
    const options = {
      noEmit: true,
      strict: true,
      skipLibCheck: true,
      target: "ES2022",
      module: "ESNext",
      moduleResolution: "Bundler",
      lib: ["ES2022", "DOM"],
      paths: {
        "modeler-v2": [resolve(root, "dist/types/index.d.ts")],
        "modeler-v2/fonts": [resolve(root, "dist/types/fonts/index.d.ts")],
        "modeler-v2/render": [resolve(root, "dist/types/render/index.d.ts")],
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
