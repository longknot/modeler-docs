import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
export async function engineIdentity(root) {
  const pkg = JSON.parse(await readFile(join(root, "package.json"), "utf8"));
  const hash = createHash("sha256");
  for (const file of (await readdir(join(root, "dist")))
    .filter((file) => file.endsWith(".js"))
    .sort()) {
    hash.update(file);
    hash.update(await readFile(join(root, "dist", file)));
  }
  return { version: pkg.version, sha256: hash.digest("hex") };
}
