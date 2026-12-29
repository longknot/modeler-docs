import { execFileSync } from "node:child_process";
import { mkdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const name = "@longknot/modeler";
const registry = "--registry=https://registry.npmjs.org/";
export const sourceRoot = resolve(process.env.MODELER_ROOT || "../modeler-v2");
const examplePrefix = resolve("generated/engines/examples");
const renderPrefix = resolve("generated/engines/renders");
const installed = (prefix) => join(prefix, "node_modules", name);
const checkout = process.env.MODELER_VERSION === "checkout";
export const exampleRoot = checkout ? sourceRoot : installed(examplePrefix);

function npm(...args) {
  const cli = process.env.npm_execpath;
  return execFileSync(
    cli ? process.execPath : "npm",
    [...(cli ? [cli] : []), ...args, registry, "--prefer-online"],
    { encoding: "utf8" },
  );
}

function exact(version) {
  if (
    typeof version !== "string" ||
    !/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(version)
  )
    throw Error(`Expected an exact Modeler version, got ${version}`);
  return version;
}

function latest() {
  return exact(JSON.parse(npm("view", `${name}@latest`, "version", "--json")));
}

export function selectSource(
  override,
  getVersion = latest,
  getTags = releaseTags,
) {
  if (override) {
    if (/[\r\n]/.test(override)) throw Error("Invalid MODELER_REF");
    return { ref: override, version: "checkout" };
  }
  const version = getVersion();
  const candidates = [`refs/tags/v${version}`, `refs/tags/${version}`];
  const tags = getTags(candidates);
  return {
    ref: candidates.find((tag) => tags.includes(tag)) ?? "main",
    version,
  };
}

function releaseTags(candidates) {
  return execFileSync(
    "git",
    [
      "ls-remote",
      "--refs",
      "--tags",
      "https://github.com/longknot/modeler.git",
      ...candidates,
    ],
    { encoding: "utf8" },
  ).split(/\s+/);
}

async function install(prefix, version) {
  await mkdir(prefix, { recursive: true });
  npm(
    "install",
    "--prefix",
    prefix,
    "--no-save",
    "--no-package-lock",
    "--ignore-scripts",
    "--no-audit",
    "--no-fund",
    `${name}@${exact(version)}`,
  );
  const root = installed(prefix);
  const pkg = await manifest(root);
  if (pkg.version !== version)
    throw Error(`Expected ${name}@${version}, got ${pkg.version}`);
  return root;
}

async function manifest(root) {
  const pkg = JSON.parse(await readFile(join(root, "package.json"), "utf8"));
  if (pkg.name !== name) throw Error(`Expected ${name} at ${root}`);
  return pkg;
}

export async function prepareExamples() {
  const version = checkout
    ? (await manifest(sourceRoot)).version
    : process.env.MODELER_VERSION || latest();
  if (!checkout) await install(examplePrefix, version);
  console.log(
    `Checking examples with ${name}@${version} (${checkout ? "checkout" : "npm"}).`,
  );
  return version;
}

export async function renderRoot(version) {
  if (process.env.MODELER_RENDER_ROOT)
    return resolve(process.env.MODELER_RENDER_ROOT);
  if (!checkout && (await manifest(exampleRoot)).version === version)
    return exampleRoot;
  return install(renderPrefix, version);
}
