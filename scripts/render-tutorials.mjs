import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { join, resolve } from "node:path";
import { launchTestBrowser, withCleanup } from "../test/browser-session.mjs";
import { engineIdentity } from "./engine-identity.mjs";

const root = resolve(process.env.MODELER_ROOT ?? "../modeler-v2");
const chapters = JSON.parse(await readFile("lib/tutorials.json", "utf8"));
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const lights = [
  { position: [3, 4, 5], color: [0.9, 0.9, 0.9] },
  { position: [-3, -2, 2], color: [0.5, 0.6, 0.9] },
];
const tracer = {
  features: ["shadows"],
  previewSamples: 1,
  captureSamples: 256,
  maxSurfaceInteractions: 4,
  seed: 0,
  exposure: 1,
  environment: [0.015, 0.015, 0.015],
  indirectLighting: { mode: "stochastic" },
  reflectionSampling: { mode: "ordinary" },
  photonMapping: { mode: "off" },
};
const html = `<!doctype html><html><head><title>Tutorial reference capture</title></head><body><canvas id="scene" width="768" height="768"></canvas><script type="module">
import {createModeler} from '/engine/modeler.es.js';
import {createWebGL2Backend,createWebGPUPathTracerBackend} from '/engine/render.js';
import {loadFont} from '/engine/fonts.js';
globalThis.captureTutorial=async({source,font,backend:kind,time,lights,tracer})=>{
 const canvas=document.getElementById('scene');
 const parsed=loadFont(Uint8Array.from(atob(font),c=>c.charCodeAt(0)).buffer);if(!parsed.ok)throw Error(JSON.stringify(parsed.diagnostics));
 const backend=kind==='path-traced'?await createWebGPUPathTracerBackend(canvas,tracer):createWebGL2Backend(canvas);
 const bridge={getCapabilities:()=>backend.getCapabilities(),resize:(...args)=>backend.resize(...args),upload:buffers=>backend.upload(buffers),render:frame=>backend.render(frame.lights?.length?frame:{...frame,lights}),isAvailable:()=>backend.isAvailable(),capturePixels:(...args)=>backend.capturePixels(...args),dispose:()=>backend.dispose()};
 const view=createModeler({backend:bridge,fonts:{'local-font':parsed.font}});
 try{
  view.resize(768,768,1);const compiled=view.compile(source);if(!compiled.ok)throw Error(JSON.stringify(compiled.diagnostics));
  if(time>0)view.seek(time);
  const blob=await view.exportPNG(768,768);const image=await createImageBitmap(blob);const off=new OffscreenCanvas(768,768),ctx=off.getContext('2d');ctx.drawImage(image,0,0);const pixels=ctx.getImageData(0,0,768,768).data;
  let min=765,max=0,colored=0;for(let i=0;i<pixels.length;i+=4){const sum=pixels[i]+pixels[i+1]+pixels[i+2];min=Math.min(min,sum);max=Math.max(max,sum);if(sum>50)colored++;}
  if(max-min<30||colored<1000)throw Error('Reference capture is empty or uniform');
  const bytes=new Uint8Array(await blob.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(binary);
 }finally{view.dispose();}
};
globalThis.__ready=true;
</script></body></html>`;
const server = createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url ?? "/", "http://localhost").pathname;
    if (pathname === "/") {
      res.setHeader("Content-Type", "text/html");
      res.end(html);
      return;
    }
    const name = pathname.match(/^\/engine\/([^/]+\.js)$/)?.[1];
    if (!name) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.setHeader("Content-Type", "text/javascript");
    res.end(await readFile(join(root, "dist", name)));
  } catch {
    res.writeHead(500);
    res.end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
let session;
await withCleanup(
  async () => {
    session = await launchTestBrowser();
    const context = await session.browser.newContext();
    await session.prepareContext(context);
    const page = await context.newPage();
    page.setDefaultTimeout(120000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const font = await readFile("public/tutorials/modeler-tutorial.otf");
    const manifest = {
      engine: await engineIdentity(root),
      browser: session.browser.version(),
      adapter: session.gpu ?? { mode: session.mode },
      font: {
        url: "/tutorials/modeler-tutorial.otf",
        sha256: hash(font),
        license: "MPL-2.0",
        description:
          "Original synthetic B/Q/space fixture; no third-party outlines",
      },
      renders: [],
      leg: [],
    };
    const leg = [0, 0.5, 1, 1.5].map((time, index) => ({
      file: "walking-leg.mdg",
      image: `leg-${index}.png`,
      time,
      backend: "webgl2",
    }));
    for (const chapter of [...chapters, ...leg]) {
      const isLeg = leg.includes(chapter);
      await page.goto(`http://127.0.0.1:${server.address().port}`);
      await page.waitForFunction(() => globalThis.__ready);
      const bytes = await readFile(
        `public/${isLeg ? "motion" : "tutorials"}/${chapter.file}`,
      );
      const started = Date.now();
      console.log(`Rendering ${chapter.file} with ${chapter.backend}…`);
      const data = await page.evaluate(
        (input) => globalThis.captureTutorial(input),
        {
          source: bytes.toString("utf8"),
          font: font.toString("base64"),
          backend: chapter.backend,
          time: chapter.time,
          lights,
          tracer,
        },
      );
      const png = Buffer.from(data, "base64");
      assert.equal(png.readUInt32BE(16), 768);
      assert.equal(png.readUInt32BE(20), 768);
      await writeFile(`public/tutorials/${chapter.image}`, png);
      (isLeg ? manifest.leg : manifest.renders).push({
        file: chapter.file,
        image: chapter.image,
        sourceSha256: hash(bytes),
        imageSha256: hash(png),
        width: 768,
        height: 768,
        backend: chapter.backend,
        time: chapter.time,
        seed: 0,
        samples: chapter.backend === "path-traced" ? 256 : 1,
        options:
          chapter.backend === "path-traced"
            ? tracer
            : {
                shader: "engine built-in GLSL",
                hostPreviewLights: isLeg ? null : lights,
              },
      });
      console.log(
        `Captured ${chapter.image} (${png.length} bytes, ${Date.now() - started}ms).`,
      );
    }
    assert.deepEqual(errors, []);
    await writeFile(
      "public/tutorials/renders.json",
      `${JSON.stringify(manifest, null, 2)}\n`,
    );
    await context.close();
    console.log(
      "PASS [DOC-R009] actual-engine tutorial images and provenance generated.",
    );
  },
  async () =>
    withCleanup(
      async () => session?.close(),
      () =>
        new Promise((yes, no) =>
          server.close((error) => (error ? no(error) : yes())),
        ),
    ),
);
