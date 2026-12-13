// SPDX-License-Identifier: Apache-2.0
// Copy the decision table of the minors' acts model (민법) from a named lawlean run into src/data/civil-minor/,
// and record where it came from (PROVENANCE.json). The copied JSON is never edited: bytes are copied as they are
// and checked against the sha256 that the run itself recorded.
//   node scripts/sync-civil-minor.mjs <run-id | run-directory> [--runs <runs-root>]
// <runs-root> defaults to $LAWLEAN_RUNS, else the first `out/runs` found in a parent directory.
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const FILES = ["table.json", "facts.json", "articles.json"];
const here = dirname(fileURLToPath(import.meta.url));
const OUT = join(here, "..", "src", "data", "civil-minor");
// The corpus pin of the project for this law (all other pins are irrelevant to this page).
const PIN = { corpus: "legalize-kr", law: "민법", promulgated: "2026-03-17" };

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

function findRuns() {
  if (process.env.LAWLEAN_RUNS) return process.env.LAWLEAN_RUNS;
  for (let d = resolve(here, ".."); dirname(d) !== d; d = dirname(d)) {
    const p = join(d, "out", "runs");
    if (existsSync(p)) return p;
  }
  throw new Error("no out/runs found; pass --runs <dir>");
}

function main(argv) {
  const args = argv.slice();
  const i = args.indexOf("--runs");
  const runsRoot = i >= 0 ? args.splice(i, 2)[1] : null;
  const [name] = args;
  if (!name) throw new Error("usage: sync-civil-minor.mjs <run-id | run-directory> [--runs <runs-root>]");
  const runDir = existsSync(join(name, "manifest.json")) ? resolve(name) : join(runsRoot ?? findRuns(), name);
  const run = JSON.parse(readFileSync(join(runDir, "manifest.json"), "utf8"));
  const toolDir = join(runDir, "tool");
  const toolManifest = JSON.parse(readFileSync(join(toolDir, "manifest.json"), "utf8"));
  if (run.status !== "succeeded") throw new Error(`run ${run.run_id} did not succeed`);

  mkdirSync(OUT, { recursive: true });
  const files = {};
  for (const f of FILES) {
    const buf = readFileSync(join(toolDir, f));
    const sum = sha256(buf);
    const declared = toolManifest.outputs.find((o) => o.file === f)?.sha256;
    if (declared !== sum) throw new Error(`${f}: sha256 differs from the run manifest`);
    copyFileSync(join(toolDir, f), join(OUT, f));
    files[f] = { sha256: sum, bytes: statSync(join(toolDir, f)).size };
  }
  const pin = run.corpus.pins.find((p) => p.name === PIN.corpus);
  if (!pin) throw new Error(`run has no ${PIN.corpus} pin`);
  const provenance = {
    schema: "lawlean.website.civil-minor-provenance/v1",
    run_id: run.run_id,
    stage: run.stage.id,
    created_at: run.created_at,
    lawlean_commit: run.code.commit,
    lawlean_dirty: run.code.dirty,
    corpus: { name: pin.name, commit: pin.commit, lock_sha256: run.corpus.lock_sha256 },
    law: PIN.law,
    promulgated: PIN.promulgated,
    model_sources: toolManifest.inputs.filter((x) => x.file.endsWith(".lean")),
    files,
  };
  writeFileSync(join(OUT, "PROVENANCE.json"), JSON.stringify(provenance, null, 2) + "\n");
  console.log(`copied ${FILES.join(", ")} from ${run.run_id} into ${OUT}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); } catch (e) { console.error(`sync-civil-minor: ${e.message}`); process.exit(1); }
}
