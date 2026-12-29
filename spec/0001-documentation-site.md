---
id: SPEC-DOC-0001
title: Initial Modeler v2 Documentation Site
status: Verified
owners: [core]
created: 2026-11-29
updated: 2026-12-30
---

# Initial Modeler v2 Documentation Site

## Summary

A separate modeler-docs Fumadocs/Next.js application, statically exported and
focused on reader-facing guides. Canonical engine specs remain authoritative.

## Motivation

The engine README and implementation notes are difficult to navigate and contain
stale scope descriptions. Provide an accessible entry point for model authors,
webapp users, VS Code users and library integrators without changing engine APIs.

## Goals and Non-goals

Landing page, docs navigation/TOC, local static search, initial accurate guides,
API overview and generated canonical-spec index. No embedded live GPU playground,
auto-generated complete API reference, remote changes during local preparation, login, analytics,
cloud search, remote fonts, AI endpoint or copying legacy model corpus.

## Terminology

Guide = authored MDX explanation. Source snapshot = exact canonical Markdown
copied at build time for read-only access; specs and ADRs remain in modeler-v2.
Authoring requires the sibling engine checkout; published out/ is independent.

## Requirements

- **DOC-R001** (MUST) A separate Fumadocs/Next.js TypeScript project MUST export
  a static out/ directory, including home, documentation routes and404 page.
  Runtime MUST require no Node server, API keys, external font fetch, or telemetry.
  Dependency lockfile and local run/build/preview instructions MUST exist.
- **DOC-R002** (MUST) The site MUST provide readable navigation, table of contents,
  descriptive page metadata, keyboard-accessible links/search/theme controls,
  light/dark themes and layouts without horizontal page overflow at390/1440px.
  The shared wordmark, page titles and home footer MUST use `modeler.js`
  without a version badge. Preserve API identifiers and editor command names.
  Shared navigation MUST expose external links labeled GitHub to
  https://github.com/longknot/modeler and Playground to
  https://playground.modelerjs.org/, on the home and documentation layouts, including
  mobile navigation. These links MUST NOT require external requests until activated.

- **DOC-R003** (MUST) Fumadocs search MUST use a generated local static index and
  browser-side querying. Searches for GLYPHS and VS Code MUST find their actual
  guide pages on a plain static file server; no remote search service may be used.
- **DOC-R004** (MUST) Initial content MUST include introduction, quickstart,
  language overview, line/compound profiles, local fonts, VS Code usage, renderer
  capabilities, public API overview and canonical specification reference.
  Content MUST distinguish the engine, webapp and VS Code extension. It MUST NOT
  assert unverified package or marketplace availability, extension ray tracing/module
  resolution, complex font shaping or unimplemented capabilities. Old profile
  syntax compatibility MUST be explained. Path tracing/photon/glossiness status
  MUST match their current Verified specs.
  The quickstart MUST include the hosted playground and current sibling setup.
  The API guide MUST use the canonical package name and list its public package.json export paths.
  Installation MUST use the unversioned package name and show the latest
  jsDelivr classic script with an offline alternative. The API page MUST
  display the exact modeler.js version used for example validation.
- **DOC-R005** (MUST) Every fenced mdg example MUST be a complete, deterministic
  v2 program and pass actual parse/lower/evaluate/geometry checks with a fixed
  seed; glyph examples use a supplied synthetic local font fixture in tests.
  Tests MUST reference DOC requirement IDs. API snippets MUST typecheck against
  the selected engine's public declarations. Resolve npm latest once per
  build by default. All example checks MUST share that exact distribution,
  independently of catalogue and image versions. Published pages and
  example validation MUST NOT fetch remote scripts at runtime.
- **DOC-R006** (MUST) Build/dev preparation MUST generate a specification/ADR
  catalogue from the canonical sibling modeler-v2 files, preserving IDs, titles,
  status and available dates. Specs use YAML frontmatter; ADRs use heading and
  Status/Date bullets (for example Accepted). Absent dates MUST be null/omitted;
  no invented dates or status normalization. _template.md/TRACEABILITY.md MUST be
  excluded from catalogue entries (raw supporting copies are allowed). The site MUST link to exact read-only Markdown
  snapshots, hash-checked against originals. Draft/Approved/Implemented/Verified
  status MUST remain distinct. Guides MUST link relevant specs through this local
  catalogue or raw source URLs. Authoring requirements and snapshot nature MUST
  be explicit; guides do not replace approval/traceability governance.
- **DOC-R007** (MUST) Verification MUST include a production static build, tagged
  content/example/link checks, exact requirement coverage, and actual browser
  checks of static-only navigation, dark/light modes, mobile layout and search,
  with no page errors/broken same-origin assets/remote network dependencies.
  Engine npm run check MUST pass. Local preparation performs no remote publication
  or push; subsequent owner main pushes/manual workflow runs may publish the
  reviewed artifact under DOC-R013.

- **DOC-R008** (MUST) A five-chapter orbital-badge tutorial MUST progress through
  shape, swept profile, local font, animation and render/export. Each chapter MUST
  explain steps and expected behavior, link the preceding/next chapter (series overview at endpoints), provide
  a complete downloadable .mdg source, and display an expected scene image.
  Displayed complete source MUST come from the downloadable file itself.
- **DOC-R009** (MUST) Expected images MUST be generated from those exact downloads
  using the actual engine with recorded seed/time/backend/capture settings and
  source/font/PNG hashes. A small original synthetic tutorial font MUST be supplied
  for reproducible outlines/geometry of B, Q and space; other local fonts may
  differ, and PNGs need not be bit-identical across GPUs/browsers. Engine identity
  and browser/adapter MUST be recorded alongside settings. Images
  MUST be committed static assets and normal docs builds MUST require no GPU.
  Raster previews use documented host lights; the last image MUST use the actual
  WebGPU path tracer. Material/path-tracing distinctions MUST be explicit.
- **DOC-R010** (MUST) Tutorial downloads MUST pass seeded engine compilation and
  geometry checks. Verify the recorded engine version and distribution hash
  against that exact npm release or an explicitly supplied render build.
  Image/source manifest integrity MUST fail on unrendered changes.
  Actual static-browser tests MUST verify chapter navigation, loaded images and
  downloadable source/font availability. No embedded live renderer is added.

- **DOC-R011** (MUST) Static exports MUST work with an empty base path (root/custom-domain hosting) or /modeler-docs (project Pages hosting), selected at build time by NEXT_PUBLIC_BASE_PATH. Internal navigation, local search requests/results, tutorial images/source/font downloads, favicon and canonical Markdown links MUST remain within the selected mount, without broken same-origin requests. Invalid base paths MUST fail explicitly. Local root behavior and existing content/metadata/example checks MUST be preserved.
- **DOC-R012** (MUST) A GitHub Actions validation job MUST run on main pushes, pull requests and manual runs, check out modeler-docs and its canonical modeler-v2 sibling, install both lockfiles on Node24, check/build the engine and run the complete docs check plus actual static-browser tests on ubuntu-24.04 with explicit software rendering. It MUST build the selected base and upload only out/ after successful validation. Default repository base is / for https://docs.modelerjs.org/. DOCS_BASE_PATH may select /modeler-docs for project hosting. Use a matching release tag (vX.Y.Z then X.Y.Z) for the catalogue when available, otherwise main. A failed tag lookup MUST fail validation. An explicit MODELER_REF MUST select that checkout for both the catalogue and example tests. Routine CI MUST NOT regenerate committed tutorial images or need native GPU hardware.
- **DOC-R013** (MUST) A separate Pages deployment job MUST depend on successful validation and publish only main push/manual runs, using github-pages environment and pages:write/id-token:write permissions confined to that job. PR and non-main manual runs MUST NOT deploy. Actions MUST use Node24-based versions, including the Pages artifact uploader's underlying JavaScript action.
- **DOC-R014** (MUST) README instructions MUST describe sibling checkouts, Node24 local/CI usage, base selection, npm selection, MODELER_REF overrides and independent render verification, Pages Actions enablement and starting a new main workflow run after workflow changes. No remote settings or DNS are changed during preparation.
- **DOC-R015** (MUST) A motion guide series MUST teach timed and indexed sampling,
  splines, inverse poses, component selection, projection and fixed-length connections.
  It MUST include runnable MDG examples of projection and a walking leg with
  reachable joints at the start, quarter turns and end of a full crank revolution.
- **DOC-R016** (MUST) The guides MUST explain rigid and dynamic geometry, a
  parameterized ChatGPT authoring workflow, composition in Kustvind and Hidden Tide
  Pool with direct playground links, and static GLB export from a headless compile
  and a live view. The ChatGPT guide MUST link directly to the modeler.js
  plugin, explain installation and selection, and offer a first prompt before
  the editable example. Readers MUST be able to follow the local examples without
  fetching the gallery, connecting to ChatGPT or loading remote scripts.
- **DOC-R017** (MUST) A searchable Game development section linked from the
  introduction MUST teach Moonhop in six connected lessons covering setup
  and a playable edit, grid placement and named MDG anchors, legal moves
  and scoring, live poses and when to batch a seek, keyboard and pointer
  controls including touch, and repeatable gameplay and performance checks.
- **DOC-R018** (MUST) The first lesson MUST link to the same static Moonhop
  HTML for play and download under both mounts. The file MUST contain editable
  game code and the selected classic engine bundle, work offline, and load
  only on request. No game renderer runs in the guide.
- **DOC-R019** (MUST) Moonhop MUST accept arrow keys, WASD, adjacent pad
  clicks and touch buttons. Block water and ignore movement while moving,
  paused or won. Count each of three stars once on landing, finish on the
  third and reset progress on restart. Surface initialization failures in
  the status area. Idle play MUST schedule no animation frames.
- **DOC-R020** (MUST) The searchable comparison page at /docs/comparison/
  MUST follow the introduction and precede the quickstart. Compare modeler.js,
  Three.js, Babylon.js, Spline, OpenSCAD and Context Free by authoring workflow
  and project fit. Explain rule composition and AI-assisted editing, and how
  to share a static GLB or geometry snapshot with a JavaScript application.
- **DOC-R021** (MUST) Show the same twelve-bead ring in MDG, Three.js and
  Babylon.js. Match centers in the XY plane at radius 1.4 and sphere radius
  0.18. State the host assumptions and exclude rendering and performance
  comparisons. Keep third-party engines out of the documentation runtime.

## Grammar and Interface

No DSL or public engine API changes. Use Markdown/MDX plus Fumadocs layouts.
Site local development port3000, static preview port4173 by default. Sibling source
path may be overridden by MODELER_ROOT. Generated public/source/spec/ and
public/source/adr/ retain original filenames and bytes. Node24 CI/authoring target (.nvmrc), with existing >=22 engine range retained.
NEXT_PUBLIC_BASE_PATH defaults to empty locally; / normalizes to empty, and a
nonempty absolute path such as /modeler-docs may have one trailing slash removed.
Reject protocol/relative paths, empty interior segments, traversal, backslashes,
queries and fragments. Use Next basePath for router links and a shared helper for
plain assets/downloads/static search. Canonical catalogue source URLs remain
base-neutral so on-disk snapshot/hash checks keep their exact byte semantics.

## Semantics

Guides are curated from Verified specs, source and tests. Render capability matrix
separates WebGL2 raster, WebGPU raster and WebGPU path tracer, and notes that the
VS Code first release offers raster only. No live renderer initializes on page
load of a documentation page. The standalone game starts when opened.
Search works after static export without server query execution.

## IR Mapping

No IR changes. Source/code examples remain plain .mdg and public API calls.

## Errors and Edge Cases

Missing canonical checkout must fail preparation with actionable instructions;
never fabricate source statuses or links. Font guides state that local-font must
be supplied explicitly. Broken internal links/examples must fail checks rather
than be hidden. Invalid base-path configuration fails before building. NEXT_PUBLIC_BASE_PATH is
build-time configuration; changing mounts requires a fresh build. No hostname is assumed.

## Acceptance Criteria

```gherkin
Given only the generated out directory and a basic static file server
When a visitor opens a guide and searches GLYPHS
Then the local font guide is returned and navigable without an application server

Given an authored mdg example
When tests compile it using the verified engine
Then geometry is produced deterministically

Given a new npm release with unchanged tutorial sources
When docs validate examples with that release and images with the recorded build
Then the API page shows the tested release and an incorrect render hash still fails

Given a canonical spec marked Verified
When docs preparation runs
Then its displayed metadata and downloadable Markdown match the original

Given a reader starting with no local checkout
When they open the quickstart and integration guide
Then they can find the playground and package imports matching the engine manifest

Given the walking leg program
When the engine samples each quarter of the stated period including both ends
Then every pose compiles and produces nonempty finite geometry and the distinct foot marker changes position

Given the practical guides in the static export
When the reader looks up a gallery model or static export
Then local explanations identify the motion rules and the geometry snapshot APIs

Given the game lessons at either mount
When a reader searches for Moonhop and downloads the playable file
Then the same file runs offline and exposes the editable level

Given the initial pond
When the player tries water, pauses, resumes, revisits a star, collects all three and restarts
Then only legal hops score, the game ends and restart restores the initial state

Given a reader searching for Babylon.js
When the reader opens the comparison page
Then they can choose among six workflows and find the quickstart and export guide

Given the three ring examples
When each is evaluated in its stated host
Then the same twelve sphere centers and radii are produced
```

## Test Plan

| Requirement | Tagged verification |
| --- | --- |
| DOC-R001 | test/site.test.mjs + static build inspection |
| DOC-R002 | test/browser.mjs |
| DOC-R003 | test/browser.mjs + test/site.test.mjs |
| DOC-R004 | test/content.test.mjs, scripts/check-output.mjs, test/browser.mjs + independent conformance review |
| DOC-R005 | test/examples.test.mjs + API snippet typecheck |
| DOC-R006 | test/content.test.mjs |
| DOC-R007 | scripts/traceability.mjs + test/site.test.mjs + test/browser.mjs |
| DOC-R008 | test/tutorials.test.mjs + test/browser.mjs |
| DOC-R009 | test/tutorials.test.mjs + scripts/render-tutorials.mjs |
| DOC-R010 | test/tutorials.test.mjs + test/examples.test.mjs + test/browser.mjs |
| DOC-R011 | test/deployment.test.mjs base selection and link/server checks; scripts/check-output.mjs and test/browser.mjs against root and project exports |
| DOC-R012 | test/deployment.test.mjs parsed CI triggers/checkouts/Node/runner/install/check/browser/artifact/ref settings; local reproduction of both builds |
| DOC-R013 | test/deployment.test.mjs deployment event/ref matrix, dependency, permissions/environment and action-version assertions |
| DOC-R014 | test/deployment.test.mjs setup/documentation evidence; README and HANDOVER verification |
| DOC-R015 | test/examples.test.mjs motion sampling and deterministic MDG checks, test/content.test.mjs motion topics |
| DOC-R016 | test/content.test.mjs practical guides and links, test/examples.test.mjs API examples |
| DOC-R017 | test/game.test.mjs lesson progression, test/browser.mjs search and layout |
| DOC-R018 | test/game.test.mjs bundle identity, test/game-browser.mjs play and offline download |
| DOC-R019 | test/game-browser.mjs input, blocked moves, scoring, pause, win, restart, idle and failed initialization |
| DOC-R020 | test/content.test.mjs order, workflow and links, test/browser.mjs search and layout, website test/site.test.mjs homepage link |
| DOC-R021 | test/examples.test.mjs ring geometry and snippet checks, test/browser.mjs example tabs, independent execution with both external libraries recorded in HANDOVER.md |

## Parity Notes

Legacy modeler/ is read-only. No legacy corpus migration. Existing specifications,
engine and editor behavior remain unchanged. Correct obsolete README scope prose
and add a pointer to the new site as part of documentation upkeep.

## Open Questions

None for the initial site. Embedded model previews and full generated API docs
are future additions.

## Changelog

- 2026-12-30 — Implemented and verified DOC-R020–021 after independent
  conformance review. All 21 requirements passed. Chromium verified search,
  tabs and layout. See HANDOVER.md for the 12- and 24-bead checks.

- 2026-12-30 — Approved DOC-R020–021 after independent and self-review to
  help readers select a tool and compare one small model across three
  authoring environments.

- 2026-12-29 — Verified DOC-R017–019 at both mounts. All 19 tests and
  19 requirements passed along with search, offline gameplay, layout and
  rendering checks in Chromium. See HANDOVER.md for the tested environments.

- 2026-12-29 — Implemented the six Moonhop lessons, the offline HTML build
  and gameplay checks. The browser suite checks the rendered pond before
  exercising the controls. Independent conformance review passed.

- 2026-12-29 — Approved DOC-R017–019 after self-review and independent review.
  Keep the guides static and give readers one playable, editable offline file.

- 2026-12-29 — Verified release selection and API examples with npm 0.5.0,
  historical tutorial provenance with 0.2.2, and both site mounts in Chromium.
  Independent conformance review passed. See HANDOVER.md for the evidence.

- 2026-12-29 — Approved the owner's release-independent docs workflow for
  DOC-R004–005, DOC-R010 and DOC-R012/014. The API label describes the
  checked examples. Preserve exact historical engine, font, source and PNG
  evidence when a different package is selected for the examples. Explicit
  tutorial refreshes use the selected example engine and record its identity.

- 2026-12-29 — Approved DOC-R016 clarification for the owner's plugin link
  and installation walkthrough. Keep the playground route and runnable
  wind wheel available without signing in.

- 2026-12-29 — Approved DOC-R012 and DOC-R014 after the docs.modelerjs.org
  deployment failed DOC-R009 and DOC-R010 on a moving library branch.
  Default to the verified tutorial revision. Keep the provenance checks and
  explicit override for coordinated upgrades.

- 2026-12-29 — Approved after self-review of the owner’s domain migration. DOC-R002 and DOC-R012 use the dedicated playground and documentation domains. Build at the root by default and retain opt-in project hosting.

- 2026-12-29 — Approved DOC-R002 branding amendment at the owner's request.
  Use modeler.js consistently across both layouts and page metadata.

- 2026-12-19 — Proposed DOC-R004 update and DOC-R015–016 for the current
  playground, package, motion and integration guides. Keep publication statements
  evidence-based and preserve local example, image and static export checks.

- 2026-11-29 — Drafted initial scope following owner request to create the site.

- 2026-11-29 — Approved under ADR-0009 after independent docs_spec_review and
  self-review. Clarified ADR metadata and catalogue exclusions; requirements are
  bounded and testable. No runtime engine/API changes.

- 2026-11-29 — Owner requested the recommended tutorial series during initial
  site validation. Added DOC-R008..010 before implementation: five complete steps,
  source-derived displayed code, actual reference renders and reproducibility
  metadata. Independent amendment review requested; no live GPU docs runtime.

- 2026-11-29 — Tutorial amendment Approved under ADR-0009 after independent
  docs_spec_review and self-review; clarified endpoint navigation and image
  provenance/reproduction scope.

- 2026-11-29 — Implemented and Verified after independent initial-site and tutorial
  conformance review by docs_spec_review. Eight tagged tests, 10/10 requirements,
  strict types/lint and production export pass. Static validation covers 19 HTML
  pages, 967 local links/assets and 56 exact source snapshots. Actual native
  Chrome158/NVIDIA static-browser checks pass search, themes, mobile navigation,
  all five tutorial chapters/images/source/font downloads with no page errors,
  missing assets or external requests. Fixed font download anchors to prevent
  Next page-prefetch requests. Engine full check: 828 pass, 12 optional skips.
  Actual-engine reference renders and provenance committed; no deployment/push.

- 2026-11-29 — Native-H/L engine maintenance: rendering guide documents SPEC0320;
  actual raster reference PNGs/provenance regenerated for neutral RGB semantics.
  Raw manifest/spec download anchors prevent page-prefetch404s. Existing8tests,
  10/10DOC coverage, static build/link validation and native static-browser suite
  pass (19HTML,971links/assets,57canonical entries). No new requirements or deploy.

- 2026-12-09 — Proposed owner-requested GitHub CI/Pages preparation before implementation: DOC-R011..014 cover base-aware Next/Fumadocs static routing/assets/search, Node24/Ubuntu24 checked builds, main-only publication and setup docs. Local baseline detects tutorial render engine identity drift; refresh actual engine reference images under existing DOC-R009/010 rather than relaxing provenance checks. Canonical engine specs/ADRs remain read-only inputs.

- 2026-12-09 — Pages amendment approved under ADR-0009 after independent spec review and authoring self-review. Base selection/validation, exact source snapshot semantics, guarded CI/artifact publication and root/project browser checks are observable; reject encoded traversal, verify real prefixed search navigation and separately build both mounts. No remote writes are performed by local preparation.


- 2026-12-09 — Pages amendment Implemented then Verified after independent
  runner_review conformance approval. Node24 root and /modeler-docs builds each
  pass full checks (13 tests, 14/14 requirements, 19 HTML pages, 1,020 local
  links/assets, 106 exact canonical snapshots) and software Chromium static-only
  search/navigation/themes/mobile/tutorial-download checks. Project validation
  exposed raw MDX anchors; shared DocumentLink mapping fixes prefixed downloads.
  Mounted preview redirect preserves queries. Software screenshots use CPU
  compositing with all assertions retained. Actual native rerendering of all five
  tutorials refreshed engine provenance without weakening integrity checks.
  Evidence and owner activation steps are recorded in HANDOVER.md; no remote
  configuration, publication or push performed during local preparation.

- 2026-12-09 — Owner-requested navigation amendment: DOC-R002 adds labeled library
  GitHub and playground links in shared home/docs navigation, including mobile.
  Approved under ADR-0009 after authoring self-review: exact destinations, labels
  and responsive visibility are testable; external links add no build/runtime
  dependency and existing no-external-request browser assertions remain intact.

- 2026-12-09 — Shared external navigation verified: full check passes and actual
  software Chromium confirms exact GitHub/Playground URLs and visible labels in
  desktop home/docs layouts and both mobile menus. Existing browser assertions,
  including no unsolicited external requests, remain passing. Evidence in
  HANDOVER.md; no publication or push.

- 2026-12-19 — Amendment Approved under ADR-0009 after independent docs_review
  approval and authoring self-review. Clarified package export paths and tracking
  the foot independently of the crank. The npm registry confirms 0.2.2. Checks
  use the local engine and preserve static operation and artifact provenance.

- 2026-12-19 — Implemented and Verified after independent conformance review.
  Node 24 root and project checks pass all 16 tests and 16/16 requirements.
  Static Chromium verifies both mounts, Kustvind search, desktop/mobile layouts,
  downloads and walking-leg images. Native capture refreshed the badge and added
  four leg poses. Corrected the rigid badge section and checked the standalone
  HTML script and GLB examples against public declarations. See HANDOVER.md.
