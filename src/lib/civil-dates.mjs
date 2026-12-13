// SPDX-License-Identifier: Apache-2.0
// Dates -> the yes/no answers that facts.json asks for. This is the only computation the self-check page does.
// It is calendar arithmetic and nothing else: no rule of 민법 is applied here.
//
// Dates are ISO strings ("YYYY-MM-DD"); an answer is a value of the question (0, 1 or 2) or
// null when the dates do not settle it: a date that is not a real calendar day, a missing date, or a date
// within one day of an anniversary where the spec leaves the end day open (the reader then answers by hand).
// No legal number is written in this file: they all come from the `derivation` specs of facts.json.

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Day number (days since 1970-01-01) of an ISO date, or null if it is not a real calendar day. */
export function dayNumber(iso) {
  const m = typeof iso === "string" ? ISO.exec(iso) : null;
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const t = Date.UTC(y, mo - 1, d);
  const back = new Date(t);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return null;
  if (y < 1000) return null;
  return Math.round(t / 86400000);
}

/** The same calendar day `years` later; 29 February becomes 28 February when the year has no 29th. */
export function addYears(iso, years) {
  const n = dayNumber(iso);
  if (n === null) return null;
  const m = ISO.exec(iso);
  const y = Number(m[1]) + years;
  let t = Date.UTC(y, Number(m[2]) - 1, Number(m[3]));
  if (new Date(t).getUTCMonth() !== Number(m[2]) - 1) t = Date.UTC(y, Number(m[2]) - 1, 28);
  return Math.round(t / 86400000);
}

/** Which date came first? -1, 1, or 0 when equal; null when not both valid. */
function compare(a, b) {
  const x = dayNumber(a), y = dayNumber(b);
  if (x === null || y === null) return null;
  return x < y ? -1 : x > y ? 1 : 0;
}

// The calendar arithmetic of each derivation kind (facts.json, `derivation`). The numbers (`years`), the events
// compared and the counting rule come from the spec; this file only turns them into day comparisons.
//  - ageAtDate: the threshold age is reached on the anniversary of the birth date (the spec's rule), so the
//    answer is exact from that day on.
//  - dateOrder: `from` counts as not after `to` when the two days are equal (the spec's rule for the same day).
//  - yearsSinceEvent: the spec counts the period from the day after the event and ends it at the end of the
//    corresponding day of the last year, with a day before. Two ways to read the end day exist, so a day within
//    one day of the anniversary is left to the reader.
const KINDS = {
  ageAtDate(spec, v) {
    const reached = addYears(v.from, spec.years), at = dayNumber(v.to);
    if (reached === null || at === null) return null;
    return at >= reached ? 1 : 0;
  },
  yearsSinceEvent(spec, v) {
    const a = addYears(v.from, spec.years), b = dayNumber(v.to);
    if (a === null || b === null) return null;
    if (b - a >= 2) return 1;
    if (b - a <= -2) return 0;
    return null;
  },
  dateOrder(spec, v, answers) {
    const o = compare(v.from, v.to);
    if (o === null) return null;
    const notAfter = o <= 0;
    // a question with an "after" answer (2) is a before/after question: 1 before (or the same day), 2 after
    return answers.some((a) => a.value === 2) ? (notAfter ? 1 : 2) : notAfter ? 1 : 0;
  },
};

/** Answer value for the dates `values` ({from, to}, ISO strings) under a derivation spec, or null when unsettled. */
export function derive(spec, values, answers = []) {
  const kind = KINDS[spec.kind];
  if (!kind) throw new Error(`unknown derivation kind: ${spec.kind}`);
  return kind(spec, values, answers);
}

// The events a spec compares: the input key, the label, and whether the input starts as today's date.
const EVENTS = {
  birthDate: { key: "birth", en: "Date of birth", ko: "태어난 날" },
  actDate: { key: "act", en: "Day of the act", ko: "행위를 한 날" },
  marriageDate: { key: "marriage", en: "Day of the marriage", ko: "혼인한 날" },
  revocationDate: { key: "revoked", en: "Day the consent or permission was revoked", ko: "동의나 허락을 취소한 날" },
  capacityRegained: {
    key: "capacity", en: "Day capacity was regained (coming of age or marriage)", ko: "행위능력을 갖게 된 날 (성년이 된 날 또는 혼인한 날)",
  },
  ratificationDate: { key: "ratified", en: "Day of the ratification", ko: "추인한 날" },
  listedActDate: { key: "event", en: "Day it happened", ko: "그 일이 있었던 날" },
  rescissionDateOrToday: { key: "checked", en: "Day to check (today unless you change it)", ko: "확인할 날 (바꾸지 않으면 오늘)", today: true },
};

/**
 * The date helper of a question, or null if its fact has no derivation spec. `inputs` are the two dates
 * (spec.from, spec.to), `compute` takes them by key, `articles` and `boundary` come from the spec.
 */
export function helperFor(fact) {
  const spec = fact.derivation;
  if (!spec) return null;
  const from = EVENTS[spec.from], to = EVENTS[spec.to];
  if (!from || !to) throw new Error(`${fact.id}: unknown event in derivation: ${spec.from} / ${spec.to}`);
  return {
    inputs: [from, to],
    articles: spec.articles ?? [],
    boundary: spec.boundary ?? "",
    compute: (v) => derive(spec, { from: v[from.key], to: v[to.key] }, fact.answers),
  };
}

/** Today as an ISO date in the reader's own calendar. */
export function todayIso(now = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}
