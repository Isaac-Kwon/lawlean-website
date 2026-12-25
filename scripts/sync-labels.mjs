// SPDX-License-Identifier: Apache-2.0
// Copy the label guide of a lawlean checkout into src/data/ and record where it came from.
// Usage: npm run sync:labels -- <lawlean checkout> [git ref]
// The copy is the file as committed (never the working tree); do not edit it by hand.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DATA, SOURCE, problemsOf, sha256 } from "./labels.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
export const FILE = "vocab/label_guide.json";

/** Writes the copy and its record into `repo`. Checks first, so a broken file changes nothing. */
export function syncLabels({ lawlean, ref = "HEAD", repo = root }) {
  const git = (...args) => execFileSync("git", ["-C", lawlean, ...args], { maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "pipe"] }).toString();
  const commit = git("rev-parse", `${ref}^{commit}`).trim();
  const content = git("show", `${commit}:${FILE}`).replace(/\r\n/g, "\n");
  const data = JSON.parse(content);
  const problems = data.fixture ? ["this is a test fixture"] : problemsOf(data);
  if (problems.length) throw new Error(`sync:labels: ${FILE} at ${commit.slice(0, 7)} cannot be used\n${problems.join("\n")}`);
  mkdirSync(dirname(join(repo, DATA)), { recursive: true });
  writeFileSync(join(repo, DATA), content);
  const record = { repo: "https://github.com/Isaac-Kwon/lawlean", commit, file: FILE, sha256: sha256(content) };
  writeFileSync(join(repo, SOURCE), `${JSON.stringify(record, null, 2)}\n`);
  return { commit, data };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  try {
    const { commit, data } = syncLabels({ lawlean: resolve(process.argv[2] ?? join(root, "../lawlean")), ref: process.argv[3] });
    console.log(`label guide from lawlean ${commit.slice(0, 7)}: ${data.readings.length} readings`);
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
