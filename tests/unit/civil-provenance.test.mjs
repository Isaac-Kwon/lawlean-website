// SPDX-License-Identifier: Apache-2.0
// The copied decision table is exactly what the named run produced: sha256 and size of each file match PROVENANCE.json.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const dir = new URL("../../src/data/civil-minor/", import.meta.url);
const read = (n) => readFileSync(fileURLToPath(new URL(n, dir)));
const prov = JSON.parse(read("PROVENANCE.json"));

test("provenance names the run, the lawlean commit and the corpus pin", () => {
  assert.equal(prov.schema, "lawlean.website.civil-minor-provenance/v1");
  assert.match(prov.run_id, /^\d{8}-\d{6}-tool_lean_civil_minor_table-[0-9a-f]+$/);
  assert.match(prov.lawlean_commit, /^[0-9a-f]{40}$/);
  assert.equal(prov.corpus.name, "legalize-kr");
  assert.match(prov.corpus.commit, /^[0-9a-f]{40}$/);
  assert.equal(prov.promulgated, "2026-03-17");
  assert.deepEqual(Object.keys(prov.files).sort(), ["articles.json", "facts.json", "table.json"]);
});

for (const name of ["table.json", "facts.json", "articles.json"]) {
  test(`${name} matches its recorded sha256 and size`, () => {
    const buf = read(name);
    assert.equal(createHash("sha256").update(buf).digest("hex"), prov.files[name].sha256);
    assert.equal(buf.length, prov.files[name].bytes);
  });
}

test("the three files agree on the law and the version", () => {
  for (const name of ["facts.json", "articles.json"]) {
    const j = JSON.parse(read(name));
    assert.equal(j.law, prov.law);
    assert.equal(j.promulgated, prov.promulgated);
  }
  const t = JSON.parse(read("table.json"));
  assert.equal(t.law, prov.law);
  assert.equal(t.promulgated, prov.promulgated);
});

test("provenance carries no machine or personal data", () => {
  const text = read("PROVENANCE.json").toString("utf8");
  assert.doesNotMatch(text, /"(host|hostname|machine|user)"/);
  assert.doesNotMatch(text, /[A-Za-z]:[\\/]|\/home\/|\/Users\//);
});
