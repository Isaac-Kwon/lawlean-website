// SPDX-License-Identifier: Apache-2.0
// Copy the files the docs include (`--8<-- "path"`) from a lawlean checkout.
// Usage: npm run sync:snippets -- [path to lawlean] [git ref]
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const docs = join(root, "mkdocs/docs");
const out = join(root, "mkdocs/snippets");
const lawlean = resolve(process.argv[2] ?? join(root, "../lawlean"));
const ref = process.argv[3] ?? "HEAD";
// The first copy is from 593c557~1, the last commit before lawlean dropped pages.
const git = (...args) => execFileSync("git", ["-C", lawlean, ...args]);

const files = new Set();
for (const name of readdirSync(docs, { recursive: true })) {
  if (!name.endsWith(".md")) continue;
  for (const m of readFileSync(join(docs, name), "utf8").matchAll(/--8<-- "([^"]+)"/g)) files.add(m[1]);
}

// Read everything before touching the old copies, so a bad ref changes nothing.
const commit = git("rev-parse", `${ref}^{commit}`).toString().trim();
const copies = [...files].sort().map((f) => [f, git("show", `${commit}:${f}`)]);

rmSync(out, { recursive: true, force: true });
for (const [f, content] of copies) {
  mkdirSync(dirname(join(out, f)), { recursive: true });
  writeFileSync(join(out, f), content);
}
const record = { repo: "https://github.com/Isaac-Kwon/lawlean", commit, files: copies.map(([f]) => f) };
writeFileSync(join(out, "SOURCE.json"), `${JSON.stringify(record, null, 2)}\n`);
console.log(`${copies.length} files from lawlean ${commit.slice(0, 7)}`);
