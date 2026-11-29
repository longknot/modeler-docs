---
id: SPEC-DOC-0001
title: Initial Modeler v2 Documentation Site
status: Verified
owners: [core]
created: 2026-11-29
updated: 2026-11-29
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
auto-generated complete API reference, deployment/publication, login, analytics,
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
- **DOC-R003** (MUST) Fumadocs search MUST use a generated local static index and
  browser-side querying. Searches for GLYPHS and VS Code MUST find their actual
  guide pages on a plain static file server; no remote search service may be used.
- **DOC-R004** (MUST) Initial content MUST include introduction, quickstart,
  language overview, line/compound profiles, local fonts, VS Code usage, renderer
  capabilities, public API overview and canonical specification reference.
  Content MUST distinguish the engine, webapp and VS Code extension. It MUST NOT
  claim npm publication, Marketplace publication, extension ray tracing/module
  resolution, complex font shaping or unimplemented capabilities. Old profile
  syntax compatibility MUST be explained. Path tracing/photon/glossiness status
  MUST match their current Verified specs.
- **DOC-R005** (MUST) Every fenced mdg example MUST be a complete, deterministic
  v2 program and pass actual parse/lower/evaluate/geometry checks with a fixed
  seed; glyph examples use a supplied synthetic local font fixture in tests.
  Tests MUST reference DOC requirement IDs. API snippets MUST typecheck against
  current public declarations. No external code example CDN dependency.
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
  Engine npm run check MUST pass. No publication or push is authorized.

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
  geometry checks; image/source manifest integrity MUST fail on unrendered changes.
  Actual static-browser tests MUST verify chapter navigation, loaded images and
  downloadable source/font availability. No embedded live renderer is added.

## Grammar and Interface

No DSL or public engine API changes. Use Markdown/MDX plus Fumadocs layouts.
Site local development port3000, static preview port4173 by default. Sibling source
path may be overridden by MODELER_ROOT. Generated public/source/spec/ and
public/source/adr/ retain original filenames and bytes. Node22+ authoring tools.

## Semantics

Guides are curated from Verified specs, source and tests. Render capability matrix
separates WebGL2 raster, WebGPU raster and WebGPU path tracer, and notes that the
VS Code first release offers raster only. No live renderer initializes on page
load. Search works after static export without server query execution.

## IR Mapping

No IR changes. Source/code examples remain plain .mdg and public API calls.

## Errors and Edge Cases

Missing canonical checkout must fail preparation with actionable instructions;
never fabricate source statuses or links. Font guides state that local-font must
be supplied explicitly. Broken internal links/examples must fail checks rather
than be hidden. No deployment host/domain is assumed.

## Acceptance Criteria

```gherkin
Given only the generated out directory and a basic static file server
When a visitor opens a guide and searches GLYPHS
Then the local font guide is returned and navigable without an application server

Given an authored mdg example
When tests compile it using the verified engine
Then geometry is produced deterministically

Given a canonical spec marked Verified
When docs preparation runs
Then its displayed metadata and downloadable Markdown match the original
```

## Test Plan

| Requirement | Tagged verification |
| --- | --- |
| DOC-R001 | test/site.test.mjs + static build inspection |
| DOC-R002 | test/browser.mjs |
| DOC-R003 | test/browser.mjs + test/site.test.mjs |
| DOC-R004 | test/content.test.mjs + independent conformance review |
| DOC-R005 | test/examples.test.mjs + API snippet typecheck |
| DOC-R006 | test/content.test.mjs |
| DOC-R007 | scripts/traceability.mjs + test/site.test.mjs + test/browser.mjs |
| DOC-R008 | test/tutorials.test.mjs + test/browser.mjs |
| DOC-R009 | test/tutorials.test.mjs + scripts/render-tutorials.mjs |
| DOC-R010 | test/tutorials.test.mjs + test/examples.test.mjs + test/browser.mjs |

## Parity Notes

Legacy modeler/ is read-only. No legacy corpus migration. Existing specifications,
engine and editor behavior remain unchanged. Correct obsolete README scope prose
and add a pointer to the new site as part of documentation upkeep.

## Open Questions

None for the initial site. Embedded model previews and full generated API docs
are future additions.

## Changelog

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
