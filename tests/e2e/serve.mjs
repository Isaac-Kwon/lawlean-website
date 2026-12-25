// SPDX-License-Identifier: Apache-2.0
// Build the Astro pages for the e2e run (site at the server root) and serve them on the given port.
import { spawnSync } from "node:child_process";
import { cpSync, createReadStream, existsSync, mkdtempSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";

const port = Number(process.argv[2] ?? 4331);
const out = resolve(".e2e-dist");
const build = spawnSync(process.execPath, ["node_modules/astro/bin/astro.mjs", "build", "--outDir", out], {
  stdio: "inherit", env: { ...process.env, SITE_URL: `http://127.0.0.1:${port}/` },
});
if (build.status !== 0) process.exit(build.status ?? 1);

// The mkdocs pages (landing, analysis, docs, roadmap) are added when mkdocs is installed (MKDOCS, .venv or PATH);
// without it only the Astro pages are served and the specs that need the mkdocs pages skip themselves.
const mkdocs = process.env.MKDOCS ?? [".venv/bin/mkdocs", ".venv/Scripts/mkdocs.exe"].find(existsSync) ?? "mkdocs";
const mkOut = mkdtempSync(join(tmpdir(), "lawlean-mkdocs-"));
// Until the label guide is synced, the test build (never the published one) reads the fixture.
const labels = existsSync("src/data/label-guide.json") ? {} : { LABEL_GUIDE: "tests/fixtures/label-guide.fixture.json" };
const mk = spawnSync(mkdocs, ["build", "-q", "-d", mkOut], {
  cwd: resolve("mkdocs"), stdio: "inherit", env: { ...process.env, ...labels, SITE_URL: `http://127.0.0.1:${port}/`, PYTHONUTF8: "1", NO_MKDOCS_2_WARNING: "1" },
});
if (mk.status === 0) cpSync(mkOut, out, { recursive: true, force: false });
else console.warn("mkdocs not available or failed; serving the Astro pages only");

const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml",
  ".png": "image/png", ".json": "application/json", ".woff2": "font/woff2" };
createServer((req, res) => {
  let p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  let f = join(out, p);
  if (!f.startsWith(out)) { res.writeHead(403).end(); return; }
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, "index.html");
  if (!existsSync(f)) { res.writeHead(404).end("not found"); return; }
  res.writeHead(200, { "content-type": types[extname(f)] ?? "application/octet-stream" });
  createReadStream(f).pipe(res);
}).listen(port, "127.0.0.1");
