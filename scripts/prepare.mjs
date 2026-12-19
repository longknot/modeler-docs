import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { sourceMetadata } from "./source-metadata.mjs";
export const engineRoot = resolve(process.env.MODELER_ROOT ?? "../modeler-v2");
try {
  await readFile(join(engineRoot, "spec/0000-conventions.md"));
} catch {
  throw Error(
    "Canonical modeler-v2 checkout missing. Place it beside modeler-docs or set MODELER_ROOT.",
  );
}
const engine = JSON.parse(
  await readFile(join(engineRoot, "package.json"), "utf8"),
);
await mkdir("generated", { recursive: true });
await rm("public/source", { recursive: true, force: true });
const documents = [];
for (const kind of ["spec", "adr"]) {
  await mkdir(`public/source/${kind}`, { recursive: true });
  for (const file of (await readdir(join(engineRoot, kind)))
    .filter((f) => f.endsWith(".md"))
    .sort()) {
    const path = `${kind}/${file}`,
      bytes = await readFile(join(engineRoot, path));
    await writeFile(`public/source/${path}`, bytes);
    if (file === "_template.md" || file === "TRACEABILITY.md") continue;
    const data = sourceMetadata(kind, file, bytes.toString("utf8"));
    if (!data) continue;
    documents.push({
      kind,
      ...data,
      path,
      url: `/source/${path}`,
      sha256: createHash("sha256").update(bytes).digest("hex"),
    });
  }
}
await writeFile(
  "generated/sources.json",
  `${JSON.stringify({ engineVersion: engine.version, documents }, null, 2)}\n`,
);
console.log(
  `Prepared ${documents.filter((d) => d.kind === "spec").length} specs and ${documents.filter((d) => d.kind === "adr").length} ADRs from canonical modeler-v2.`,
);
// Publish the exact programs readers see, without a second copy to maintain.
const motion = "content/docs/motion";
const seen = new Set();
await rm("public/motion", { recursive: true, force: true });
await mkdir("public/motion", { recursive: true });
for (const file of await readdir(motion)) {
  if (!file.endsWith(".mdx")) continue;
  const guide = await readFile(join(motion, file), "utf8");
  for (const [, name, source] of guide.matchAll(
    /```mdg title="([\w-]+\.mdg)"\n([\s\S]*?)```/g,
  )) {
    if (seen.has(name)) throw Error(`Duplicate motion download ${name}`);
    seen.add(name);
    await writeFile(join("public/motion", name), source);
  }
}
