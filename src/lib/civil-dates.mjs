// Dates -> the yes/no answers that facts.json asks for. This is the only computation the self-check page does.
// It is calendar arithmetic and nothing else: no rule of 민법 is applied here.
//
// Every function takes ISO dates ("YYYY-MM-DD") and returns an answer value of the question (0, 1 or 2) or
// null when the dates do not settle it: a date that is not a real calendar day, a missing date, or a date
// within one day of the boundary (how the first and last day are counted is then left to the reader, who
// answers by hand). Counting is by calendar anniversaries.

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

/** 1 if `to` is clearly at or after the anniversary of `from`, 0 if clearly before, null within one day of it. */
function yearsReached(from, to, years) {
  const a = addYears(from, years);
  const b = dayNumber(to);
  if (a === null || b === null) return null;
  if (b - a >= 2) return 1;
  if (b - a <= -2) return 0;
  return null;
}

/** 제4조 question: was the person 19 or older on the day of the act? (1 yes, 0 no) */
export const adultAtAct = (birth, act) => yearsReached(birth, act, 19);

/** 제146조 question: have 3 years passed since the day ratification became possible, on the checked day? */
export const threeYearsPassed = (ratifiable, checked) => yearsReached(ratifiable, checked, 3);

/** 제146조 question: have 10 years passed since the day of the act, on the checked day? */
export const tenYearsPassed = (act, checked) => yearsReached(act, checked, 10);

/** Which date came first? -1, 1, or null when equal or not both valid. */
function order(a, b) {
  const x = dayNumber(a), y = dayNumber(b);
  if (x === null || y === null || x === y) return null;
  return x < y ? -1 : 1;
}

/** 제7조 question about a revocation: 1 = before the act, 2 = after the act, null on the same day. */
export function revocationTiming(act, revoked) {
  const o = order(revoked, act);
  return o === null ? null : o < 0 ? 1 : 2;
}

/** 제144조제1항 question: was the ratification made after the cause ended? (1 yes, 0 no) */
export function ratifiedAfterCauseEnded(ratified, causeEnded) {
  const o = order(causeEnded, ratified);
  return o === null ? null : o < 0 ? 1 : 0;
}

/** 제145조 question: did the listed act take place after ratification became possible? (1 yes, 0 no) */
export function actAfterRatifiable(actDate, ratifiable) {
  const o = order(ratifiable, actDate);
  return o === null ? null : o < 0 ? 1 : 0;
}

/**
 * Date helpers, by the fact (question id) they answer. Each lists its date inputs; `today` marks an input
 * that starts as today's date; `compute` takes the input values by key.
 */
export const HELPERS = {
  adultAtAct: {
    inputs: [
      { key: "birth", en: "Date of birth", ko: "태어난 날" },
      { key: "act", en: "Day of the act", ko: "행위를 한 날" },
    ],
    compute: (v) => adultAtAct(v.birth, v.act),
  },
  consentRevoked: {
    inputs: [
      { key: "act", en: "Day of the act", ko: "행위를 한 날" },
      { key: "revoked", en: "Day the consent was revoked", ko: "동의를 취소한 날" },
    ],
    compute: (v) => revocationTiming(v.act, v.revoked),
  },
  disposalRevoked: {
    inputs: [
      { key: "act", en: "Day of the act", ko: "행위를 한 날" },
      { key: "revoked", en: "Day the permission was revoked", ko: "허락을 취소한 날" },
    ],
    compute: (v) => revocationTiming(v.act, v.revoked),
  },
  ratifiedAfterCapacity: {
    inputs: [
      { key: "ratified", en: "Day of the ratification", ko: "추인한 날" },
      { key: "ended", en: "Day the cause ended (19th birthday or marriage)", ko: "취소의 원인이 없어진 날 (19세가 된 날 또는 혼인한 날)" },
    ],
    compute: (v) => ratifiedAfterCauseEnded(v.ratified, v.ended),
  },
  statutoryActAfterRatifiable: {
    inputs: [
      { key: "event", en: "Day it happened", ko: "그 일이 있었던 날" },
      { key: "ratifiable", en: "Day ratification became possible", ko: "추인할 수 있게 된 날" },
    ],
    compute: (v) => actAfterRatifiable(v.event, v.ratifiable),
  },
  threeYearsPassed: {
    inputs: [
      { key: "ratifiable", en: "Day ratification became possible", ko: "추인할 수 있게 된 날" },
      { key: "checked", en: "Day to check", ko: "확인할 날", today: true },
    ],
    compute: (v) => threeYearsPassed(v.ratifiable, v.checked),
  },
  tenYearsPassed: {
    inputs: [
      { key: "act", en: "Day of the act", ko: "행위를 한 날" },
      { key: "checked", en: "Day to check", ko: "확인할 날", today: true },
    ],
    compute: (v) => tenYearsPassed(v.act, v.checked),
  },
};

/** Today as an ISO date in the reader's own calendar. */
export function todayIso(now = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}
