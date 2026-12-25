// SPDX-License-Identifier: Apache-2.0
// The labels page (/docs/labels/): what each label of a clause means, what falls under it and what does not.
// Data: src/data/label-guide.json, a copy of lawlean's vocab/label_guide.json made by `npm run sync:labels`
// (never edited by hand; its source commit and hash are in label-guide.source.json).
// The mkdocs hook (mkdocs/hooks/labels.py) runs this file and puts the {en, ko} result at `<!-- labels -->`.
// The result is Markdown: `##` / `###` headings (so the page has a table of contents) around HTML blocks.
//
//   node scripts/labels.mjs          print {"en": ..., "ko": ...}
//   node scripts/labels.mjs --check  only check the data
//
// LABEL_GUIDE=<file> reads another file (used by the tests with tests/fixtures/). Without the data file the
// run fails, and so does the site build: there is no fallback text.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
export const DATA = "src/data/label-guide.json";
export const SOURCE = "src/data/label-guide.source.json";
export const SCHEMA = "lawlean.label_guide/v1";
export const sha256 = (text) => createHash("sha256").update(text.replace(/\r\n/g, "\n")).digest("hex");

const LANGS = ["en", "ko"];
const STATUSES = ["decided", "provisional"];
const VIOLABLE = ["yes", "no", "depends"];

// ---- checks -----------------------------------------------------------------

/** Finer label ids have the form "codebook/label"; a bare one belongs to the codebook that holds it. */
export const fullId = (id, book) => (id.includes("/") ? id : `${book}/${id}`);

/** The entry an id names, seen from codebook `book` (null: from a reading or a path). "codebook/label" names a finer
 * label. A bare id is a label of the same codebook, else a reading, else a label only one codebook has.
 * The anchor of a reading is its id; the anchor of a finer label is "codebook/label". */
export function resolveId(data, id, book = null) {
  if (typeof id !== "string" || !id) return null;
  const all = data.codebooks.flatMap((b) => b.labels.map((l) => ({ entry: l, book: b.id, anchor: fullId(l.id, b.id) })));
  if (id.includes("/")) return all.find((x) => x.anchor === id) ?? null;
  const own = all.find((x) => x.anchor === `${book}/${id}`);
  if (own) return own;
  const reading = data.readings.find((r) => r.id === id);
  if (reading) return { entry: reading, book: null, anchor: id };
  const same = all.filter((x) => x.anchor === `${x.book}/${id}`);
  return same.length === 1 ? same[0] : null;
}

/** Problems of a label guide, one line each (empty list = fine). */
export function problemsOf(data) {
  const out = [];
  const bad = (where, what) => out.push(`${where}: ${what}`);
  const text = (v, where) => {
    for (const l of LANGS) if (typeof v?.[l] !== "string" || !v[l].trim()) bad(where, `missing ${l} text`);
  };
  if (data?.schema !== SCHEMA) return [`schema must be "${SCHEMA}", not ${JSON.stringify(data?.schema)}`];
  for (const k of ["readings", "codebooks", "paths", "notes"]) if (!Array.isArray(data[k])) return [`"${k}" must be a list`];
  if (data.readings.length !== 10) bad("readings", `expected 10, found ${data.readings.length}`);
  for (const b of data.codebooks) if (!Array.isArray(b.labels)) return [`codebook ${b.id}: "labels" must be a list`];

  const anchors = new Set();
  const anchor = (id, where) => {
    if (!id || /[\s{}"<>#]/.test(id)) bad(where, `unusable id ${JSON.stringify(id)}`);
    if (anchors.has(id)) bad(where, `duplicate anchor ${id}`);
    anchors.add(id);
  };
  const ref = (id, book, where) => {
    if (!resolveId(data, id, book)) bad(where, `unknown label ${JSON.stringify(id)}`);
  };
  const cases = (list, where, book, not) => {
    if (!Array.isArray(list)) return bad(where, "must be a list");
    list.forEach((c, i) => {
      const at = `${where}[${i}]`;
      for (const k of ["uid", "law", "article", "quote", "mark"]) if (typeof c[k] !== "string" || !c[k]) bad(at, `missing ${k}`);
      if (c.quote && c.mark && !c.quote.includes(c.mark)) bad(at, `mark ${JSON.stringify(c.mark)} is not in the quote`);
      text(c.why, `${at}.why`);
      if (not) ref(c.instead, book, `${at}.instead`);
    });
  };
  const entry = (e, book, where) => {
    text(e.name, `${where}.name`);
    text(e.meaning, `${where}.meaning`);
    text(e.test, `${where}.test`);
    if (!STATUSES.includes(e.status)) bad(where, `unknown status ${JSON.stringify(e.status)}`);
    cases(e.applies, `${where}.applies`, book, false);
    cases(e.not_applies, `${where}.not_applies`, book, true);
    const r = e.result;
    if (!r) return bad(where, "missing result");
    if (r.reading && r.reading !== "none" && !data.readings.some((x) => x.id === r.reading)) bad(where, `unknown reading ${r.reading}`);
    if (!Array.isArray(r.ir_kinds)) bad(where, "result.ir_kinds must be a list");
    if (!VIOLABLE.includes(r.violable)) bad(where, `violable must be yes, no or depends, not ${JSON.stringify(r.violable)}`);
    text(r.text, `${where}.result.text`);
    for (const o of r.otherwise ?? []) {
      text(o.when, `${where}.otherwise.when`);
      ref(o.label, book, `${where}.otherwise.label`);
    }
    for (const id of e.confused_with ?? []) ref(id, book, `${where}.confused_with`);
    if (e.applies_none !== undefined) text(e.applies_none, `${where}.applies_none`);
    if (e.contrast !== undefined) {
      const c = e.contrast;
      ref(c.with, book, `${where}.contrast.with`);
      text(c.how, `${where}.contrast.how`);
      if (!Array.isArray(c.pair)) bad(`${where}.contrast.pair`, "must be a list");
      else for (const x of c.pair) if (!x.quote || !x.quote.includes(x.mark)) bad(`${where}.contrast.pair`, "needs a quote that holds its mark");
    }
  };

  for (const e of data.readings) {
    anchor(e.id, `reading ${e.id}`);
    entry(e, null, `reading ${e.id}`);
  }
  for (const b of data.codebooks) {
    anchor(`book-${b.id}`, `codebook ${b.id}`);
    text(b.title, `codebook ${b.id}.title`);
    text(b.intro, `codebook ${b.id}.intro`);
    for (const l of b.labels) {
      const id = fullId(String(l.id), b.id);
      anchor(id, `label ${id}`);
      entry(l, b.id, `label ${id}`);
    }
  }
  for (const p of data.paths) {
    if (!p.ending || !Array.isArray(p.steps) || !p.steps.length) { bad("paths", "a path needs an ending and steps"); continue; }
    anchor(pathAnchor(p), `path ${p.ending}`);
    for (const s of p.steps) {
      text(s.question, `path ${p.ending}.question`);
      // null: this question decides nothing by itself, the next one is asked.
      if (s.yes !== null && !data.readings.some((r) => r.id === s.yes)) bad(`path ${p.ending}`, `unknown reading ${s.yes}`);
    }
  }
  for (const n of data.notes) {
    anchor(`note-${n.id}`, `note ${n.id}`);
    text(n.title, `note ${n.id}.title`);
    text(n.text, `note ${n.id}.text`);
  }
  return out;
}

/** Reads and checks the data. Throws with a message for the build log. */
export function load({ file = process.env.LABEL_GUIDE, repo = root } = {}) {
  const path = resolve(repo, file || DATA);
  if (!existsSync(path)) {
    throw new Error(`labels: ${file || DATA} is missing, so the labels page cannot be built.\n`
      + "Copy it from a lawlean checkout: npm run sync:labels -- <lawlean checkout> [ref]");
  }
  const raw = readFileSync(path, "utf8");
  const data = JSON.parse(raw);
  let source = null;
  if (!file) {
    if (data.fixture) throw new Error(`labels: ${DATA} is a test fixture and must not be published`);
    const record = resolve(repo, SOURCE);
    source = existsSync(record) ? JSON.parse(readFileSync(record, "utf8")) : null;
    if (source?.sha256 !== sha256(raw)) {
      throw new Error(`labels: ${DATA} does not match ${SOURCE}. Do not edit the copy; run npm run sync:labels again.`);
    }
  }
  const problems = problemsOf(data);
  if (problems.length) throw new Error(`labels: ${file || DATA} is broken\n${problems.join("\n")}`);
  return { data, source };
}

// ---- rendering --------------------------------------------------------------

const T = {
  en: {
    paths: "Which is it? Start from the ending", pathLede: (n) => `The same ending can be read ${n} ways. Ask the questions in order and stop at the first yes.`,
    yes: "Yes", no: "No: go on to the next question.", open: "no fixed reading: judge by the act itself.", order: "Ask the questions in order and stop at the first yes.", contrast: "Compare with",
    overview: "The ten readings at a glance", reading: "Reading", line: "In one line", violable: "Can it be violated?", ir: "Form in the data (IR kind)",
    v: { yes: "yes", no: "no", depends: "depends" }, readings: "The ten readings",
    meaning: "Meaning", test: "How to tell", applies: "Applies", not: "Does not apply", result: "Resulting classification",
    instead: "Label it gets instead", confused: "Often confused with", noCase: "No example yet.", none: "no single reading", atom: "none",
    readAs: "Read as", when: "Otherwise", provisional: "Provisional", provisionalNote: "Provisional: not yet decided; it may change.",
    finer: "Finer labels", finerLede: (n) => `The ${n} labels used while sorting clauses, one group for each kind of wording. Each label ends up in one of the ten readings above, or in none. Open a label to see its examples. Those marked provisional are not yet decided and may change.`,
    details: "details", count: (n) => `${n} labels`, noReading: "no single reading", permalink: "Address of this label", notes: "Notes", source: "Label data: lawlean", table: "Table of the ten readings",
  },
  ko: {
    paths: "어느 쪽일까: 문장 끝에서 시작하기", pathLede: (n) => `같은 말끝이 ${n}가지로 읽힙니다. 질문을 순서대로 따져 처음 "예"가 나오는 곳이 답입니다.`,
    yes: "예", no: "아니요: 다음 질문으로 갑니다.", open: "정해진 해석이 없습니다. 행위의 내용을 보고 판단합니다.", order: "질문을 순서대로 따져 처음 \"예\"가 나오는 곳을 봅니다.", contrast: "비교 대상:",
    overview: "열 가지 해석 한눈에 보기", reading: "해석", line: "한 줄 설명", violable: "어길 수 있는가", ir: "자료상의 형태 (IR 종류)",
    v: { yes: "있음", no: "없음", depends: "경우에 따라" }, readings: "열 가지 해석",
    meaning: "뜻", test: "가려내는 방법", applies: "해당하는 경우", not: "해당하지 않는 경우", result: "그에 따른 분류",
    instead: "대신 붙는 라벨", confused: "자주 헷갈리는 라벨", noCase: "아직 예가 없습니다.", none: "해석을 하나로 정하지 않음", atom: "없음",
    readAs: "해석", when: "그렇지 않은 경우", provisional: "잠정", provisionalNote: "잠정: 아직 확정하지 않았으며 바뀔 수 있습니다.",
    finer: "세부 라벨", finerLede: (n) => `조문을 나눌 때 쓰는 라벨 ${n}개를 말끝의 종류별로 묶었습니다. 각 라벨은 위의 열 가지 해석 가운데 하나가 되거나, 해석을 하나로 정하지 않습니다. 라벨을 펼치면 예문이 나옵니다. "잠정" 표시는 아직 확정하지 않아 바뀔 수 있다는 뜻입니다.`,
    details: "자세히", count: (n) => `라벨 ${n}개`, noReading: "해석을 하나로 정하지 않음", permalink: "이 라벨의 주소", notes: "참고", source: "라벨 자료: lawlean", table: "열 가지 해석 표",
  },
};

const pathAnchor = (p) => `path-${p.ending.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "")}`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Data text: escaped, with `code` spans; blank lines split paragraphs.
const rich = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\s*\n\s*/g, " ");
const paras = (s) => String(s).split(/\n\s*\n/).map((p) => `<p>${rich(p.trim())}</p>`).join("");
// A Markdown heading is read by Markdown: every punctuation character that means something becomes an entity.
const mdText = (s) => String(s).replace(/[\\`*_{}[\]<>&#|]/g, (c) => `&#${c.charCodeAt(0)};`);
const firstSentence = (s) => s.split(/\n/)[0].split(/(?<=[.?!。])\s+/)[0];

/** The quote with the last occurrence of the labelled ending marked. */
export function marked(quote, mark) {
  const at = quote.lastIndexOf(mark);
  if (at < 0) return esc(quote);
  return `${esc(quote.slice(0, at))}<mark>${esc(mark)}</mark>${esc(quote.slice(at + mark.length))}`;
}

export function render(data, lang, source = null) {
  const t = T[lang];
  // Some finer names ("Other", "Unreadable") are used in several codebooks: those carry the codebook's title.
  const uses = new Map();
  for (const b of data.codebooks) for (const l of b.labels) uses.set(l.name[lang], (uses.get(l.name[lang]) ?? 0) + 1);
  const nameOf = (e, book) => {
    const b = data.codebooks.find((x) => x.id === book);
    return b && uses.get(e.name[lang]) > 1 ? `${e.name[lang]} · ${b.title[lang]}` : e.name[lang];
  };
  const link = (id, book) => {
    const r = resolveId(data, id, book);
    return `<a href="#${esc(r.anchor)}">${esc(nameOf(r.entry, r.book))}</a>`;
  };
  const badge = (e) => (e.status === "provisional" ? ` <span class="lg-prov" title="${esc(t.provisionalNote)}">${t.provisional}</span>` : "");
  const provisional = (e) => (e.status === "provisional" ? `<p class="lg-note">${t.provisionalNote}</p>` : "");
  const violable = (v) => `<span class="lg-v lg-v-${v}">${t.v[v]}</span>`;
  const kinds = (list) => (list.length ? list.map((k) => `<code>${esc(k)}</code>`).join(", ") : t.atom);

  const quoted = (c) => `<blockquote lang="ko"><p>${c.mark ? marked(c.quote, c.mark) : esc(c.quote)}</p></blockquote>`
    + (c.law ? `<p class="lg-cite" lang="ko">${esc(c.law)} ${esc(c.article ?? "")}</p>` : "");

  const caseList = (list, book, not, none) => {
    if (!list.length) return optional(none) || `<p class="lg-empty">${t.noCase}</p>`;
    return `<ul class="lg-cases">${list.map((c) => [
      `<li data-uid="${esc(c.uid)}">`,
      quoted(c),
      `<p>${rich(c.why[lang])}</p>`,
      not ? `<p class="lg-instead">${t.instead}: ${link(c.instead, book)}</p>` : "",
      `</li>`,
    ].join("")).join("")}</ul>`;
  };

  // An optional {en, ko} text; anything else is left out rather than stopping the build.
  const optional = (v) => (typeof v?.[lang] === "string" ? paras(v[lang]) : "");

  // The entry against its nearest neighbour: how they differ, then one sentence of each.
  const contrast = (e, book) => {
    const c = e.contrast;
    if (!c?.with) return "";
    const sides = [link(e.id, book), link(c.with, book)];
    return [
      `<div class="lg-contrast">`,
      `<p><strong>${t.contrast}</strong> ${sides[1]}</p>`,
      optional(c.how),
      c.pair?.length ? `<ul class="lg-cases">${c.pair.slice(0, 2).map((x, i) => `<li><p class="lg-side">${sides[i]}</p>${quoted(x)}</li>`).join("")}</ul>` : "",
      `</div>`,
    ].join("");
  };

  // `h`: the heading level of the four parts (h4 under a reading, h5 under a finer label).
  const body = (e, book, h) => {
    const r = e.result;
    const none = !r.reading || r.reading === "none";
    const read = none ? t.none : link(r.reading, null);
    // Without a reading there is nothing to say about breaking it or about its form.
    const rows = [[t.readAs, read]];
    if (!none || r.violable !== "depends") rows.push([t.violable, violable(r.violable)]);
    if (!none || r.ir_kinds.length) rows.push([t.ir, kinds(r.ir_kinds)]);
    return [
      `<${h}>${t.meaning}</${h}>${paras(e.meaning[lang])}`,
      `<p class="lg-test"><strong>${t.test}:</strong> ${rich(e.test[lang])}</p>`,
      optional(e.note),
      `<${h}>${t.applies}</${h}>${caseList(e.applies, book, false, e.applies_none)}`,
      `<${h}>${t.not}</${h}>${caseList(e.not_applies, book, true)}`,
      contrast(e, book),
      e.confused_with?.length ? `<p>${t.confused}: ${e.confused_with.map((id) => link(id, book)).join(", ")}</p>` : "",
      `<${h}>${t.result}</${h}>`,
      `<dl class="lg-result">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`,
      paras(r.text[lang]),
      r.otherwise?.length ? `<p><strong>${t.when}</strong></p><ul>${r.otherwise.map((o) => `<li>${rich(o.when[lang])} &rarr; ${link(o.label, book)}</li>`).join("")}</ul>` : "",
    ].join("\n");
  };

  const out = [];
  const block = (...html) => out.push(html.filter(Boolean).join("\n"));

  if (data.paths.length) {
    block(`## ${t.paths} {#paths}`);
    for (const p of data.paths) {
      // A count is only said when every question leads to a reading.
      const ways = p.steps.every((s) => s.yes) ? new Set(p.steps.map((s) => s.yes)).size : 0;
      block(`### <span lang="ko">${mdText(p.ending)}</span> {#${pathAnchor(p)}}`);
      block(`<div class="lg-path">`, `<p>${esc(ways > 1 ? t.pathLede(ways) : t.order)}</p>`, `<ol>`,
        ...p.steps.map((s, i) => [
          `<li><p class="lg-q">${rich(s.question[lang])}</p>`,
          `<p class="lg-a"><strong>${t.yes}</strong> &rarr; ${s.yes ? link(s.yes, null) : t.open}</p>`,
          i < p.steps.length - 1 ? `<p class="lg-no">${t.no}</p>` : "",
          `</li>`,
        ].join("")),
        `</ol>`, `</div>`);
    }
  }

  block(`## ${t.overview} {#overview}`);
  block(`<table class="lg-table" aria-label="${esc(t.table)}">`,
    `<thead><tr><th scope="col">${t.reading}</th><th scope="col">${t.line}</th><th scope="col">${t.violable}</th><th scope="col">${t.ir}</th></tr></thead>`,
    `<tbody>`,
    ...data.readings.map((e) => `<tr><th scope="row">${link(e.id, null)}${badge(e)}</th><td data-th="${esc(t.line)}">${rich(firstSentence(e.meaning[lang]))}</td><td data-th="${esc(t.violable)}">${violable(e.result.violable)}</td><td data-th="${esc(t.ir)}">${kinds(e.result.ir_kinds)}</td></tr>`),
    `</tbody>`, `</table>`);

  block(`## ${t.readings} {#readings}`);
  for (const e of data.readings) {
    block(`### ${mdText(e.name[lang])} {#${e.id}}`);
    block(`<div class="lg-entry">`, provisional(e), body(e, null, "h4"), `</div>`);
  }

  const books = data.codebooks.filter((b) => b.labels.length);
  if (books.length) {
    block(`## ${t.finer} {#finer}`);
    block(`<p>${esc(t.finerLede(books.reduce((n, b) => n + b.labels.length, 0)))}</p>`,
      // The table of contents is hidden on a phone, so the groups are listed here too.
      `<ul class="lg-books">${books.map((b) => `<li><a href="#book-${esc(b.id)}">${esc(b.title[lang])}</a> <span>${t.count(b.labels.length)}</span></li>`).join("")}</ul>`);
    // One row per label (name, reading, a fold with the rest). The heading stays outside the fold, so the
    // address and the search result are those of the label itself.
    const tag = (l) => {
      const r = l.result.reading;
      const read = r && r !== "none" ? data.readings.find((x) => x.id === r).name[lang].replace(/\s*\(.*\)$/, "") : t.noReading;
      // A reading that only repeats the label's own name says nothing.
      return [read === l.name[lang] ? "" : read, l.status === "provisional" ? t.provisional : ""].filter(Boolean).join(" · ");
    };
    for (const b of books) {
      block(`### ${mdText(b.title[lang])} {#book-${b.id}}`);
      block(`<div class="lg-book">`, paras(b.intro[lang]),
        ...b.labels.map((l) => {
          const id = esc(fullId(l.id, b.id));
          const name = nameOf(l, b.id);
          return [
            `<div class="lg-label">`,
            `<h4 class="lg-name" id="${id}">${esc(name)}<a class="headerlink" href="#${id}" title="${esc(t.permalink)}">&para;</a></h4>`,
            `<p class="lg-tag">${esc(tag(l))}</p>`,
            `<details class="lg-fold"><summary data-show="${esc(t.details)}" aria-label="${esc(`${name}: ${t.details}`)}"></summary>`,
            `<div class="lg-body">`,
            body(l, b.id, "h5"),
            `</div>`,
            `</details>`,
            `</div>`,
          ].join("\n");
        }),
        `</div>`);
    }
  }

  if (data.notes.length) {
    block(`## ${t.notes} {#notes}`);
    for (const n of data.notes) {
      block(`### ${mdText(n.title[lang])} {#note-${n.id}}`);
      block(`<div class="lg-notes">${paras(n.text[lang])}</div>`);
    }
  }

  if (source?.commit) {
    // No link: lawlean commits are not always on the public host.
    block(`<p class="lg-source">${t.source} <code>${esc(source.commit.slice(0, 7))}</code></p>`);
  }
  return `${out.join("\n\n")}\n`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  try {
    const { data, source } = load();
    if (process.argv.includes("--check")) {
      console.log(`labels: ok (${data.readings.length} readings, ${data.codebooks.reduce((n, b) => n + b.labels.length, 0)} finer labels, ${data.paths.length} paths, ${data.notes.length} notes)`);
    } else {
      process.stdout.write(JSON.stringify(Object.fromEntries(LANGS.map((l) => [l, render(data, l, source)]))));
    }
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
