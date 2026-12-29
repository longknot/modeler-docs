import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { withBasePath } from "../lib/base-path.mjs";

// A successful compile can precede the first visible frame on a slow GPU.
export async function pondFrame(page) {
  for (let attempt = 0; attempt < 20; attempt++) {
    const frame = await page.locator("canvas").screenshot();
    const visible = await page.evaluate(async (png) => {
      const bitmap = await createImageBitmap(
        new Blob([Uint8Array.fromBase64(png)], { type: "image/png" }),
      );
      const ctx = new OffscreenCanvas(160, 120).getContext("2d");
      ctx.drawImage(bitmap, 0, 0, 160, 120);
      bitmap.close();
      const pixels = ctx.getImageData(0, 0, 160, 120).data;
      let pads = 0,
        stars = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        const [r, g, b] = pixels.subarray(i, i + 3);
        if (g > 110 && g > r * 1.5 && g > b) pads++;
        if (r > 170 && g > 110 && b < 120) stars++;
      }
      return pads > 80 && stars > 5;
    }, frame.toString("base64"));
    if (visible) return frame;
    await page.waitForTimeout(200);
  }
  assert.fail("Expected visible green pads and gold stars");
}

export async function playMoonhop(session, server) {
  const context = await session.browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  await session.prepareContext(context);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (
      /^https?:$/.test(url.protocol) &&
      url.origin !== new URL(server.url).origin
    )
      errors.push(request.url());
  });
  await page.goto(`${server.url}/docs/games/`);
  assert.equal(await page.locator("canvas").count(), 0);
  const path = withBasePath("/games/moonhop.html");
  const download = page.locator(`a[download][href="${path}"]`);
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    download.click(),
  ]);
  const bytes = await readFile(await session.downloadPath(file));
  assert.deepEqual(bytes, await readFile("public/games/moonhop.html"));
  const play = page.getByRole("link", { name: "Play Moonhop", exact: true });
  assert.equal(await play.getAttribute("href"), path);
  await page.addInitScript(() => {
    const request = window.requestAnimationFrame.bind(window);
    window.framesRequested = 0;
    window.requestAnimationFrame = (callback) => {
      window.framesRequested++;
      return request(callback);
    };
  });
  await play.click();
  await page.waitForURL((url) => url.pathname === path);
  const status = page.locator("#status");
  const score = () => page.locator("#score").textContent();
  const state = async (mode) => {
    await page
      .locator(`main[data-state="${mode}"],main[data-state="error"]`)
      .waitFor();
    assert.equal(
      await page.locator("main").getAttribute("data-state"),
      mode,
      await status.textContent(),
    );
  };
  const button = (name) => page.getByRole("button", { name, exact: true });
  const idle = async () => {
    const count = await page.evaluate(() => window.framesRequested);
    await page.waitForTimeout(100);
    assert.equal(await page.evaluate(() => window.framesRequested), count);
  };
  await state("ready");
  await pondFrame(page);
  await idle();
  assert.equal(await score(), "0 / 3");
  await page.keyboard.press("ArrowUp");
  assert.match(await status.textContent(), /Water/);
  await button("Pause").tap();
  await state("paused");
  await page.keyboard.press("ArrowLeft");
  await state("paused");
  await button("Resume").tap();
  await button("Left").tap();
  await state("ready");
  await idle();
  // On the portrait board the second pad from the left in row four is directly ahead.
  const canvas = page.locator("canvas");
  const box = await canvas.boundingBox();
  await canvas.click({
    position: { x: box.width * 0.34, y: box.height * 0.55 },
  });
  await state("ready");
  assert.match(await canvas.getAttribute("aria-label"), /Row 4, column 2/);
  await page.evaluate(() => {
    for (const code of ["KeyW", "ArrowDown"]) {
      document
        .querySelector("canvas")
        .dispatchEvent(new KeyboardEvent("keydown", { code, bubbles: true }));
    }
    document.querySelector("#pause").click();
  });
  await state("paused");
  await button("Resume").click();
  await state("ready");
  assert.match(await canvas.getAttribute("aria-label"), /Row 3, column 2/);
  const hops = async (sequence, end = "ready") => {
    for (const [i, key] of [...sequence].entries()) {
      await page.keyboard.press(key);
      await state(i === sequence.length - 1 ? end : "ready");
    }
  };
  await hops("ada");
  assert.equal(await score(), "1 / 3");
  await hops("wwdd");
  assert.equal(await score(), "2 / 3");
  await hops("ddss", "won");
  assert.equal(await score(), "3 / 3");
  await page.keyboard.press("ArrowUp");
  await state("won");
  await button("Restart").tap();
  await state("ready");
  assert.equal(await score(), "0 / 3");
  assert.match(await canvas.getAttribute("aria-label"), /Row 5, column 3/);
  await context.setOffline(true);
  await page.goto("about:blank");
  await page.setContent(bytes.toString());
  await state("ready");
  await button("Right").tap();
  await state("ready");
  assert.match(await canvas.getAttribute("aria-label"), /Row 5, column 4/);
  await page.goto("about:blank");
  await page.setContent(
    bytes.toString().replace("startshape POND", "startshape MISSING"),
  );
  await state("error");
  assert.ok((await status.textContent()).length > 0);
  assert.deepEqual(errors, []);
  await context.close();
  console.log(
    "PASS [DOC-R018] [DOC-R019] Moonhop play, offline copy, controls, scoring, idle and errors.",
  );
}
