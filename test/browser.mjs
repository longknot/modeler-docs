import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { basePath, withBasePath } from "../lib/base-path.mjs";
import { staticServer } from "../scripts/static-server.mjs";
import { launchTestBrowser, withCleanup } from "./browser-session.mjs";
import { playMoonhop } from "./game-browser.mjs";

const practicalRoutes = [
  "/docs/comparison/",
  "/docs/games/",
  ...["world", "simulation", "rendering", "controls", "testing"].map(
    (name) => `/docs/games/${name}/`,
  ),
  "/docs/motion/tracks/",
  "/docs/motion/connections/",
  "/docs/motion/walking-leg/",
  "/docs/motion/performance/",
  "/docs/guides/tide-pool/",
  "/docs/guides/chatgpt/",
  "/docs/guides/patterns/",
  "/docs/guides/glb/",
  "/docs/reference/mdg/",
];
const server = await staticServer();
let session;
async function assertProjectLinks(page) {
  assert.ok((await page.locator(".brand:visible").count()) > 0);
  for (const label of await page.locator(".brand").allTextContents())
    assert.equal(label.trim(), "modeler.js");
  for (const [name, href] of [
    ["GitHub", "https://github.com/longknot/modeler"],
    ["Playground", "https://playground.modelerjs.org/"],
  ]) {
    const links = page.getByRole("link", { name, exact: true });
    const visible = [];
    for (const link of await links.all())
      if (await link.isVisible()) visible.push(link);
    assert.ok(visible.length > 0, `${name} navigation is visible`);
    for (const link of visible)
      assert.equal(await link.getAttribute("href"), href);
  }
}
await withCleanup(
  async () => {
    // Static docs need no WebGL. Use CPU compositing for stable CI screenshots.
    session = await launchTestBrowser({ softwareArgs: ["--disable-gpu"] });
    const context = await session.browser.newContext({
      viewport: { width: 1440, height: 1100 },
      colorScheme: "light",
    });
    await session.prepareContext(context);
    const page = await context.newPage(),
      errors = [],
      badResponses = [],
      external = [],
      outsideMount = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("response", (response) => {
      if (
        new URL(response.url()).origin === new URL(server.url).origin &&
        response.status() >= 400
      )
        badResponses.push([response.status(), response.url()]);
    });
    page.on("request", (request) => {
      if (!/^https?:/.test(request.url())) return;
      const url = new URL(request.url());
      if (url.origin !== new URL(server.url).origin)
        external.push(request.url());
      else if (basePath && !url.pathname.startsWith(`${basePath}/`))
        outsideMount.push(request.url());
    });
    await page.goto(`${server.url}/`);
    await page.getByRole("heading", { name: /Small rules/ }).waitFor();
    assert.ok((await page.title()).startsWith("modeler.js —"));
    assert.match(
      await page.locator(".home-footer").textContent(),
      /modeler\.js documentation/,
    );
    await assertProjectLinks(page);
    await page.screenshot({
      path: "/tmp/modeler-docs-home-desktop.png",
      fullPage: true,
    });
    assert.ok(
      await page
        .getByRole("link", { name: "Build your first model" })
        .isVisible(),
    );
    await page.getByRole("link", { name: "Build your first model" }).click();
    await page
      .getByRole("heading", { name: "Your first model", exact: true })
      .waitFor();
    for (const route of [
      ...practicalRoutes,
      "/docs/guides/language/",
      "/docs/guides/profiles/",
      "/docs/guides/fonts/",
      "/docs/guides/vscode/",
      "/docs/guides/rendering/",
      "/docs/reference/api/",
      "/docs/reference/specifications/",
    ]) {
      const response = await page.goto(server.url + route);
      assert.equal(response.status(), 200);
      assert.ok((await page.title()).endsWith(" · modeler.js"));
      await assertProjectLinks(page);
      if (route === "/docs/comparison/") {
        for (const [name, code] of [
          ["Three.js", "SphereGeometry"],
          ["Babylon.js", "CreateSphere"],
          ["MDG", "BALL"],
        ]) {
          await page.getByRole("tab", { name, exact: true }).click();
          await page.getByRole("tabpanel").filter({ hasText: code }).waitFor();
        }
      }
      if (route === "/docs/reference/api/") {
        const { engineVersion } = JSON.parse(
          await readFile("generated/sources.json", "utf8"),
        );
        await page
          .getByText(`Examples verified with modeler.js ${engineVersion}`, {
            exact: true,
          })
          .waitFor();
      }
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1,
        ),
        false,
        `${route} desktop overflow`,
      );
    }
    const chapters = JSON.parse(await readFile("lib/tutorials.json", "utf8"));
    await page.goto(`${server.url}/docs/tutorials/shape/`);
    for (let i = 0; i < chapters.length; i++) {
      const chapter = chapters[i];
      await page
        .getByRole("heading", { name: chapter.title, exact: true })
        .waitFor();
      const image = page.getByRole("img", { name: chapter.alt, exact: true });
      await image.scrollIntoViewIfNeeded();
      await image.waitFor();
      await page.waitForFunction(
        (src) => {
          const img = Array.from(document.images).find(
            (img) => img.getAttribute("src") === src,
          );
          return img?.complete && img.naturalWidth === 768;
        },
        withBasePath(`/tutorials/${chapter.image}`),
      );
      const download = page.locator(
        `a[download][href="${withBasePath(`/tutorials/${chapter.file}`)}"]`,
      );
      assert.equal(await download.count(), 1);
      const response = await context.request.get(
        `${server.url}/tutorials/${chapter.file}`,
      );
      assert.equal(response.status(), 200);
      assert.deepEqual(
        await response.body(),
        await readFile(`public/tutorials/${chapter.file}`),
      );
      await page.getByText("Complete source", { exact: true }).click();
      assert.equal(
        await page.locator(".tutorial-example pre code").textContent(),
        await readFile(`public/tutorials/${chapter.file}`, "utf8"),
      );
      if (i < chapters.length - 1)
        await page
          .getByRole("navigation", { name: "Tutorial chapters" })
          .getByRole("link", { name: new RegExp(`${String(i + 2)}\\. `) })
          .click();
    }
    const font = await context.request.get(
      `${server.url}/tutorials/modeler-tutorial.otf`,
    );
    assert.equal(font.status(), 200);
    assert.deepEqual(
      await font.body(),
      await readFile("public/tutorials/modeler-tutorial.otf"),
    );
    await page.goto(`${server.url}/docs/guides/fonts/`);
    await page
      .getByRole("button", { name: "Toggle Theme", exact: true })
      .first()
      .click();
    await page.waitForFunction(() =>
      document.documentElement.classList.contains("dark"),
    );
    await page.screenshot({
      path: "/tmp/modeler-docs-fonts-dark.png",
      fullPage: true,
    });
    await page
      .getByRole("button", { name: "Toggle Theme", exact: true })
      .first()
      .click();
    await page.waitForFunction(
      () => !document.documentElement.classList.contains("dark"),
    );
    for (const [query, destination, name] of [
      ["GLYPHS", "/docs/guides/fonts", /Local font outlines/],
      ["VS Code", "/docs/guides/vscode", /Work in VS Code/],
      ["Kustvind", "/docs/motion/walking-leg", /Build a walking leg/],
      ["Moonhop", "/docs/games/", /Build your first game/],
      ["Babylon.js", "/docs/comparison", /How modeler.js compares/],
    ]) {
      await page.keyboard.press("Control+k");
      const search = page.getByRole("combobox", {
        name: "Search",
        exact: true,
      });
      await search.waitFor();
      await search.fill(query);
      const result = page
        .getByRole("option", {
          name,
        })
        .first();
      await result.waitFor();
      await result.click();
      await page.waitForURL((url) =>
        url.pathname.startsWith(withBasePath(destination)),
      );
    }
    await page.goto(`${server.url}/`);
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      ),
      false,
      "mobile home overflow",
    );
    await page.screenshot({
      path: "/tmp/modeler-docs-home-mobile.png",
      fullPage: true,
    });
    await page
      .getByRole("button", { name: "Toggle Menu", exact: true })
      .click();
    await assertProjectLinks(page);
    await page
      .getByRole("button", { name: "Toggle Menu", exact: true })
      .click();
    await page.goto(`${server.url}/docs/quickstart/`);
    await page
      .getByRole("button", { name: /Open Sidebar|Toggle Sidebar|Show Sidebar/ })
      .first()
      .click();
    await assertProjectLinks(page);
    await page
      .getByRole("link", { name: "Local font outlines", exact: true })
      .first()
      .click();
    await page.waitForURL((url) => url.pathname.includes("/docs/guides/fonts"));
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      ),
      false,
      "mobile docs overflow",
    );
    await page.screenshot({
      path: "/tmp/modeler-docs-fonts-mobile.png",
      fullPage: true,
    });
    for (const route of practicalRoutes) {
      await page.goto(server.url + route);
      if (route === "/docs/motion/walking-leg/") {
        const cycle = page.locator(".walking-cycle img");
        assert.equal(await cycle.count(), 4);
        for (const image of await cycle.all()) {
          await image.scrollIntoViewIfNeeded();
          await image.evaluate((img) => img.decode());
          assert.equal(await image.evaluate((img) => img.naturalWidth), 768);
        }
      }
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth + 1,
        ),
        false,
        `${route} mobile overflow`,
      );
      for (const download of await page
        .locator('a[download][href$=".mdg"]')
        .all()) {
        const href = await download.getAttribute("href");
        assert.ok(href.startsWith(withBasePath("/motion/")));
        const response = await context.request.get(
          new URL(href, server.url).href,
        );
        assert.equal(response.status(), 200);
        assert.deepEqual(
          await response.body(),
          await readFile(`public${href.slice(basePath.length)}`),
        );
      }
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(badResponses, []);
    assert.deepEqual(external, []);
    assert.deepEqual(outsideMount, []);
    await context.close();
    // The standalone game needs graphics even in software mode.
    if (session.mode === "swiftshader") {
      await session.close();
      session = await launchTestBrowser();
    }
    await playMoonhop(session, server);
    console.log(
      "PASS [DOC-R011] [DOC-R002] [DOC-R003] [DOC-R004] [DOC-R007] [DOC-R008] [DOC-R010] [DOC-R017] [DOC-R020] [DOC-R021] static routes, API version, comparison tabs, search (GLYPHS/VS Code/Kustvind/Moonhop/Babylon.js), keyboard, light/dark and 390/1440px navigation. No page errors, missing assets or external requests.",
    );
  },
  async () =>
    withCleanup(
      async () => session?.close(),
      () => server.close(),
    ),
);
