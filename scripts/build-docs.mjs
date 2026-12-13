// SPDX-License-Identifier: Apache-2.0
// Build the mkdocs site (landing, analysis, docs) and add it to the Astro
// output in dist/. Run after `astro build`, which writes only the extra pages.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { CANONICAL, base } from "./base.mjs";
import { checkSitemap, writeSitemap } from "./sitemap.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const src = join(root, "mkdocs");
const site = join(src, "site");
const dist = join(root, "dist");

// MKDOCS, then a .venv in the repository root, then PATH.
const mkdocs =
  process.env.MKDOCS ??
  [".venv/bin/mkdocs", ".venv/Scripts/mkdocs.exe"].map((p) => join(root, p)).find(existsSync) ??
  "mkdocs";

// mkdocs needs the path it is served from (language switcher, 404 page), so it
// gets that as site_url; full URLs are then moved to the canonical address.
const served = new URL(base, CANONICAL).href;
const run = spawnSync(mkdocs, ["build", "--strict"], {
  cwd: src,
  stdio: "inherit",
  env: { ...process.env, SITE_URL: served, PYTHONUTF8: "1" },
});
if (run.error) {
  console.error(`Cannot run ${mkdocs}: ${run.error.message}\nSee README.md, "mkdocs site".`);
}
if (run.status !== 0) process.exit(run.status ?? 1);

// Where both wrote a path, Astro wins. That may only hide a redirect stub
// (/lean/), never a page of the original site.
const added = readdirSync(site, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile())
  .map((e) => relative(site, join(e.parentPath, e.name)))
  .filter((p) => !existsSync(join(dist, p)));
for (const p of readdirSync(site, { recursive: true }).map(String)) {
  if (p.endsWith(".html") && existsSync(join(dist, p)) && !readFileSync(join(site, p), "utf8").includes("<title>Moved</title>")) {
    console.error(`docs: ${p} is written by both Astro and mkdocs`);
    process.exit(1);
  }
}
cpSync(site, dist, { recursive: true, force: false });

if (served !== CANONICAL) {
  for (const p of added.filter((p) => /\.(html|xml)$/.test(p))) {
    const file = join(dist, p);
    const text = readFileSync(file, "utf8").replaceAll(served, CANONICAL);
    writeFileSync(file, text);
  }
}
// mkdocs' own sitemap lists only its pages; replace it with one for the whole site (Astro pages included).
const map = writeSitemap({ dist });
const problems = checkSitemap(dist);
if (problems.length) {
  console.error(problems.map((p) => `sitemap: ${p}`).join("\n"));
  process.exit(1);
}
console.log(`sitemap: ${map.pages.length} URLs (${map.fromGit} lastmod from git), ${map.skipped.length} excluded`);
console.log(`docs: added ${added.length} files to dist/ (base ${base})`);
