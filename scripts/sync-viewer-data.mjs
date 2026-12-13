// SPDX-License-Identifier: Apache-2.0
// Copy the reference data of one statute from a lawlean-data checkout into src/data/viewer-pipa.json.
// Usage: npm run sync:viewer -- ../lawlean-data
// lawlean-data holds analysis only (unit ids, references, term names), never statute text.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const LAW = "L011357"; // 개인정보 보호법
const from = resolve(process.argv[2] ?? "../lawlean-data");
const read = (p) => readFileSync(join(from, p), "utf8");
const json = (p) => JSON.parse(read(p));
const jsonl = (p) => read(p).split("\n").filter(Boolean).map((l) => JSON.parse(l));
const tsv = (p) => {
  const [head, ...rows] = read(p).split("\n").filter(Boolean).map((l) => l.split("\t"));
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
};
const local = (uid) => (uid.startsWith(`${LAW}.`) ? uid.slice(LAW.length + 1) : uid);

const manifest = json("export.json");
const meta = json(`laws/${LAW}/meta.json`);
const units = meta.files.units.flatMap(jsonl).map((u) => local(u.uid));
const refs = meta.files.refs_out.flatMap(jsonl).map((r) =>
  [local(r.src), r.dst ? local(r.dst) : null, r.kind, ...(r.to ? [r.to] : [])]);
const terms = {};
for (const file of manifest.indexes.term_uses.filter((f) => f.includes(LAW)))
  for (const { term, src } of tsv(file)) (terms[term] ??= new Set()).add(local(src));

const cited = new Set(refs.map(([, dst]) => dst?.split(".")[0]));
const laws = Object.fromEntries(manifest.indexes.laws.flatMap(tsv)
  .filter((l) => cited.has(l.law_uid)).map((l) => [l.law_uid, l.title]));
// The Enforcement Decree is the law this Act delegates to; only its citation count is published.
const decree = manifest.indexes.edges_summary.flatMap(tsv)
  .find((e) => e.dst_law === LAW && e.src_law === "L011468" && e.kind === "ref");

const out = {
  source: {
    data: execFileSync("git", ["-C", from, "rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
    exporter: manifest.exporter.commit,
    corpusTag: manifest.corpus_pins.find((p) => p.name === meta.source.corpus).tag,
    license: "CC BY-NC-SA 4.0",
  },
  law: { title: meta.title, promulgated: meta.promulgated, effective: meta.effective },
  decreeCites: Number(decree?.count ?? 0),
  articles: units.filter((u) => !u.includes(".")),
  laws,
  refs,
  terms: Object.fromEntries(Object.entries(terms).map(([t, s]) => [t, [...s]])),
};
const target = fileURLToPath(new URL("../src/data/viewer-pipa.json", import.meta.url));
writeFileSync(target, `${JSON.stringify(out)}\n`);
console.log(`viewer data: ${out.articles.length} articles, ${refs.length} references`);
