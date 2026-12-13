// SPDX-License-Identifier: Apache-2.0
// Walks the exported decision table of the minors' acts model (src/data/civil-minor/).
// It holds no legal logic: a question is asked when the relevance condition that facts.json gives is true, and
// the answers select one row of table.json. Nothing here decides an outcome.

/** Does a relevance condition of facts.json hold under the answers given so far? */
export function holds(cond, answers) {
  switch (cond.op) {
    case "true": return true;
    case "eq": return answers[cond.fact] === cond.value;
    case "ne": return answers[cond.fact] !== cond.value;
    case "and": return cond.args.every((a) => holds(a, answers));
    case "or": return cond.args.some((a) => holds(a, answers));
    case "not": return !holds(cond.args[0], answers);
    default: throw new Error(`unknown condition ${cond.op}`);
  }
}

/**
 * Walk the questions in order.
 * Returns the questions to show: every relevant question up to and including the first unanswered one,
 * the answers that still count (an answer to a question that is no longer relevant is dropped), and the
 * row key when all relevant questions are answered.
 */
export function walk(facts, given) {
  const answers = {};
  const shown = [];
  let next = null;
  for (const f of facts.facts) {
    if (!holds(f.relevant, answers)) continue;
    shown.push(f);
    const v = given[f.id];
    if (v === undefined || v === null || !f.answers.some((a) => a.value === v)) { next = f; break; }
    answers[f.id] = v;
  }
  return { shown, answers, next, complete: next === null };
}

/** The key of a row: one entry per fact in table.fact_order, "-" where the question was skipped. */
export function rowKey(order, answers) {
  return order.map((id) => (id in answers ? String(answers[id]) : "-")).join(",");
}

/** Index of the table: key of the answers -> decision. */
export function buildIndex(table) {
  const map = new Map();
  for (const r of table.rows) {
    map.set(r.slice(0, -1).map((v) => (v === null ? "-" : String(v))).join(","), table.decisions[r[r.length - 1]]);
  }
  return map;
}

/** The decision for a complete set of answers, or undefined. */
export function lookup(table, index, answers) {
  return index.get(rowKey(table.fact_order, answers));
}

/** Article keys (제5조, 제826조의2, ...) named in a label such as "제143조제1항, 제144조제2항". */
export function articleKeys(label) {
  return [...label.matchAll(/제\d+조(?:의\d+)?/g)].map((m) => m[0]);
}

/**
 * The trace of a decision as a list of articles in the order they are used. Each entry has the article key,
 * the labels used for it (with paragraph) and the rules (reasons) that name it.
 */
export function traceArticles(facts, decision) {
  const rules = new Map(facts.rules.map((r) => [r.id, r]));
  const out = [];
  for (const id of decision.trace) {
    const rule = rules.get(id);
    if (!rule) throw new Error(`rule ${id} is not in facts.json`);
    for (const key of articleKeys(rule.article)) {
      let e = out.find((x) => x.key === key);
      if (!e) { e = { key, labels: [], rules: [] }; out.push(e); }
      if (!e.labels.includes(rule.article)) e.labels.push(rule.article);
      if (!e.rules.includes(rule)) e.rules.push(rule);
    }
  }
  return out;
}
