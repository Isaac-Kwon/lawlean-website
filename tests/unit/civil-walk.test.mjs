// SPDX-License-Identifier: Apache-2.0
// The walker holds no legal logic: it must reproduce the shape of the exported table, and nothing else.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { articleKeys, buildIndex, holds, lookup, rowKey, traceArticles, walk } from "../../src/lib/civil-walk.mjs";

const load = (n) => JSON.parse(readFileSync(fileURLToPath(new URL(`../../src/data/civil-minor/${n}`, import.meta.url)), "utf8"));
const table = load("table.json"), facts = load("facts.json"), articles = load("articles.json");
const index = buildIndex(table);

test("holds: every operator", () => {
  const a = { x: 1, y: 0 };
  assert.ok(holds({ op: "true" }, a));
  assert.ok(holds({ op: "eq", fact: "x", value: 1 }, a));
  assert.ok(holds({ op: "ne", fact: "y", value: 1 }, a));
  assert.ok(holds({ op: "and", args: [{ op: "eq", fact: "x", value: 1 }, { op: "eq", fact: "y", value: 0 }] }, a));
  assert.ok(holds({ op: "or", args: [{ op: "eq", fact: "x", value: 0 }, { op: "eq", fact: "y", value: 0 }] }, a));
  assert.ok(holds({ op: "not", args: [{ op: "eq", fact: "x", value: 0 }] }, a));
  assert.throws(() => holds({ op: "xor" }, a));
});

test("facts and table agree on the question order", () => {
  assert.deepEqual(facts.facts.map((f) => f.id), table.fact_order);
});

test("every row of the table is reached by walking its own answers, and skips exactly the same questions", () => {
  for (const r of table.rows) {
    const given = {};
    table.fact_order.forEach((id, i) => { if (r[i] !== null) given[id] = r[i]; });
    const w = walk(facts, given);
    assert.ok(w.complete, `row ${r} is not complete`);
    assert.deepEqual(w.answers, given);
    assert.equal(lookup(table, index, w.answers), table.decisions[r[r.length - 1]]);
  }
});

test("walking every possible sequence of answers ends in exactly the 2181 rows", () => {
  const leaves = new Set();
  const go = (given) => {
    const w = walk(facts, given);
    if (w.complete) { leaves.add(rowKey(table.fact_order, w.answers)); return; }
    for (const a of w.next.answers) go({ ...given, [w.next.id]: a.value });
  };
  go({});
  assert.equal(leaves.size, table.rows.length);
  for (const k of leaves) assert.ok(index.has(k), k);
});

test("an answer to a question that is not relevant is ignored", () => {
  const w = walk(facts, { adultAtAct: 1, consentGiven: 1 });
  assert.deepEqual(w.answers, { adultAtAct: 1 });
  assert.ok(w.complete);
  assert.equal(lookup(table, index, w.answers).outcome.reason, "adult");
});

test("an unanswered relevant question stops the walk", () => {
  const w = walk(facts, {});
  assert.equal(w.next.id, "adultAtAct");
  assert.equal(w.complete, false);
  assert.equal(walk(facts, { adultAtAct: 7 }).next.id, "adultAtAct");
});

test("articleKeys and the trace of every decision name articles that articles.json quotes", () => {
  assert.deepEqual(articleKeys("제143조제1항, 제144조제2항"), ["제143조", "제144조"]);
  assert.deepEqual(articleKeys("제826조의2"), ["제826조의2"]);
  for (const d of table.decisions) {
    assert.ok(d.ko && d.en && d.trace.length > 0);
    for (const e of traceArticles(facts, d)) assert.ok(e.key in articles.articles, e.key);
  }
});
