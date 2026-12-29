# modeler.js documentation

A separate Fumadocs + Next.js documentation application. The site builds to plain
static files, with local browser-side search and no application server, API key,
remote font dependency or embedded live renderer.

The quickstart opens the hosted playground. Guides cover reusable MDG rules,
mechanisms, gallery scenes, ChatGPT, rendering, VS Code, npm integration and
static GLB export. The site includes a quick reference, a canonical specification
index and a five-part **orbital badge** tutorial.
Every badge chapter has complete downloadable `.mdg` source and a rendered
reference image. The B/Q/space font contains original synthetic outlines.
The six **Game development** lessons use Moonhop, a playable 3D game that
readers can download and edit offline.

## Run locally

Use Node.js 24 (selected by `.nvmrc` and CI). Keep the canonical `modeler-v2` checkout beside `modeler-docs`.
Preparation reads specs/ADRs from that checkout; it never changes them. Set
`MODELER_ROOT` to use another source location.

Clone both repositories as siblings. The default docs build uses the public
npm registry for example code and the checkout for specs, ADRs and a test font.

```sh
git clone https://github.com/longknot/modeler.git modeler-v2
git clone https://github.com/longknot/modeler-docs.git modeler-docs
```

From their parent directory:

```sh
cd modeler-docs
npm ci
npm run dev
```

Development starts at `http://127.0.0.1:3000`. The terminal reports another port if
3000 is already in use. The authored guides and reference images need no
modeler instance to display. Only the standalone game runs the engine.

## Which version is checked?

By default, each build resolves `@longknot/modeler@latest` once. The MDG
examples, downloads, TypeScript snippets and API page version label all
use that exact npm distribution. Build-time installs go under the ignored
`generated/engines/` directory with lifecycle scripts disabled. A new npm
release takes effect on the next build.

To reproduce a published version, set `MODELER_VERSION` to an exact npm
version. To work on unreleased changes, build the library in your checkout
with `npm ci && npm run build`, then run `MODELER_VERSION=checkout npm run check`
in modeler-docs. The checkout defaults to `../modeler-v2`. Set `MODELER_ROOT`
to choose another source tree. Local builds never switch branches.

## Build and preview

```sh
npm run check
npm start
```

`check` runs strict types, lint, content/source/example/image checks, requirement
traceability, the production export and static link/asset validation. The output
is `out/`. `npm start` serves that directory at `http://127.0.0.1:4173`; use `PORT`
to select another port. This is a basic local file server, not the Next.js server.
A deployment serves the complete `out/` directory. Next.js routing needs its base
path at build time; root and project hosting use separate builds. Unlike the
playground's relative Vite output, a docs export is tied to its selected base.

Search uses Fumadocs' built-in static index, emitted at `/api/search` as a file.
Despite that URL, no search API process runs after export. The complete generated
index and all Next static assets must be uploaded with the HTML. Routes use trailing
slashes for ordinary directory-index hosting.

## GitHub Pages

The checked-in **Validate and deploy documentation** workflow validates main
pushes, pull requests and manual runs. It checks out both repositories under the
sibling names above, installs both lockfiles on Node.js 24, runs the engine and
docs full checks, then tests the exported site in software Chromium on
`ubuntu-24.04`. CI publishes only the validated `out/` artifact; browser tests use
static files, never a Next.js server. Tutorial rendering is not run in CI.

Push matching library updates first, then commit/push this repository. In
**Settings → Pages → Build and deployment → Source**, select **GitHub Actions**.
Set the Pages custom domain to `docs.modelerjs.org` to serve https://docs.modelerjs.org/.
After workflow changes, start a new main workflow run (or push main); rerunning an
old failed run retains the old workflow commit. PRs and non-main manual runs
validate without publishing. Only the deployment job has Pages write permissions.
No remote configuration or publication is performed by local preparation.

Repository variables under **Settings → Secrets and variables → Actions → Variables**:

| Variable | Default | Purpose |
| --- | --- | --- |
| `DOCS_BASE_PATH` | `/` | Custom-domain root. Set `/modeler-docs` only for project-path hosting. |
| `MODELER_REF` | Unset | Override the catalogue and example engine together with a Git branch, tag or commit. Clear it to resume following npm. |

With no override, CI resolves the npm version before checkout. It prefers a
matching `vX.Y.Z` tag, then `X.Y.Z`, and uses `main` for the catalogue if
neither exists. The catalogue can therefore include newer work. A registry
or Git lookup error fails the job. The example tests still use the exact npm
package when the catalogue comes from `main`.

`NEXT_PUBLIC_BASE_PATH` is the corresponding local build setting. Root hosting is
the local default; changing the path requires rebuilding. To reproduce the
project deployment locally (POSIX shell):

```sh
NEXT_PUBLIC_BASE_PATH=/modeler-docs npm run check
NEXT_PUBLIC_BASE_PATH=/modeler-docs MODELER_BROWSER=swiftshader npm run test:browser
NEXT_PUBLIC_BASE_PATH=/modeler-docs npm start
```

Open the printed URL ending in `/modeler-docs/`. For custom-domain/root builds,
use `NEXT_PUBLIC_BASE_PATH=/` in these commands and clear any old project-path override on GitHub.
Configure the custom domain and DNS in GitHub/DNS settings. Existing Next links,
search, tutorial images/downloads and source snapshots respect the chosen mount.

Tutorial image verification reads the version from `public/tutorials/renders.json`
and checks that release's engine fingerprint independently of the current
examples. Set `MODELER_RENDER_ROOT` to an exact built engine directory when
verifying images from a local build. Its version and hash must match.
An ordinary library upgrade requires no image regeneration.
For the browser job install Chromium with `npx playwright install --with-deps chromium`.
The default workflow assumes the canonical repository is public.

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

## Motion examples

Edit the complete named MDG fences in `content/docs/motion/`. Preparation extracts
them into the generated `public/motion/` folder for download. Use unique filenames
and a matching `DocumentLink` with the download attribute. The checks compare
the bytes, compile the examples and track the foot through a crank cycle.

## Game development

Edit `content/docs/games/` and `examples/moonhop.html`. The latter adapts
the modeler-games starter from modeler-plugin. Preparation replaces the
`MODELER_BUNDLE` marker with the selected distribution's classic script.
Both play and download use `public/games/moonhop.html`. The generated file
needs no network connection. A checkout override must provide
`dist/modeler.js`, named anchors, live parameters and view projection.

The guide preview in `public/tutorials/moonhop.png` is a screenshot of the
opening canvas at 800 × 480 CSS pixels, taken before the first move.
Refresh it when the initial board changes. The Chromium suite checks visible
pads and stars, keyboard and touch input, winning, restart and offline play.

## Badge tutorial source and images

Chapter order/settings are in `lib/tutorials.json`. Downloads, PNGs, the tutorial
font and render provenance are in `public/tutorials`. The displayed complete code
is read from the same downloadable file at build time. Editing a tutorial source
without regenerating its reference image fails the hash checks.

Regenerate images explicitly:

```sh
npm run tutorials:render
```

This development-only command uses the selected example engine and needs a
usable browser GPU. It defaults to Windows Chrome/NVIDIA under WSL using the workspace's native
harness. It captures four raster steps with documented host lights and one actual
WebGPU path-traced scene. It also captures the walking leg at each quarter turn.
Source/font/image hashes, engine identity, backend, seed,
time, samples and browser/adapter are recorded in `public/tutorials/renders.json`.
The reference font reproduces outlines; pixel identity across GPUs is not promised.

Normal `dev`, `build` and `check` do not render anything or require a GPU. Update
the images and manifest together when changing a depicted example or
intentionally refreshing its appearance. Use a published release for
committed captures so CI can reproduce the fingerprint from npm.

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
the initial VS Code extension remains raster-only.

See `spec/0001-documentation-site.md`, `spec/TRACEABILITY.md` and `HANDOVER.md` for
requirements and actual verification evidence.

## License

MPL-2.0 for project material and the original tutorial font. See LICENSE and
THIRD_PARTY_NOTICES.md for the official scaffold and bundled dependency notices.
