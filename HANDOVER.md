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
