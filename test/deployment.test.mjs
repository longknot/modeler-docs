import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import matter from "gray-matter";

async function workflow() {
  return matter(
    `---\n${await readFile(".github/workflows/pages.yml", "utf8")}\n---`,
  ).data;
}

test("[DOC-R011] normalizes root/project mounts and prefixes assets exactly once", async () => {
  const { normalizeBasePath, withBasePath } = await import(
    "../lib/base-path.mjs"
  );
  for (const [input, expected] of [
    ["", ""],
    ["/", ""],
    ["/modeler-docs", "/modeler-docs"],
    ["/modeler-docs/", "/modeler-docs"],
  ]) {
    assert.equal(normalizeBasePath(input), expected);
    for (const path of [
      "/favicon.svg",
      "/api/search",
      "/tutorials/01-shape.mdg",
      "/source/spec/0100-public-api.md",
    ]) {
      assert.equal(withBasePath(path, expected), `${expected}${path}`);
      assert.equal(
        withBasePath(`${expected}${path}`, expected),
        `${expected}${path}`,
      );
    }
  }
  for (const invalid of [
    "relative",
    "//elsewhere",
    "/a//b",
    "/a/../b",
    "/./b",
    "/a?x=1",
    "/a#hash",
    "/a\\b",
    "/%2e%2e/b",
    "/a/%2fb",
  ]) {
    assert.throws(() => normalizeBasePath(invalid), /NEXT_PUBLIC_BASE_PATH/);
  }
  for (const href of [
    "#heading",
    "https://example.test/",
    "data:text/plain,x",
    "//example.test/x",
  ])
    assert.equal(withBasePath(href, "/modeler-docs"), href);
});

test("[DOC-R012] selects the catalogue independently of the example package", async () => {
  const { selectSource } = await import("../scripts/engines.mjs");
  const latest = () => "1.2.3";
  const tags = ["refs/tags/v1.2.3", "refs/tags/1.2.3"];
  for (const [available, ref] of [
    [tags, tags[0]],
    [tags.slice(1), tags[1]],
    [[], "main"],
  ]) {
    assert.deepEqual(
      selectSource("", latest, () => available),
      { ref, version: latest() },
    );
  }
  const fail = () => {
    throw Error("unavailable");
  };
  assert.throws(() => selectSource("", latest, fail), /unavailable/);
  assert.throws(() => selectSource("", fail, () => []), /unavailable/);
  assert.deepEqual(selectSource("topic", fail, fail), {
    ref: "topic",
    version: "checkout",
  });
});

test("[DOC-R012] validates locked sibling checkouts and selected static export before upload", async () => {
  const config = await workflow();
  assert.deepEqual(config.on.push.branches, ["main"]);
  assert.ok(Object.hasOwn(config.on, "pull_request"));
  assert.ok(Object.hasOwn(config.on, "workflow_dispatch"));
  const job = config.jobs.build;
  assert.equal(job["runs-on"], "ubuntu-24.04");
  assert.equal(
    job.env.NEXT_PUBLIC_BASE_PATH,
    `\${{ vars.DOCS_BASE_PATH || '/' }}`,
  );
  const steps = job.steps;
  const checkouts = steps.filter((s) =>
    s.uses?.startsWith("actions/checkout@"),
  );
  assert.equal(checkouts[0].with.path, "modeler-docs");
  assert.equal(checkouts[1].with.repository, "longknot/modeler");
  assert.equal(checkouts[1].with.path, "modeler-v2");
  const selection = steps.find((s) => s.id === "modeler");
  assert.equal(selection.env.MODELER_REF, `\${{ vars.MODELER_REF }}`);
  assert.equal(selection.run, "node scripts/select-source.mjs");
  assert.ok(steps.indexOf(selection) < steps.indexOf(checkouts[1]));
  assert.equal(checkouts[1].with.ref, `\${{ steps.modeler.outputs.ref }}`);
  assert.equal(
    steps.find((s) => s.name === "Check documentation").env.MODELER_VERSION,
    `\${{ steps.modeler.outputs.version }}`,
  );
  assert.equal(
    steps.find((s) => s.uses?.startsWith("actions/setup-node@")).with[
      "node-version"
    ],
    24,
  );
  for (const directory of ["modeler-v2", "modeler-docs"]) {
    assert.ok(
      steps.some(
        (s) => s.run === "npm ci" && s["working-directory"] === directory,
      ),
    );
    assert.ok(
      steps.some(
        (s) =>
          s.run === "npm run check" && s["working-directory"] === directory,
      ),
    );
  }
  const browser = steps.find((s) => s.run === "npm run test:browser");
  assert.equal(browser["working-directory"], "modeler-docs");
  assert.equal(browser.env.MODELER_BROWSER, "swiftshader");
  assert.ok(
    steps.some((s) => s.run === "npx playwright install --with-deps chromium"),
  );
  const artifact = steps.find((s) =>
    s.uses?.startsWith("actions/upload-pages-artifact@"),
  );
  assert.equal(artifact.with.path, "modeler-docs/out");
  assert.ok(steps.indexOf(artifact) > steps.indexOf(browser));
  assert.ok(!JSON.stringify(config).includes("tutorials:render"));
});

test("[DOC-R013] scopes deployment permissions and permits successful main runs only", async () => {
  const config = await workflow();
  assert.deepEqual(config.permissions, { contents: "read" });
  assert.equal(config.jobs.build.permissions, undefined);
  const deploy = config.jobs.deploy;
  assert.equal(deploy.needs, "build");
  assert.equal(deploy.environment.name, "github-pages");
  assert.deepEqual(deploy.permissions, { pages: "write", "id-token": "write" });
  for (const ref of [
    "refs/heads/main",
    "refs/heads/topic",
    "refs/pull/1/merge",
  ])
    for (const event_name of ["push", "pull_request", "workflow_dispatch"]) {
      assert.equal(
        runInNewContext(deploy.if, { github: { ref, event_name } }),
        ref === "refs/heads/main" && event_name !== "pull_request",
      );
    }
  const versions = {
    "actions/checkout": "v6",
    "actions/setup-node": "v6",
    "actions/configure-pages": "v6",
    "actions/upload-pages-artifact": "v5",
    "actions/deploy-pages": "v5",
  };
  for (const job of Object.values(config.jobs))
    for (const step of job.steps)
      if (step.uses) {
        const [action, version] = step.uses.split("@");
        assert.equal(version, versions[action]);
      }
});

test("[DOC-R014] documents project/root setup, canonical revision and owner activation", async () => {
  const text = (await readFile("README.md", "utf8")).replace(/\s+/g, " ");
  for (const expected of [
    "git clone https://github.com/longknot/modeler.git modeler-v2",
    "git clone https://github.com/longknot/modeler-docs.git modeler-docs",
    "Node.js 24",
    "https://docs.modelerjs.org/",
    "DOCS_BASE_PATH",
    "NEXT_PUBLIC_BASE_PATH",
    "MODELER_REF",
    "MODELER_VERSION",
    "MODELER_RENDER_ROOT",
    "renders.json",
    "Settings",
    "GitHub Actions",
    "new",
    "main",
    "tutorials:render",
  ])
    assert.ok(text.includes(expected), expected);
});

test("[DOC-R011] static preview preserves a mount, redirects its root and rejects escaped assets", async () => {
  const { staticServer } = await import("../scripts/static-server.mjs");
  const directory = await mkdtemp(join(tmpdir(), "modeler-docs-mount-"));
  let server;
  try {
    await writeFile(join(directory, "index.html"), "docs home");
    await writeFile(join(directory, "404.html"), "missing");
    await mkdir(join(directory, "source"));
    await writeFile(join(directory, "source", "example.md"), "exact bytes");
    server = await staticServer({ root: directory, basePath: "/modeler-docs" });
    const redirect = await fetch(`${server.url}?sample=x`, {
      redirect: "manual",
    });
    assert.equal(redirect.status, 308);
    assert.equal(redirect.headers.get("location"), "/modeler-docs/?sample=x");
    assert.equal(await (await fetch(`${server.url}/`)).text(), "docs home");
    assert.equal(
      await (await fetch(`${server.url}/source/example.md`)).text(),
      "exact bytes",
    );
    const origin = new URL(server.url).origin;
    assert.equal((await fetch(`${origin}/source/example.md`)).status, 404);
    assert.equal(
      (await fetch(`${origin}/modeler-docs-other/source/example.md`)).status,
      404,
    );
  } finally {
    await server?.close();
    await rm(directory, { recursive: true, force: true });
  }
});
