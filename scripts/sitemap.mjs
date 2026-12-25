// SPDX-License-Identifier: Apache-2.0
// One sitemap for the combined site (Astro pages and mkdocs pages), written to dist/ after both are built.
//   node scripts/sitemap.mjs           write dist/sitemap.xml and dist/sitemap.xml.gz
//   node scripts/sitemap.mjs --check   verify the written sitemap against dist/ (also run by the build)
//
// Public page = an HTML file in dist/ that is not the 404 page, not a redirect stub (title "Moved") and not noindex.
// Every page is listed with the canonical address (CANONICAL, never the GitHub Pages base), the trailing slash the
// site uses, hreflang alternates en/ko/x-default (x-default = en) and a lastmod taken from git.
// changefreq and priority are left out: search engines ignore them.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { CANONICAL } from "./base.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));

// ---- which pages are public -------------------------------------------------

/** Why an HTML file is not listed, or null if it is a public page. */
export function excludedReason(relPath, html) {
  if (relPath === "404.html" || relPath.endsWith("/404.html")) return "404 page";
  if (/<title>\s*Moved\s*<\/title>/i.test(html)) return "redirect stub";
  const robots = /<meta[^>]+name=["']robots["'][^>]*>/gi;
  for (const m of html.matchAll(robots)) if (/noindex/i.test(m[0])) return "noindex";
  return null;
}

/** All public pages under dist: [{ path: "ko/roadmap/", lang, key }]. `key` is the path without the language prefix. */
export function collectPages(dist) {
  const pages = [];
  const skipped = [];
  const files = readdirSync(dist, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith(".html"))
    .map((e) => relative(dist, join(e.parentPath, e.name)).replaceAll("\\", "/"))
    .sort();
  for (const file of files) {
    const reason = excludedReason(file, readFileSync(join(dist, file), "utf8"));
    if (reason) { skipped.push({ file, reason }); continue; }
    const path = file === "index.html" ? "" : file.endsWith("/index.html") ? file.slice(0, -"index.html".length) : file;
    const lang = path === "ko/" || path.startsWith("ko/") ? "ko" : "en";
    pages.push({ path, lang, key: lang === "ko" ? path.slice(3) : path });
  }
  return { pages, skipped };
}

export const urlOf = (path) => new URL(encodeURI(path), CANONICAL).href;

// ---- lastmod from git -------------------------------------------------------

// Extra sources a page is built from, besides its own page file. Paths are relative to the repository root.
const EXTRA = {
  "showcase/": ["src/components/Showcase.astro", "src/components/Explorer.astro", "src/data/viewer-pipa.json", "src/data/interpretation.yaml"],
  "lean/": ["src/components/LeanGuide.astro"],
  "self-check/": ["src/components/CivilCheck.astro", "src/data/civil-minor", "src/lib/civil-copy.mjs", "src/lib/civil-page.mjs"],
  "roadmap/": ["src/data/roadmap.yaml"],
  "docs/labels/": ["src/data/label-guide.json"],
  "interpretation-example/": ["src/data/interpretation.yaml"],
};

/** Source files (existing ones) behind a page. */
export function sourcesOf({ lang, key }, repo = root) {
  const found = [];
  const add = (p) => { if (existsSync(join(repo, p))) found.push(p); };
  const astro = `src/pages/${lang === "ko" ? "ko/" : ""}${key}index.astro`;
  add(astro);
  if (key === "") add(`mkdocs/docs/index.${lang}.md`);
  else if (key.endsWith("/")) {
    const dir = key.slice(0, -1);
    add(`mkdocs/docs/${dir}.${lang}.md`);
    add(`mkdocs/docs/${dir}/index.${lang}.md`);
  }
  for (const p of EXTRA[key] ?? []) add(p);
  return found;
}

function git(args, cwd) {
  return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
}

/** Prepares git for date lookups: true if history is complete enough. Tries to deepen a shallow clone once. */
export function gitReady(cwd = root) {
  try {
    if (git(["rev-parse", "--is-inside-work-tree"], cwd) !== "true") return false;
    if (git(["rev-parse", "--is-shallow-repository"], cwd) === "true") {
      try { git(["fetch", "--quiet", "--unshallow"], cwd); } catch { /* no remote or no network */ }
      if (git(["rev-parse", "--is-shallow-repository"], cwd) === "true") return false;
    }
    return true;
  } catch {
    return false;
  }
}

/** YYYY-MM-DD of the last commit touching any of the files, or null. */
export function gitDate(files, cwd = root) {
  if (!files.length) return null;
  try {
    const iso = git(["log", "-1", "--format=%cI", "--", ...files], cwd);
    return /^\d{4}-\d{2}-\d{2}/.test(iso) ? iso.slice(0, 10) : null;
  } catch {
    return null;
  }
}

// ---- the sitemap ------------------------------------------------------------

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Sitemap XML. `lastmodOf(page)` gives a date string. Pages without a partner in the other language get no alternates. */
export function renderSitemap(pages, lastmodOf) {
  const byKey = new Map();
  for (const p of pages) byKey.set(`${p.lang}:${p.key}`, p);
  const sorted = [...pages].sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : a.lang < b.lang ? -1 : 1));
  const out = ['<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'];
  for (const p of sorted) {
    const en = byKey.get(`en:${p.key}`), ko = byKey.get(`ko:${p.key}`);
    out.push("  <url>", `    <loc>${esc(urlOf(p.path))}</loc>`, `    <lastmod>${lastmodOf(p)}</lastmod>`);
    if (en && ko) {
      const link = (hl, q) => `    <xhtml:link rel="alternate" hreflang="${hl}" href="${esc(urlOf(q.path))}"/>`;
      out.push(link("en", en), link("ko", ko), link("x-default", en));
    }
    out.push("  </url>");
  }
  out.push("</urlset>", "");
  return out.join("\n");
}

/** Writes dist/sitemap.xml and .gz. Returns a summary. */
export function writeSitemap({ dist, repo = root, now = new Date() } = {}) {
  const { pages, skipped } = collectPages(dist);
  const today = now.toISOString().slice(0, 10);
  const ready = gitReady(repo);
  if (!ready) console.warn("sitemap: git history unavailable or shallow; lastmod falls back to the build date");
  let fromGit = 0;
  const lastmodOf = (p) => {
    const d = ready ? gitDate(sourcesOf(p, repo), repo) : null;
    if (d) fromGit++;
    return d ?? today;
  };
  const xml = renderSitemap(pages, lastmodOf);
  writeFileSync(join(dist, "sitemap.xml"), xml);
  writeFileSync(join(dist, "sitemap.xml.gz"), gzipSync(xml));
  return { pages, skipped, fromGit };
}

// ---- verification -----------------------------------------------------------

/** Problems of dist/sitemap.xml against the pages in dist (empty list = fine). */
export function checkSitemap(dist) {
  const problems = [];
  const xmlPath = join(dist, "sitemap.xml");
  if (!existsSync(xmlPath)) return [`${xmlPath} is missing`];
  const xml = readFileSync(xmlPath, "utf8");
  if (!/^<\?xml [^>]*\?>\s*<urlset [^>]*>[\s\S]*<\/urlset>\s*$/.test(xml)) problems.push("not a well-formed urlset");
  const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
  if (xml.split("<url>").length - 1 !== entries.length || xml.split("</url>").length - 1 !== entries.length) problems.push("unbalanced <url> elements");
  const unesc = (s) => s.replace(/&quot;/g, '"').replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&amp;/g, "&");
  const listed = new Map();
  for (const e of entries) {
    const loc = /<loc>([^<]*)<\/loc>/.exec(e)?.[1];
    if (!loc) { problems.push("url without loc"); continue; }
    const url = unesc(loc);
    if (listed.has(url)) problems.push(`duplicate ${url}`);
    if (!url.startsWith(CANONICAL)) problems.push(`not canonical: ${url}`);
    if (/lawlean-website|github\.io/.test(url)) problems.push(`GitHub Pages address: ${url}`);
    const lastmod = /<lastmod>([^<]*)<\/lastmod>/.exec(e)?.[1];
    if (!lastmod || !/^\d{4}-\d{2}-\d{2}$/.test(lastmod) || Number.isNaN(Date.parse(lastmod))) problems.push(`bad lastmod for ${url}`);
    const alts = new Map([...e.matchAll(/<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]*)"\/>/g)].map((m) => [m[1], unesc(m[2])]));
    listed.set(url, alts);
  }
  const { pages, skipped } = collectPages(dist);
  const want = new Map(pages.map((p) => [urlOf(p.path), p]));
  for (const url of want.keys()) if (!listed.has(url)) problems.push(`missing from sitemap: ${url}`);
  for (const url of listed.keys()) if (!want.has(url)) problems.push(`listed but not a public page: ${url}`);
  for (const s of skipped) {
    const p = s.file === "index.html" ? "" : s.file.replace(/index\.html$/, "");
    if (listed.has(urlOf(p))) problems.push(`excluded (${s.reason}) but listed: ${urlOf(p)}`);
  }
  const keys = new Set(pages.map((p) => `${p.lang}:${p.key}`));
  for (const p of pages) {
    const other = p.lang === "en" ? "ko" : "en";
    const paired = keys.has(`${other}:${p.key}`);
    const alts = listed.get(urlOf(p.path));
    if (!alts) continue;
    if (!paired) { if (alts.size) problems.push(`alternates without a partner page: ${urlOf(p.path)}`); continue; }
    const en = urlOf(p.key), ko = urlOf(`ko/${p.key}`);
    if (alts.get("en") !== en || alts.get("ko") !== ko || alts.get("x-default") !== en) problems.push(`hreflang set wrong for ${urlOf(p.path)}`);
  }
  // A page that exists in one language only is worth a look: the language switcher would lead nowhere.
  for (const p of pages) {
    if (!keys.has(`${p.lang === "en" ? "ko" : "en"}:${p.key}`)) problems.push(`no ${p.lang === "en" ? "ko" : "en"} counterpart: ${urlOf(p.path)}`);
  }
  return problems;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const dist = join(root, "dist");
  if (!process.argv.includes("--check")) {
    const { pages, skipped, fromGit } = writeSitemap({ dist });
    console.log(`sitemap: ${pages.length} URLs (${fromGit} lastmod from git), ${skipped.length} excluded`);
  }
  const problems = checkSitemap(dist);
  if (problems.length) {
    console.error(problems.map((p) => `sitemap: ${p}`).join("\n"));
    process.exit(1);
  }
  console.log("sitemap: ok");
}
