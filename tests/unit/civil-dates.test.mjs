// SPDX-License-Identifier: Apache-2.0
// The date module is the only computation of the self-check page: dates -> answers of facts.json.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  addYears, dayNumber, derive, helperFor, todayIso,
} from "../../src/lib/civil-dates.mjs";

const facts = JSON.parse(readFileSync(fileURLToPath(new URL("../../src/data/civil-minor/facts.json", import.meta.url)), "utf8"));
const fact = (id) => facts.facts.find((x) => x.id === id);
const run = (id, from, to) => helperFor(fact(id)).compute({ ...Object.fromEntries(helperFor(fact(id)).inputs.map((i) => [i.key, ""])), ...pick(id, from, to) });
function pick(id, from, to) { const [a, b] = helperFor(fact(id)).inputs; return { [a.key]: from, [b.key]: to }; }

test("dayNumber accepts real days only", () => {
  assert.equal(dayNumber("1970-01-02"), 1);
  assert.equal(dayNumber("2024-02-29"), dayNumber("2024-02-28") + 1);
  for (const bad of ["2023-02-29", "2024-13-01", "2024-00-10", "2024-1-1", "", null, undefined, "abcd-ef-gh", "0999-01-01"]) {
    assert.equal(dayNumber(bad), null, String(bad));
  }
});

test("addYears keeps the calendar day; 29 February falls back to 28 February", () => {
  assert.equal(addYears("2000-05-17", 19), dayNumber("2019-05-17"));
  assert.equal(addYears("2004-02-29", 19), dayNumber("2023-02-28"));
  assert.equal(addYears("2004-02-29", 20), dayNumber("2024-02-29"));
  assert.equal(addYears("nope", 3), null);
});

test("ageAtDate: the threshold age is reached on the anniversary of the birth date, exactly", () => {
  const n = fact("adultAtAct").derivation.years;
  const birth = "2000-05-17", year = 2000 + n;
  assert.equal(run("adultAtAct", birth, `${year}-05-16`), 0);
  assert.equal(run("adultAtAct", birth, `${year}-05-17`), 1);
  assert.equal(run("adultAtAct", birth, `${year}-05-18`), 1);
  assert.equal(run("adultAtAct", birth, "2025-01-01") , year <= 2025 ? 1 : 0);
  assert.equal(run("adultAtAct", birth, "2010-01-01"), 0);
  assert.equal(run("adultAtAct", "", "2025-01-01"), null);
  assert.equal(run("adultAtAct", "2000-02-30", "2025-01-01"), null);
  // 29 February birth: the anniversary falls on 28 February in a year without one
  assert.equal(run("adultAtAct", "2004-02-29", `${2004 + n}-02-28`), 1);
});

test("yearsSinceEvent: clear days decide, a day within one day of the anniversary is left to the reader", () => {
  for (const [id, from] of [["threeYearsPassed", "2000-03-10"], ["tenYearsPassed", "2000-03-10"]]) {
    const y = 2000 + fact(id).derivation.years;
    assert.equal(run(id, from, `${y}-03-13`), 1, id);
    assert.equal(run(id, from, `${y}-03-07`), 0, id);
    for (const d of ["09", "10", "11"]) assert.equal(run(id, from, `${y}-03-${d}`), null, `${id} ${d}`);
    assert.equal(run(id, from, "2001-01-01"), 0, id);
    assert.equal(run(id, from, ""), null, id);
  }
});

test("dateOrder with before/after answers: the day of the act counts as before (spec boundary)", () => {
  for (const id of ["consentRevoked", "disposalRevoked"]) {
    assert.equal(run(id, "2024-05-09", "2024-05-10"), 1, id);
    assert.equal(run(id, "2024-05-10", "2024-05-10"), 1, `${id} same day`);
    assert.equal(run(id, "2024-05-11", "2024-05-10"), 2, id);
    assert.equal(run(id, "x", "2024-05-10"), null, id);
  }
});

test("dateOrder with yes/no answers: the first day counts (spec boundary)", () => {
  for (const id of ["businessRevokedBeforeAct", "marriedAtAct", "ratifiedAfterCapacity", "statutoryActAfterRatifiable"]) {
    assert.equal(run(id, "2024-05-09", "2024-05-10"), 1, id);
    assert.equal(run(id, "2024-05-10", "2024-05-10"), 1, `${id} same day`);
    assert.equal(run(id, "2024-05-11", "2024-05-10"), 0, id);
    assert.equal(run(id, "", "2024-05-10"), null, id);
  }
});

test("derive rejects an unknown kind", () => {
  assert.throws(() => derive({ kind: "nope" }, {}), /unknown derivation kind/);
});

test("every fact with a derivation spec has a helper that shows its articles and boundary rule", () => {
  const withSpec = facts.facts.filter((f) => f.derivation);
  assert.equal(withSpec.length, 9);
  for (const f of withSpec) {
    const h = helperFor(f);
    assert.ok(h, f.id);
    assert.deepEqual(h.articles, f.derivation.articles);
    assert.equal(h.boundary, f.derivation.boundary);
    for (const i of h.inputs) assert.ok(i.en && i.ko && i.key, `${f.id} input`);
  }
  assert.equal(helperFor(facts.facts.find((f) => !f.derivation)), null);
});

test("todayIso pads month and day", () => {
  assert.equal(todayIso(new Date(2026, 0, 5)), "2026-01-05");
  assert.equal(todayIso(new Date(2026, 11, 13)), "2026-12-13");
});

test("every helper answers a question of facts.json with one of its answer values", () => {
  for (const f of facts.facts.filter((x) => x.derivation)) {
    const h = helperFor(f);
    for (const [from, to] of [["2000-01-01", "2030-01-01"], ["2030-01-01", "2000-01-01"]]) {
      const v = h.compute(Object.fromEntries(h.inputs.map((i, k) => [i.key, k ? to : from])));
      assert.ok(f.answers.some((a) => a.value === v), `${f.id} -> ${v}`);
    }
  }
});

test("no legal number is written in the civil code of src/lib (they come from the derivation specs)", () => {
  const dir = fileURLToPath(new URL("../../src/lib/", import.meta.url));
  const files = readdirSync(dir).filter((n) => n.startsWith("civil-") && n.endsWith(".mjs"));
  assert.ok(files.includes("civil-dates.mjs"));
  const numbers = /(?<![\w.\[-])(19|3|10)(?![\w.\]])/;
  const words = /\b(three|ten|nineteen)\b/i;
  const ko = /(19|3|10)\s*(세|년)/;
  for (const n of files) {
    const code = readFileSync(dir + n, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
    for (const [i, line] of code.split("\n").entries()) {
      assert.ok(!numbers.test(line) && !words.test(line) && !ko.test(line), `${n}:${i + 1} has a threshold literal: ${line.trim()}`);
    }
  }
  // the guard itself catches a literal
  assert.ok(numbers.test("const age = 19;") && numbers.test("addYears(x, 3)") && numbers.test("years: 10,"));
  assert.ok(!numbers.test("const x = 1970; 86400000; 2019;"));
});
