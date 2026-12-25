// SPDX-License-Identifier: Apache-2.0
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DATA, load, marked, problemsOf, render, resolveId, sha256 } from "../../scripts/labels.mjs";
import { syncLabels } from "../../scripts/sync-labels.mjs";

const FIXTURE = "tests/fixtures/label-guide.fixture.json";
const fixture = () => JSON.parse(readFileSync(new URL("../fixtures/label-guide.fixture.json", import.meta.url), "utf8"));
const temp = (t) => {
  const dir = mkdtempSync(join(tmpdir(), "labels-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
};

test("the fixture is marked as one and passes the checks", () => {
  assert.equal(fixture().fixture, true);
  assert.deepEqual(problemsOf(fixture()), []);
});

test("broken data is reported", () => {
  const d = fixture();
  d.readings[1].not_applies[0].instead = "nowhere";
  d.readings[1].applies[0].mark = "없는 말";
  d.paths[0].steps[1].yes = "nothing";
  d.codebooks[0].labels[0].confused_with = ["hs2-cannot/missing"];
  delete d.readings[0].meaning.ko;
  const out = problemsOf(d).join("\n");
  for (const part of ['unknown label "nowhere"', "is not in the quote", "unknown reading nothing", "hs2-cannot/missing", "missing ko text"]) assert.ok(out.includes(part), part);
  assert.match(problemsOf({ schema: "other" })[0], /schema must be/);
});

test("ids: codebook/label, bare ids and readings", () => {
  const d = fixture();
  assert.equal(resolveId(d, "no_power").anchor, "no_power");
  assert.equal(resolveId(d, "hs2-cannot/no_power").anchor, "hs2-cannot/no_power");
  assert.equal(resolveId(d, "no_power", "hs2-cannot").anchor, "hs2-cannot/no_power");
  assert.equal(resolveId(d, "prohibition", "hs2-cannot").anchor, "prohibition");
  assert.equal(resolveId(d, "numeric_ceiling").anchor, "hs2c-other/numeric_ceiling");
  assert.equal(resolveId(d, "hs2c-other/nothing"), null);
});

test("the marked ending is the last one in the quote, and text is escaped", () => {
  assert.equal(marked("할 수 없다 <b> 할 수 없다.", "할 수 없다"), "할 수 없다 &lt;b&gt; <mark>할 수 없다</mark>.");
});

for (const lang of ["en", "ko"]) {
  test(`${lang}: every label has one anchor and every link leads to one`, () => {
    const d = fixture();
    const out = render(d, lang);
    const ids = [...out.matchAll(/\{#([^}]+)\}| id="([^"]+)"/g)].map((m) => m[1] ?? m[2]);
    assert.equal(new Set(ids).size, ids.length);
    for (const r of d.readings) assert.ok(ids.includes(r.id), r.id);
    for (const b of d.codebooks) for (const l of b.labels) assert.ok(ids.includes(l.id), l.id);
    const links = [...out.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
    assert.ok(links.includes("hs2c-other/not_other:prohibition"));
    for (const l of links) assert.ok(ids.includes(l), l);
    // decision paths first, then the table, the readings, the finer labels, the notes
    const at = ["{#paths}", "{#overview}", "{#readings}", "{#finer}", "{#notes}"].map((a) => out.indexOf(a));
    assert.ok(at.every((v, i) => v >= 0 && (i === 0 || v > at[i - 1])), String(at));
  });
}

test("a path step without a reading says so instead of linking; then no count is given", () => {
  const out = render(fixture(), "en");
  assert.ok(out.includes("can be read 5 ways"));
  const open = out.slice(out.indexOf("{#path-한다-단순-현재형}"), out.indexOf("{#overview}"));
  const step = open.slice(open.indexOf("does a body act?"));
  assert.ok(step.includes("no fixed reading"));
  assert.ok(!step.includes("href="));
  assert.ok(!open.includes("ways"));
});

test("optional fields: applies_none and contrast are shown, unknown ones ignored", () => {
  const d = fixture();
  assert.deepEqual(problemsOf(d), []);
  const out = render(d, "en");
  for (const part of ["no sentence is quoted for this label", "how the two differ", "<p>A second paragraph.</p>", "this ending never gives a duty", 'Compare with</strong> <a href="#no_power">']) assert.ok(out.includes(part), part);
  d.readings[6].contrast.with = "nowhere";
  d.readings[6].contrast.pair[0].mark = "없는 말";
  assert.match(problemsOf(d).join("\n"), /contrast\.with[\s\S]*contrast\.pair/);
});

test("no codebooks: no finer section, the rest stands", () => {
  const d = fixture();
  d.codebooks = [];
  for (const r of d.readings) delete r.contrast;
  assert.deepEqual(problemsOf(d), []);
  const out = render(d, "ko");
  assert.ok(!out.includes("{#finer}"));
  assert.ok(!out.includes("이어서"));
  assert.ok(out.includes("{#notes}"));
});

test("finer labels: one heading per codebook, a fold per label, no reading reads plainly", () => {
  const d = fixture();
  const out = render(d, "en");
  assert.equal([...out.matchAll(/\{#book-/g)].length, d.codebooks.length);
  assert.equal([...out.matchAll(/<details class="lg-fold">/g)].length, 5);
  const mixed = out.slice(out.indexOf('id="hs2-cannot/mixed"'), out.indexOf('id="hs2-cannot/other"'));
  assert.ok(mixed.includes("no single reading · Provisional"));
  assert.ok(!mixed.includes("Can it be violated?"));
  d.codebooks[1].labels[0].name = { ...d.codebooks[0].labels[2].name };
  assert.ok(render(d, "en").includes("Other use · Other uses<a"));
});

test("without the data file the load fails with the way to get it", (t) => {
  assert.throws(() => load({ file: "", repo: temp(t) }), /label-guide\.json is missing.*\n.*sync:labels/);
});

test("the published copy must not be a fixture or edited by hand", (t) => {
  const repo = temp(t);
  mkdirSync(join(repo, "src/data"), { recursive: true });
  writeFileSync(join(repo, DATA), JSON.stringify(fixture()));
  assert.throws(() => load({ file: "", repo }), /test fixture/);
  writeFileSync(join(repo, DATA), JSON.stringify({ ...fixture(), fixture: undefined }));
  assert.throws(() => load({ file: "", repo }), /Do not edit the copy/);
});

test("sync copies the committed file, records the commit and refuses a fixture", (t) => {
  const lawlean = temp(t);
  const repo = temp(t);
  const git = (...a) => execFileSync("git", ["-C", lawlean, "-c", "user.name=t", "-c", "user.email=t@example.invalid", "-c", "core.autocrlf=false", ...a], { stdio: "pipe" }).toString().trim();
  const put = (data) => {
    mkdirSync(join(lawlean, "vocab"), { recursive: true });
    writeFileSync(join(lawlean, "vocab/label_guide.json"), JSON.stringify(data));
    git("add", "vocab/label_guide.json");
    git("commit", "-qm", "x");
  };
  git("init", "-q");
  put(fixture());
  assert.throws(() => syncLabels({ lawlean, repo }), /test fixture/);
  assert.ok(!existsSync(join(repo, DATA)));
  put({ ...fixture(), fixture: undefined });
  writeFileSync(join(lawlean, "vocab/label_guide.json"), "not committed");
  const { commit } = syncLabels({ lawlean, repo });
  assert.equal(commit, git("rev-parse", "HEAD"));
  const { data, source } = load({ file: "", repo });
  assert.equal(data.readings.length, 10);
  assert.equal(source.commit, commit);
  assert.equal(source.sha256, sha256(readFileSync(join(repo, DATA), "utf8")));
  assert.ok(render(data, "en", source).includes(commit.slice(0, 7)));
  assert.ok(existsSync(FIXTURE));
});
