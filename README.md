# lawlean-website

Website of [Lawlean](https://github.com/Isaac-Kwon/lawlean): introduction (Astro) and documentation (mkdocs). Static, English and Korean.

```
python -m venv .venv
.venv/bin/pip install -r mkdocs/requirements.txt   # Windows: .venv\Scripts\pip
npm ci
npm run dev
npm run build   # output in dist/
```

## Documentation

The mkdocs site lives in `mkdocs/` and is published at `/docs/` and `/ko/docs/`. `npm run build` runs `mkdocs build --strict` after Astro, using `$MKDOCS`, else `.venv`, else `mkdocs` on `PATH`. `npm run docs:dev` serves the documentation alone.

The docs include some Lean and prompt files from the lawlean repository. Copies are kept in `mkdocs/snippets/` (source commit in `SOURCE.json`), so no second checkout is needed to build. To refresh them:

```
npm run sync:snippets -- ../lawlean
```

## Deployment

The canonical site is <https://lawlean.isaack.dev/>. Canonical and social-card URLs point there on every build.

| Build | Base of links and assets |
|---|---|
| Vercel (`VERCEL` set) | `/` |
| GitHub Pages copy (default) | `/lawlean-website/` |
| `SITE_URL` set | the path of that URL |
