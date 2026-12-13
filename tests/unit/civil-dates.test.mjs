// The date module is the only computation of the self-check page: dates -> answers of facts.json.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  HELPERS, actAfterRatifiable, addYears, adultAtAct, dayNumber, ratifiedAfterCauseEnded, revocationTiming,
  tenYearsPassed, threeYearsPassed, todayIso,
} from "../../src/lib/civil-dates.mjs";

const facts = JSON.parse(readFileSync(fileURLToPath(new URL("../../src/data/civil-minor/facts.json", import.meta.url)), "utf8"));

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

test("adultAtAct: 19 years by calendar anniversary, undecided within one day", () => {
  assert.equal(adultAtAct("2000-05-17", "2019-05-19"), 1);
  assert.equal(adultAtAct("2000-05-17", "2025-01-01"), 1);
  assert.equal(adultAtAct("2000-05-17", "2019-05-15"), 0);
  assert.equal(adultAtAct("2000-05-17", "2010-01-01"), 0);
  for (const d of ["2019-05-16", "2019-05-17", "2019-05-18"]) assert.equal(adultAtAct("2000-05-17", d), null, d);
  assert.equal(adultAtAct("", "2019-05-17"), null);
  assert.equal(adultAtAct("2000-02-30", "2025-01-01"), null);
});

test("threeYearsPassed and tenYearsPassed", () => {
  assert.equal(threeYearsPassed("2020-03-10", "2023-03-13"), 1);
  assert.equal(threeYearsPassed("2020-03-10", "2023-03-07"), 0);
  assert.equal(threeYearsPassed("2020-03-10", "2023-03-10"), null);
  assert.equal(threeYearsPassed("2020-03-10", "2021-01-01"), 0);
  assert.equal(tenYearsPassed("2010-06-01", "2020-06-03"), 1);
  assert.equal(tenYearsPassed("2010-06-01", "2020-05-29"), 0);
  assert.equal(tenYearsPassed("2010-06-01", "2020-06-02"), null);
  assert.equal(tenYearsPassed("2010-06-01", ""), null);
});

test("revocationTiming: 1 before the act, 2 after, undecided on the same day", () => {
  assert.equal(revocationTiming("2024-05-10", "2024-05-09"), 1);
  assert.equal(revocationTiming("2024-05-10", "2023-01-01"), 1);
  assert.equal(revocationTiming("2024-05-10", "2024-05-11"), 2);
  assert.equal(revocationTiming("2024-05-10", "2024-05-10"), null);
  assert.equal(revocationTiming("2024-05-10", "x"), null);
});

test("ratifiedAfterCauseEnded and actAfterRatifiable", () => {
  assert.equal(ratifiedAfterCauseEnded("2024-05-11", "2024-05-10"), 1);
  assert.equal(ratifiedAfterCauseEnded("2024-05-09", "2024-05-10"), 0);
  assert.equal(ratifiedAfterCauseEnded("2024-05-10", "2024-05-10"), null);
  assert.equal(actAfterRatifiable("2024-05-11", "2024-05-10"), 1);
  assert.equal(actAfterRatifiable("2024-05-09", "2024-05-10"), 0);
  assert.equal(actAfterRatifiable("2024-05-10", "2024-05-10"), null);
});

test("todayIso pads month and day", () => {
  assert.equal(todayIso(new Date(2026, 0, 5)), "2026-01-05");
  assert.equal(todayIso(new Date(2026, 11, 13)), "2026-12-13");
});

test("every helper answers a question of facts.json with one of its answer values", () => {
  const sample = { birth: "2000-01-01", act: "2019-06-01", revoked: "2019-05-01", ratified: "2020-01-01", ended: "2019-01-01",
    event: "2020-01-01", ratifiable: "2019-01-01", checked: "2030-01-01" };
  for (const [id, h] of Object.entries(HELPERS)) {
    const f = facts.facts.find((x) => x.id === id);
    assert.ok(f, id);
    for (const i of h.inputs) assert.ok(i.en && i.ko && i.key, `${id} input`);
    const v = h.compute(sample);
    assert.ok(f.answers.some((a) => a.value === v), `${id} -> ${v}`);
  }
});
