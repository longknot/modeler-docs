# Documentation handover — 2026-12-30

## Choosing a tool

DOC-R020–021 add “How modeler.js compares” at `/docs/comparison/` between
the introduction and quickstart. The page compares six authoring workflows
and reuses the quickstart ring so readers can try the same edit in three
languages and libraries. Deploy the docs before the new modeler-website
homepage link. No push or deployment.

The automated checks compile the MDG, verify the default ring geometry and
syntax-check the JavaScript modules. For an independent check, I extracted
the examples from the page and ran them with modeler.js 0.5.0, Three.js
0.188.0 and Babylon.js Core 9.40.0 in a temporary directory. A Three.js
Scene and Babylon.js Scene with NullEngine both produced the expected mesh
counts and centers for 12 and 24 beads. In all three examples every vertex
was within 0.00001 of the expected sphere radius of 0.18 around its assigned
center on the 1.4 ring. This checks placement and size only. Neither external
engine is a dependency of the site.

At the root mount, `npm run check` passed all 21 tests and 21 requirements,
36 HTML pages, 2,327 local links and assets and 160 source snapshots.
Chromium with SwiftShader passed the browser suite including comparison
tabs, search for Babylon.js and desktop and mobile layouts. The first run
timed out on the existing theme toggle. The full rerun passed unchanged.
The website passed all five tests and its browser suite. The library check
passed with 1,477 tests passing and 21 skipped. Independent specification
and conformance reviews passed.

## Game development

DOC-R017–019 add six linked lessons under `/docs/games/`. Play and download
share a single offline file built from `examples/moonhop.html` and the
selected classic script. The starter was adapted from the modeler-games
skill. No plugin or library files changed. The guide preview is a real
800 × 480 canvas capture using modeler.js 0.5.0 and Chromium 148 with
SwiftShader. The browser test checks for visible pads and stars because
initialization can finish before the first frame reaches the screen.

The game requires a build with projection and anchor APIs. The 0.2.2
checkout test in the earlier handover predates this requirement. Tutorial
image verification still uses the original engine identified in renders.json.

Both `/` and `/modeler-docs` passed `npm run check` and `npm run test:browser`.
Each build checked 19 tests, all 19 requirements, 35 HTML files, 2,192 local
links and assets and 159 source snapshots. Software mode uses separate
Chromium launches for static page screenshots and the graphics-enabled game.
Verified search, both layouts, a full winning route, idle frames, pause,
restart, offline input and visible error reporting. The library check passed
with 1,477 tests passing and 21 skipped. Independent reviews passed.
No native GPU or physical phone test. No push or deployment.

## Following the published library

Each build resolves npm `latest` once for examples and the API verification
label. The install instructions and jsDelivr example follow new releases.
The static site updates on the next docs build. Clear any existing Actions
`MODELER_REF` override to follow npm. A Git override still selects a built
checkout for both the examples and catalogue. This supersedes the earlier
default of a536e67.

The release selector returned 0.5.0 and used main for the catalogue because
neither release tag existed. Verified the explicit Git override and ran the
17 tests against a 0.2.2 checkout as well. The original 0.2.2 tutorial
manifest and images are unchanged. The provenance check rejected a modified
engine with the same version.

The default `npm run check` passed 17 tests, all 16 requirements, 28 HTML
pages, 1,791 local links and assets, and 159 source snapshots. Static checks
and Chromium passed at both `/` and `/modeler-docs` without external requests.
The sibling library check passed with 1,477 tests passing and 21 skipped.
Independent review found no blockers. No deployment or repository settings
changes were made.

## ChatGPT plugin installation

DOC-R016 now covers the direct listing link, installation and selection,
a mechanical clock prompt and an edit. The wind wheel remains runnable
without ChatGPT. With the pinned a536e67 library and root mount, npm run
check passed all 16 requirements, 28 pages and 1,750 local links and assets.
The Chromium suite passed. Verified the guide and homepage links at 320,
390 and 1366 pixels. No signed-in installation test or publication.

## Domain migration

The site targets https://docs.modelerjs.org/ with playground links under
https://playground.modelerjs.org/. CI now defaults to the root. Clear any
old DOCS_BASE_PATH override or set it to `/` when switching the Pages domain.
Check HTTPS on both hosts before distributing the new links.
Run 52564715217 used the correct root but failed before deployment because
the tutorial images require Modeler 0.2.2 and main had reached 0.4.0.
Commit 214b45c defaults the workflow to the matching library revision
`a536e67b87e812a6a6e40bf7f4469180d36adbde`. Leave MODELER_REF unset until
the tutorial images and their provenance are refreshed together.
With that revision, npm run check and the Chromium browser suite passed
locally at both `/modeler-docs` and `/` (28 pages and 1,746 local links and assets).
Run 52565538850 deployed successfully. Chromium followed the live homepage
link to the quickstart, searched for Kustvind and reloaded the walking-leg
guide without page errors, failed HTTP responses or stale repository prefixes.

## modeler.js branding

DOC-R002 now covers the shared wordmark, page titles and footer. Kept the
cube, navigation, routes, API identifiers and editor command names.
With MODELER_ROOT set to a temporary build of a536e67, npm run check passed
16 tests, 16/16 requirements, 28 HTML pages and 1,746 local links and assets.
MODELER_BROWSER=swiftshader npm run test:browser passed at 390 and 1440px,
including brand assertions on both layouts. No publication.

## Earlier handover — 2026-12-28

## Standalone modeler.js example

The JavaScript guide uses the preferred local browser filename from library
commit 14ddb90. Keep the 0.2.2 CDN example on modeler.umd.js. The standalone
HTML compiled offline in software Chromium with both the new installed bundle
and a renamed copy of the 0.2.2 script. No release or publication.

The tutorial images still require the 0.2.2 engine at a536e67. The current
0.4.0 checkout failed that existing provenance assertion. With MODELER_ROOT
pointing to a clean build of a536e67, npm run check passed all 16 tests,
16/16 requirements, 28 static HTML pages and 1,746 local links and assets.
Keep that pin until the tutorial images are regenerated together.

## Earlier handover — 2026-12-19

## Modeler 0.2.2 guides

The hosted playground is the starting point. Nine new pages cover motion,
the walking leg from Kustvind, retention, reusable patterns, Hidden Tide Pool,
ChatGPT, GLB and MDG notation. The API guide uses the five package paths from
the engine manifest. The registry confirmed @longknot/modeler@0.2.2. The
reviewed docs amendment covers DOC-R004, DOC-R015 and DOC-R016.

Build preparation extracts six motion downloads from MDX. Keep the matching
source fences and download links together. The corrected badge cross-section
uses x .16 ry 90 so the animated assembly compiles under strict retention.
All five badge reference images and four quarter-turn pictures were captured
with the 0.2.2 engine at a536e67 using Chrome 159 on NVIDIA Pascal. Rerun
npm run tutorials:render after changes to the illustrated programs or engine.

Node 24.24.0 verification passed at both / and /modeler-docs with npm run check
and MODELER_BROWSER=swiftshader npm run test:browser. Both builds passed 16
tests, 16/16 requirements, 28 HTML pages, 1,746 local links/assets and 118
canonical snapshots. Browser checks include search for Kustvind, mobile and
desktop navigation, image decoding and download bytes. Logs are in
/tmp/updated-docs-{root,pages,capture}.log. The unchanged sibling engine passed
npm run check with 1,141 tests passing and 18 skipped. An additional smoke test
compiled the standalone UMD example in Chromium and imported the documented
half-second GLB into Blender 4.0.2 with 4,148 faces.

The final out/ is the root export. The Pages workflow builds its selected base
separately. Local edits only. No commit, deployment, remote setting change or
push. External gallery links depend on the playground shipping those samples.

## Earlier handover — 2026-12-09

## Shared external navigation — 2026-12-09

Owner requested GitHub and playground links in the documentation. Shared layout
now includes labeled external links to https://github.com/longknot/modeler and
https://modeler.longknot.com/. They appear in home/docs desktop navigation and
both mobile menus. DOC-R002 amended before implementation; independent spec
review approved exact destinations and responsive visibility.

Node24 npm run check passes (13 tests,14/14 requirements,19 static HTML pages,
1,020 local links/assets,106 canonical snapshots). Software Chromium browser
suite passes with new visible-label/exact-href checks for desktop home/guides
and mobile home/docs menus; existing search, themes, download, overflow and
no-external-request assertions preserved. Logs: /tmp/modeler-docs-links-check.log
and /tmp/modeler-docs-links-browser.log. No remote publication/push/commit.


## Current objective and result

Prepared modeler-docs for owner-triggered GitHub Actions validation and GitHub
Pages publication. The workflow validates pull requests and main/manual runs;
only successful main push/manual runs upload/deploy the static out/ artifact.
Node24 actions, Ubuntu24.04 browser validation, locked sibling library/docs
checkouts and scoped Pages permissions are configured. No remote settings,
publication, push or local commit was performed by this preparation run.

NEXT_PUBLIC_BASE_PATH selects the local Next build mount. CI uses DOCS_BASE_PATH,
default /modeler-docs; use / for custom-domain root. Separate root and project
builds are required. Next routes, local search, favicon, source catalogue,
manual MDX downloads and tutorial images/downloads respect the selected mount.
Source metadata remains base-neutral and copied bytes remain exact.

## Current verification

- Root and /modeler-docs full npm run check pass on Node24: 13 tagged Node tests,
  14/14 requirements, types/lint, 19 exported HTML pages, 1,020 checked local
  links/assets, 106 exact canonical snapshots and a 401,870-byte search index.
  Logs: /tmp/modeler-docs-pages-{root,project}-check.log.
- Both separate exports pass software Chromium browser validation: real search
  result navigation, desktop/mobile navigation, keyboard, themes, tutorial
  images/source/font downloads; no page errors, missing assets, outside-mount
  requests or external requests. Logs:
  /tmp/modeler-docs-pages-{root,project}-browser.log.
- Static mount HTTP test first failed missing bare-mount redirect, then passed
  after redirect implementation. Project output validation caught unprefixed raw
  MDX download links; named DocumentLink plus shared mapping fixes the cause.
- Software screenshots initially stalled with GPU compositing. Static docs use
  --disable-gpu in software mode; all screenshot/layout assertions remain enabled.
  Desktop/mobile screenshots inspected; no layout changes were requested.
- Existing tutorial provenance initially detected engine hash drift. All five
  images were actually rendered again with native Chrome158/NVIDIA, same sources,
  font and capture settings; steps04/05 PNGs changed, other PNGs identical. Exact
  engine/browser/image hashes are recorded in public/tutorials/renders.json.
  Log: /tmp/modeler-docs-pages-renders.log. Never bypass these integrity checks.
- Independent runner_review approved the spec amendment and final conformance;
  its additional deployment/tutorial-provenance checks pass 7/7.

- Canonical library npm run check passes on Node24: 1,029 tests pass, 17 optional
  skips; types/lint/spec/traceability and all builds pass. Log:
  /tmp/modeler-docs-pages-engine-check.log. Tutorial provenance tests pass again
  against this freshly rebuilt engine.

## Owner activation and cautions

Commit the remaining verified fixes/evidence and push matching library updates
before docs. Set Settings → Pages → Source to GitHub Actions. A new push to main
or manual main workflow run builds and publishes; rerunning an older workflow
uses its original commit. README documents all local and repository settings.
MODELER_REF defaults to main; pin a library revision matching committed render
provenance for reproducible builds. Changing engine code may require intentional
native image regeneration. Normal build and CI need no GPU.

At resumption, inspect git rather than assuming a clean checkout: initial Pages
work is committed as a8517f3; subsequent mounted-link fixes
and verification records remain uncommitted. Canonical engine specs/ADRs are
read-only docs inputs. Separate preexisting engine/playground changes remain.
No open specification question or known deployment blocker.

## Earlier site history

# Documentation handover — 2026-11-29

## Objective and result

Owner requested an initial Fumadocs site, then approved the suggested tutorial
series. Both are complete in this separate Git repository. SPEC-DOC-0001 is
Verified; DOC-R001..010 all have tagged coverage. No engine runtime/API change,
legacy edit, push, remote setup, deployment or public sharing.

The static site has an introduction, quickstart, language/profile/font/VS Code/
rendering guides, public API overview, exact canonical-source catalogue and five
orbital-badge chapters: shape, swept profile, local font, animation, render/export.
Each chapter displays its exact downloadable source and an actual-engine image.
A small original B/Q/space font supplies reproducible outlines. Final reference
uses WebGPU path tracing, 768×768, 256 samples, four interactions, time 0.3s,
seed 0; photon mapping is off. Other images use WebGL2 with recorded host lights.
All capture settings/source/font/image hashes and engine/browser identity are in
public/tutorials/renders.json. Final capture took about 9.56s on native NVIDIA.

## Verification evidence

- npm run check: eight passing Node tests; typecheck/lint pass; 10/10 requirement
  coverage, no orphan tags; production static export passes. Log:
  /tmp/modeler-docs-check-download-fix.log.
- Export validation: 19 HTML pages, 967 local links/assets, 56 byte-exact canonical
  spec/ADR entries; local search index present. No GPU needed for normal builds.
- npm run test:browser: actual Chrome158.0.8127.88 NVIDIA/Pascal, fallback=false;
  plain static server only. Search GLYPHS/VS Code, keyboard, light/dark, 390/1440px
  navigation, all tutorial images, exact displayed/downloaded sources and font
  pass. No page errors, missing assets or external HTTP requests. Log:
  /tmp/modeler-docs-browser-final2.log.
- Native actual-engine reference rendering: /tmp/modeler-docs-tutorial-render-final.log.
  Inspected reference images and desktop/mobile screenshots. Example screenshots:
  /tmp/modeler-docs-home-desktop.png, /tmp/modeler-docs-home-mobile.png,
  /tmp/modeler-docs-fonts-dark.png, /tmp/modeler-docs-fonts-mobile.png.
- Core npm run check: 828 passing tests, 12 optional browser tests skipped;
  type/lint/spec/traceability pass. /tmp/modeler-docs-engine-check.log.
- Independent docs_spec_review approved initial spec, tutorial amendment and final
  conformance. Clarified ADR metadata, API import accuracy and approximate chord.
  Static browser exposed page-prefetch requests on font links; real download
  anchors fixed the cause and the complete check/browser suite passed again.

## Decisions and limits

Official Fumadocs static Next/MDX scaffold; exact dependency lockfile, system fonts,
local search. Sources copied exactly at preparation; catalogue preserves actual
spec and ADR status/date metadata. Sibling core checkout is an authoring/test
input, not a deployed dependency. MODELER_ROOT may override its location.

No embedded live renderer, complete generated API reference or assumed package/
Marketplace publication. The VS Code extension is raster-only; path tracing is
explained for the webapp. Native GPU is required only for explicit image
regeneration. Image hashes detect unrendered edits; pixel identity across GPUs is
not promised. Regenerating images after engine updates is intentional maintenance.

## Run and next action

From this directory: npm run dev, then http://127.0.0.1:3000/docs/tutorials/.
Production preview: npm run check then npm start (127.0.0.1:4173).
README.md covers installation, MODELER_ROOT, browser alternatives and regeneration.

Next owner action: read/run the five tutorials and assess teaching pace/content.
Possible follow-up scope: troubleshooting recipes or opt-in interactive examples.
No current blocker or open specification question. Initial local commit contains
this completed site and assets; generated output, dependencies and source snapshots
are ignored. No remote/push. Core README pointer/scope correction and latest core
handover are separate documentation edits among preexisting core changes and are
not staged or committed in this repository.

## Native H/L maintenance — 2026-11-29

Engine SPEC0320 now replaces native u hue with H hue turns/L signed lightness,
zero identity; explicit material colors/emission unchanged. The webapp uses native
raster shaders and no CPU hue adapter. Studio/legacy lighting remains separate.
The rendering guide describes this and links the exact new canonical spec.

Tutorial sources/settings unchanged; raster reference images regenerated with
native neutral colors and engine identity refreshed. The final material-based
path-traced reference PNG remains byte-identical. Original warm-orange alt text
now says warm-colored to match the actual RGB. Raw manifest/spec links use real
download anchors so Next does not prefetch them as pages (browser caught a404).

Verification: engine native-enabled fullcheck836pass/14optional skips
(/tmp/native-tints-verified-check.log), both native tints witnesses pass, source
conformance approved. Final docs pipeline logs /tmp/native-tints-docs-renders-final.log,
/tmp/native-tints-docs-final-check.log and /tmp/native-tints-docs-final-browser.log.
The core contains existing uncommitted features; these docs updates pin exact build
hashes rather than sourceHEAD. No deployment/publication/push.

Final native-H/L docs verification passes:8tests,10/10DOC requirements, strict
 types/lint/static export;19HTMLpages,971local links/assets,57canonical catalogue
snapshots. Native Chrome158 NVIDIA static browser passes search/themes/mobile and
all tutorial sources/images/font downloads with no page errors, missing assets or
external requests. Final logs above. Tutorial capture settings/source hashes are
unchanged; render manifest records the final engine build. These maintenance
changes are committed locally only.
