# lawlean-website — agent guide

The whole lawlean website: the original landing, analysis and documentation pages (mkdocs) plus extra pages (Astro), published as one site. The lawlean repo's own docs cover usage and protocols only.

## Content goals
- Professional but enjoyable. It should make readers curious about formal logic and Lean, without looking AI-generated.
- Explain how to read Lean: the target is Lean that machines check and people can read.
- Interactive comparison of one article (개인정보 보호법 제15조 ①②③ with 시행령 제14조의2, hand-written Lean `PIPA_A15_Reading.lean` from lawlean): pointing at, tapping or focusing a word highlights its Lean element everywhere it recurs, and the reverse; a panel explains the element and its relations; words with no Lean counterpart are marked. On the mkdocs page `/interpretation-example/` and on `/showcase/`.
- Embed parts of the viewer (lawlean-viewer) where useful; data comes from lawlean-data. `/showcase/` has the reference panel for 개인정보 보호법 (`src/components/Explorer.astro`, `src/viewer/`), built from a committed excerpt `src/data/viewer-pipa.json` (`npm run sync:viewer -- <lawlean-data checkout>`; analysis only, no statute text).
- Roadmap that shows the whole project, not only the analysis pipeline: the analysis track is the trunk, and tool tracks branch off it with value of their own (Korean legal NLP tools, Lean foundation library, platform/GUI, viewer, open datasets incl. Parquet releases, ML models, precedent verification). Source of truth: `src/data/roadmap.yaml`.

## Stack and design
- The original site is mkdocs-material in `mkdocs/`; keep its pages as they are unless the maintainer asks for a change. Extra pages are Astro (static), English first with Korean pages, hand-written CSS with design tokens. The design and CDN rules here apply to the extra pages; the original pages load Pretendard (and mermaid) from a CDN.
- Editorial design: typography and whitespace carry the page. No gradients, glassmorphism, emoji bullets, stock "AI" illustrations, or hype copy.
- No external fonts/scripts from CDNs; no analytics.

## Rules
- Copy is written fresh. Never paste text from the maintainer's private notes.
- Korean copy: avoid the endings "~남습니다", "~붙습니다"; short plain sentences.
- Report npm package changes. Push only on the maintainer's instruction. Agent docs in English.

## Layout and commands
- `npm ci`, `npm run dev`, `npm run build` (output `dist/`), `npm run preview`. The build needs Python with `mkdocs/requirements.txt` (README, "Documentation").
- Original site: `mkdocs/` (mkdocs-material, en and ko by file suffix): landing `/`, `/analysis/`, `/interpretation-example/`, `/docs/`, and `/ko/...`. `scripts/build-docs.mjs` adds it to `dist/` after Astro. `npm run docs:dev` serves it alone (Astro's dev server serves only the extra pages).
- `mkdocs/snippets/` holds copies of lawlean files that the docs include; do not edit them. Refresh with `npm run sync:snippets -- <lawlean checkout> [ref]`; `SOURCE.json` records the commit.
- Extra pages: `src/pages/` (`/showcase/`, `/lean/`; Korean under `ko/`). Original pages do not link to them.
- Roadmap `/roadmap/` (last top tab of the mkdocs site): data `src/data/roadmap.yaml`; `scripts/roadmap.mjs` checks it and renders the chart and list; mkdocs hook `mkdocs/hooks/roadmap.py` fills `<!-- roadmap -->` in `mkdocs/docs/roadmap.*.md`; client `mkdocs/docs/assets/roadmap.{js,css}`.
- Labels `/docs/labels/`: data `src/data/label-guide.json` with `label-guide.source.json` (commit, sha256), copied by `npm run sync:labels -- <lawlean checkout> [ref]` from `vocab/label_guide.json`; never edit the copy. `scripts/labels.mjs` checks and renders it (`node scripts/labels.mjs --check`); mkdocs hook `mkdocs/hooks/labels.py` fills `<!-- labels -->` in `mkdocs/docs/docs/labels.*.md`; `mkdocs/docs/assets/labels.{js,css}`. Without the data the build fails. Tests use `tests/fixtures/label-guide.fixture.json` (`LABEL_GUIDE=<file>`), which is never published.
- Article 15: data `src/data/interpretation.yaml` (word spans → Lean elements, glosses); renderer and checks `scripts/interpretation.mjs` (statute text must equal the `Source` literals of the Lean snippet, names must exist there; `node scripts/interpretation.mjs --check`); mkdocs hook `mkdocs/hooks/interpretation.py` fills `<!-- ix:compare|vocab|decl … -->` markers; client `mkdocs/docs/assets/interp.js` and `interp.css`, also imported by `src/components/Showcase.astro`. `src/data/fixtures/export/` keeps a lawlean.export/v1 sample (unedited emitter output, needs `Lawlean.Sym` role aliases); no page shows it now.
- Social cards (`og-*.png` in `mkdocs/docs/assets/` and `public/`): `npm run og` (TUI; `-- --plain` renders all). Numbers come from `mkdocs/docs/index.{en,ko}.md`, so rerun it after changing statistics; card text is in `scripts/og-images.mjs`. Needs an installed Chrome, Chromium or Edge.
- Styles: `src/styles/tokens.css` (roles, light/dark) and `site.css`.
- Canonical address: `https://lawlean.isaack.dev/` (Vercel, domain root). Canonical, hreflang and social-card URLs use it on every deploy.
- Base of links and assets (see `scripts/base.mjs`): path of `SITE_URL` if set; else `/` on Vercel; else `/lawlean-website/` (GitHub Pages copy).
- Keep links between pages relative or built with `pageUrl`, so every base works. `vercel.json` keeps trailing slashes for the relative links.
- Sitemap and robots: `scripts/sitemap.mjs` (run by `scripts/build-docs.mjs`; `node scripts/sitemap.mjs --check`) writes one `dist/sitemap.xml` (+ `.gz`) for the Astro and mkdocs pages, en/ko with hreflang and x-default, canonical URLs only, lastmod from git. Redirect stubs, noindex and 404 pages are left out. `public/robots.txt` allows all and names the canonical sitemap. Deploys need full git history for lastmod (`fetch-depth: 0`); otherwise lastmod falls back to the build date.
