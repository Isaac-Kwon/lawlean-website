<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/lawlean-logo-horizontal-dark.svg">
    <img src="public/brand/lawlean-logo-horizontal.svg" alt="Lawlean" width="300">
  </picture>
</p>

# lawlean-website

Website of [Lawlean](https://github.com/Isaac-Kwon/lawlean): the landing, analysis and documentation pages (mkdocs) and extra pages on one provision and reading Lean (Astro). Static, English and Korean.

```
python -m venv .venv
.venv/bin/pip install -r mkdocs/requirements.txt   # Windows: .venv\Scripts\pip
npm ci
npm run dev
npm run build   # output in dist/
```

## mkdocs site

The landing, analysis and documentation pages live in `mkdocs/`. `npm run build` runs `mkdocs build --strict` after Astro, using `$MKDOCS`, else `.venv`, else `mkdocs` on `PATH`. `npm run docs:dev` serves them alone.

The docs include some Lean and prompt files from the lawlean repository. Copies are kept in `mkdocs/snippets/` (source commit in `SOURCE.json`), so no second checkout is needed to build. To refresh them:

```
npm run sync:snippets -- ../lawlean
```

## Viewer excerpt

`/showcase/` includes the reference panel of the viewer for one statute. It is built from `src/data/viewer-pipa.json`, an excerpt of lawlean-data (ids, references and term names, no statute text; CC BY-NC-SA 4.0), so the site needs neither lawlean-data nor the viewer to be online. To refresh it:

```
npm run sync:viewer -- ../lawlean-data
```

## Deployment

The canonical site is <https://lawlean.isaack.dev/>. Canonical and social-card URLs point there on every build.

| Build | Base of links and assets |
|---|---|
| Vercel (`VERCEL` set) | `/` |
| GitHub Pages copy (default) | `/lawlean-website/` |
| `SITE_URL` set | the path of that URL |

## License

Code is under the Apache License 2.0 (see [LICENSE](LICENSE) and [NOTICE](NOTICE)); every hand-written source file carries an `SPDX-License-Identifier` line, checked by `node scripts/spdx.mjs --check` (part of `npm run test:unit`). Page content and data are licensed as stated in the site itself. Third-party components keep their own licenses ([THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)).
