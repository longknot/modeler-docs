import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { basePath, withBasePath } from "../lib/base-path.mjs";
import { staticServer } from "../scripts/static-server.mjs";
import { launchTestBrowser, withCleanup } from "./browser-session.mjs";

const server = await staticServer();
let session;
async function assertProjectLinks(page) {
  for (const [name, href] of [
    ["GitHub", "https://github.com/longknot/modeler"],
    ["Playground", "https://modeler.longknot.com/"],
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
    // Static docs need no WebGL; use CPU compositing for stable CI screenshots.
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
      assert.ok((await page.title()).includes("Modeler v2"));
      await assertProjectLinks(page);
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
    for (const [query, destination] of [
      ["GLYPHS", "/docs/guides/fonts"],
      ["VS Code", "/docs/guides/vscode"],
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
          name: destination.includes("fonts")
            ? /Local font outlines/
            : /Work in VS Code/,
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
    assert.deepEqual(errors, []);
    assert.deepEqual(badResponses, []);
    assert.deepEqual(external, []);
    assert.deepEqual(outsideMount, []);
    await context.close();
    console.log(
      "PASS [DOC-R011] [DOC-R002] [DOC-R003] [DOC-R007] [DOC-R008] [DOC-R010] static-only routes, search(GLYPHS/VS Code), keyboard, light/dark and390/1440px navigation; no page errors, missing assets or external requests.",
    );
  },
  async () =>
    withCleanup(
      async () => session?.close(),
      () => server.close(),
    ),
);
