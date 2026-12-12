# lawlean-website — agent guide

The whole lawlean website: landing and introduction (Astro) and the documentation (mkdocs), published as one site. The lawlean repo's own docs cover usage and protocols only.

## Content goals
- Professional but enjoyable. It should make readers curious about formal logic and Lean, without looking AI-generated.
- Explain how to read Lean: the target is Lean that machines check and people can read.
- Interactive showcase of one provision (개인정보 보호법 제15조제1항, `L011357.A15.P1`): full article text; click a part to jump to its Lean; expand "각 호의 어느 하나" into each 호; hover a disjunct to see its source text and Lean.
- Embed parts of the viewer (lawlean-viewer) where useful; data comes from lawlean-data.
- Roadmap that shows the whole project, not only the analysis pipeline: the analysis track is the trunk, and tool tracks branch off it with value of their own (Korean legal NLP tools, Lean foundation library, platform/GUI, viewer, open datasets incl. Parquet releases, ML models, precedent verification). Source of truth: `src/data/roadmap.yaml`.

## Stack and design
- Astro (static), English first with Korean pages. Hand-written CSS with design tokens.
- Editorial design: typography and whitespace carry the page. No gradients, glassmorphism, emoji bullets, stock "AI" illustrations, or hype copy.
- No external fonts/scripts from CDNs; no analytics.

## Rules
- Copy is written fresh. Never paste text from the maintainer's private notes.
- Korean copy: avoid the endings "~남습니다", "~붙습니다"; short plain sentences.
- Report npm package changes. Push only on the maintainer's instruction. Agent docs in English.

## Layout and commands
- `npm ci`, `npm run dev`, `npm run build` (output `dist/`), `npm run preview`. The build needs Python with `mkdocs/requirements.txt` (README, "Documentation").
- Documentation: `mkdocs/` (mkdocs-material, en and ko by file suffix), served at `/docs/` and `/ko/docs/`; `scripts/build-docs.mjs` adds it to `dist/` after Astro, and Astro files win over mkdocs files of the same path. `npm run docs:dev` serves the docs alone (the dev server of Astro does not).
- `mkdocs/snippets/` holds copies of lawlean files that the docs include; do not edit them. Refresh with `npm run sync:snippets -- <lawlean checkout> [ref]`; `SOURCE.json` records the commit.
- Pages: `src/pages/` (English at the root, Korean under `ko/`). Page bodies are HTML fragments in `src/fragments/<lang>/`; `%DOCS%` expands to the docs URL of that language (`src/site.ts`).
- Interactive provision: `src/components/Showcase.astro`; phrase-to-Lean links in `src/data/showcase.ts`; data in `src/data/fixtures/export/` (lawlean.export/v1 layout; the Lean files are unedited emitter output and need `Lawlean.Sym` with its role aliases). `src/data/consent.lean` is the hand-written proof shown on the Lean page.
- Styles: `src/styles/tokens.css` (roles, light/dark) and `site.css`.
- Canonical address: `https://lawlean.isaack.dev/` (Vercel, domain root). Canonical, hreflang and social-card URLs use it on every deploy.
- Base of links and assets (see `scripts/base.mjs`): path of `SITE_URL` if set; else `/` on Vercel; else `/lawlean-website/` (GitHub Pages copy).
- Keep links between pages relative or built with `pageUrl`, so every base works. `vercel.json` keeps trailing slashes for the relative links.
