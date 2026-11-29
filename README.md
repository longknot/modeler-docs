# Modeler v2 documentation

A separate Fumadocs + Next.js documentation application. The site builds to plain
static files, with local browser-side search and no application server, API key,
remote font dependency or embedded live renderer.

It includes a quickstart, language/profile/font/rendering/VS Code guides, an API
overview, canonical-specification index and a five-part **orbital badge** tutorial.
Every tutorial has complete downloadable `.mdg` source and an actual-engine reference
image. The small supplied B/Q/space font is original synthetic fixture data.

## Run locally

Use Node.js 22+. Keep the canonical `modeler-v2` checkout beside `modeler-docs`.
Preparation reads specs/ADRs from that checkout; it never changes them. Set
`MODELER_ROOT` to use another source location.

For the example/API checks, first install/build the engine from the workspace root:

```sh
cd modeler-v2
npm ci
npm run build
cd ../modeler-docs
npm ci
npm run dev
```

Development starts at `http://127.0.0.1:3000`. The terminal reports another port if
3000 is already in use. The engine is not a browser runtime dependency of the site.
The authored docs and reference images need no modeler instance to display.

## Build and preview

```sh
npm run check
npm start
```

`check` runs strict types, lint, content/source/example/image checks, requirement
traceability, the production export and static link/asset validation. The output
is `out/`. `npm start` serves that directory at `http://127.0.0.1:4173`; use `PORT`
to select another port. This is a basic local file server, not the Next.js server.
A deployment can serve the complete `out/` directory at its site root. No deployment
or domain is configured and nothing is published automatically.

Search uses Fumadocs' built-in static index, emitted at `/api/search` as a file.
Despite that URL, no search API process runs after export. The complete generated
index and all Next static assets must be uploaded with the HTML. Routes use trailing
slashes for ordinary directory-index hosting.

## Source of truth

- Guides live in `content/docs` and explain user workflows.
- Specs remain authoritative in `../modeler-v2/spec`; ADRs remain in its `adr` folder.
- `scripts/prepare.mjs` copies exact source Markdown into `public/source/` and
  generates `generated/sources.json` for the index. Both are regenerated, ignored
  build inputs. The static output contains read-only snapshots, not a live status feed.
- ADR status/date metadata is separate from spec frontmatter. Missing metadata is
  left absent/null; supporting `_template.md`/`TRACEABILITY.md` files are not catalogue entries.
- A missing canonical checkout fails preparation explicitly. Do not fabricate
  statuses or copy old README scope claims into guides.

The default template came from create-fumadocs-app 16.3.10. Dependencies are pinned
in package.json/package-lock.json. It uses Next 16.4.6, Fumadocs 16.19.7, MDX 15.6.4 and
local system fonts. Placeholder external GitHub links, remote fonts, AI/LLM routes
and dynamic OG generation were removed. `.mdg` highlighting uses a local grammar.

## Tutorial source and images

Chapter order/settings are in `lib/tutorials.json`. Downloads, PNGs, the tutorial
font and render provenance are in `public/tutorials`. The displayed complete code
is read from the same downloadable file at build time. Editing a tutorial source
without regenerating its reference image fails the hash checks.

Regenerate images explicitly:

```sh
npm run tutorials:render
```

This development-only command needs the built sibling engine and a usable browser
GPU. It defaults to Windows Chrome/NVIDIA under WSL using the workspace's native
harness. It captures four raster steps with documented host lights and one actual
WebGPU path-traced scene. Source/font/image hashes, engine identity, backend, seed,
time, samples and browser/adapter are recorded in `public/tutorials/renders.json`.
The reference font reproduces outlines; pixel identity across GPUs is not promised.

Normal `dev`, `build` and `check` do not render anything or require a GPU. Update
image/source metadata intentionally when refreshing the engine or tutorials.

## Browser verification

After `npm run check`, run:

```sh
npm run test:browser
```

The browser test serves only `out/`, and checks real search, desktop/mobile
navigation, themes, tutorial images/source/font downloads and absence of broken
same-origin assets, external network requests or page errors. It defaults to the
native Chrome/NVIDIA harness used by the rest of this workspace. For explicit
software mode set `MODELER_BROWSER=swiftshader` and optionally `CHROME_PATH` after
installing Playwright Chromium. The production site does not require WebGPU or
launch Chrome itself.

## Current scope

There are no embedded live 3D examples, complete generated API reference, accounts,
telemetry or cloud services. Ray tracing is a documented engine/webapp feature;
the initial VS Code extension remains raster-only. Guides do not imply published
npm or Marketplace releases. Future work can add more projects, troubleshooting
recipes and opt-in interactive examples without changing canonical engine specs.

See `spec/0001-documentation-site.md`, `spec/TRACEABILITY.md` and `HANDOVER.md` for
requirements and actual verification evidence.

## License

MPL-2.0 for project material and the original tutorial font. See LICENSE and
THIRD_PARTY_NOTICES.md for the official scaffold and bundled dependency notices.
