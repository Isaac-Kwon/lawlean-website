// SPDX-License-Identifier: Apache-2.0
// Copy the label guide of a lawlean checkout into src/data/ and record where it came from.
// Usage: npm run sync:labels -- <lawlean checkout> [git ref]
// The copy is the file as committed (never the working tree); do not edit it by hand.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DATA, SOURCE, problemsOf, sha256 } from "./labels.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const lawlean = resolve(process.argv[2] ?? join(root, "../lawlean"));
const ref = process.argv[3] ?? "HEAD";
const file = "vocab/label_guide.json";
const git = (...args) => execFileSync("git", ["-C", lawlean, ...args], { maxBuffer: 1 << 26 }).toString();

const commit = git("rev-parse", `${ref}^{commit}`).trim();
const content = git("show", `${commit}:${file}`).replace(/\r\n/g, "\n");
// Check before writing, so a broken file changes nothing.
const data = JSON.parse(content);
const problems = data.fixture ? ["this is a test fixture"] : problemsOf(data);
if (problems.length) {
  console.error(`sync:labels: ${file} at ${commit.slice(0, 7)} cannot be used\n${problems.join("\n")}`);
  process.exit(1);
}
writeFileSync(join(root, DATA), content);
const record = { repo: "https://github.com/Isaac-Kwon/lawlean", commit, file, sha256: sha256(content) };
writeFileSync(join(root, SOURCE), `${JSON.stringify(record, null, 2)}\n`);
console.log(`label guide from lawlean ${commit.slice(0, 7)}: ${data.readings.length} readings`);
