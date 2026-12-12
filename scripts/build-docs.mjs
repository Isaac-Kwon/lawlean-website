// Build the mkdocs documentation and add it to the Astro output in dist/.
// Run after `astro build`. Publishes /docs/ and /ko/docs/.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { CANONICAL, base } from "./base.mjs";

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
  console.error(`Cannot run ${mkdocs}: ${run.error.message}\nSee README.md, "Documentation".`);
}
if (run.status !== 0) process.exit(run.status ?? 1);

// Files that Astro wrote win (the landing pages, /analysis/, /lean/, /roadmap/).
const added = readdirSync(site, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile())
  .map((e) => relative(site, join(e.parentPath, e.name)))
  .filter((p) => !existsSync(join(dist, p)));
cpSync(site, dist, { recursive: true, force: false });

if (served !== CANONICAL) {
  for (const p of added.filter((p) => /\.(html|xml)$/.test(p))) {
    const file = join(dist, p);
    const text = readFileSync(file, "utf8").replaceAll(served, CANONICAL);
    writeFileSync(file, text);
    if (p === "sitemap.xml") writeFileSync(`${file}.gz`, gzipSync(text));
  }
}
console.log(`docs: added ${added.length} files to dist/ (base ${base})`);
