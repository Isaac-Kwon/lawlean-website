// SPDX-License-Identifier: Apache-2.0
// Element-by-element comparison of 개인정보 보호법 제15조 ①②③ with its hand-written Lean.
//
// Data: src/data/interpretation.yaml. Lean: the copy in mkdocs/snippets (npm run sync:snippets).
// Used by the mkdocs hook (mkdocs/hooks/interpretation.py runs `node scripts/interpretation.mjs`) and by the
// Astro /showcase/ pages (import). Throws, and so fails either build, when the data and the Lean disagree.
// `node scripts/interpretation.mjs --check` runs the checks alone.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

// The repository root. Paths are not taken from import.meta.url: Astro bundles this module elsewhere.
const root = `${process.cwd().replace(/\\/g, "/").replace(/\/$/, "")}/`;
export const LEAN_PATH = "lean/Lawlean/Examples/PIPA_A15_Reading.lean";
const leanFile = `${root}mkdocs/snippets/${LEAN_PATH}`;
const dataFile = `${root}src/data/interpretation.yaml`;

const T = {
  en: {
    hint: "Point at a part of the statute to see where it is in the Lean, or the reverse. Click to keep it.",
    textHead: "Statute", leanHead: "Lean 4",
    clear: "Clear",
    rel: "Relations", links: "Links", words: "In the text", where: "Appears in",
    none: "Not in the Lean", noneTitle: "No counterpart in the Lean",
    legendLinked: "word with a Lean element",
    legendNone: "word not in the Lean",
    legendPlain: "plain: carried by the structure (endings, ∧, ∨, variables)",
    lean: "Lean",
    decree: "Decree",
    declared: "Declared in this file",
    from: { term: "defined in this file", defined: "from Examples/SymPIPA.lean", base: "from Lawlean.Base", role: "from Lawlean.Sym" },
    title: "제15조 (개인정보의 수집ㆍ이용)",
    defTitle: "제2조 (정의)",
    decreeTitle: "시행령 제14조의2 (개인정보의 추가적인 이용ㆍ제공의 기준 등)",
  },
  ko: {
    hint: "조문의 한 부분에 마우스를 올리면 대응하는 Lean 이 표시됩니다. 반대쪽도 됩니다. 누르면 고정됩니다.",
    textHead: "조문", leanHead: "Lean 4",
    clear: "지우기",
    rel: "관계", links: "잇는 것", words: "조문의 말", where: "나오는 곳",
    none: "Lean 에 없음", noneTitle: "Lean 에 대응하는 것이 없음",
    legendLinked: "Lean 요소가 있는 말",
    legendNone: "Lean 에 없는 말",
    legendPlain: "표시 없음: 구조가 나타내는 말 (어미, ∧, ∨, 변수)",
    lean: "Lean",
    decree: "시행령",
    declared: "이 파일에서 선언",
    from: { term: "이 파일에서 정의", defined: "Examples/SymPIPA.lean 에서", base: "Lawlean.Base 에서", role: "Lawlean.Sym 에서" },
    title: "제15조 (개인정보의 수집ㆍ이용)",
    defTitle: "제2조 (정의)",
    decreeTitle: "시행령 제14조의2 (개인정보의 추가적인 이용ㆍ제공의 기준 등)",
  },
};

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const isKo = (k) => /[가-힣]/.test(k);
const tokenOf = (key, el) => el.lean ?? (isKo(key) ? `«${key}»` : key);

/** Split marked-up unit text into segments. */
function segments(text) {
  const out = [];
  const re = /\[([^\]|]+)\|([^\]]+)\]|\{([^}|]+)\|([^}]+)\}/g;
  let pos = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > pos) out.push({ text: text.slice(pos, m.index) });
    if (m[1] !== undefined) out.push({ text: m[1], keys: m[2].trim().split(/\s+/) });
    else out.push({ text: m[3], note: m[4].trim() });
    pos = m.index + m[0].length;
  }
  if (pos < text.length) out.push({ text: text.slice(pos) });
  return out;
}

/** Top-level blocks of the Lean file: name → lines (doc comments excluded). */
function declarations(lean) {
  const lines = lean.split("\n").map((l) => l.replace(/\r$/, ""));
  const decls = new Map();
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(?:def|theorem|opaque|inductive|abbrev)\s+(\S+)/);
    if (!m) continue;
    const body = [lines[i]];
    for (let j = i + 1; j < lines.length; j++) {
      const l = lines[j];
      if (l.trim() === "" || /^\S/.test(l)) break;
      body.push(l);
    }
    decls.set(m[1], body);
  }
  return decls;
}

const TOKEN = /--.*$|"(?:[^"\\]|\\.)*"|«[^»]+»|\.?[A-Za-z_][\w.']*|\s+|./gu;
const KEYWORDS = new Set(["def", "theorem", "opaque", "inductive", "abbrev", "fun", "where", "deriving", "let"]);

/** Atoms `«P» ["uid"] w v1 v2 …` of one declaration. */
function atoms(lines) {
  const toks = lines.join("\n").match(TOKEN).filter((t) => !/^\s+$/.test(t) && !t.startsWith("--"));
  const out = [];
  for (let i = 0; i < toks.length; i++) {
    if (!toks[i].startsWith("«")) continue;
    let j = i + 1;
    if (toks[j]?.startsWith('"')) j++;
    if (toks[j] !== "w") continue;
    const args = [];
    for (j++; j < toks.length && /^[a-z]'?$/.test(toks[j]) && toks[j] !== "w"; j++) args.push(toks[j]);
    if (args.length) out.push({ p: toks[i], args });
  }
  return out;
}

let cache;
export function load() {
  if (cache) return cache;
  const data = parseYaml(readFileSync(dataFile, "utf8"));
  const lean = readFileSync(leanFile, "utf8").replace(/\r\n/g, "\n");
  const decls = declarations(lean);
  const errors = [];

  // Statute text: the `Source` literals of the Lean file (lawlean checks them against the corpus).
  const sources = new Map();
  for (const m of lean.matchAll(/:= ⟨"([^"]+)", "((?:[^"\\]|\\.)*)"⟩/g)) sources.set(m[1], m[2].replace(/\\"/g, '"'));

  const elements = data.elements;
  const tokenKey = new Map();
  for (const [key, el] of Object.entries(elements)) {
    const tok = tokenOf(key, el);
    if (tokenKey.has(tok)) errors.push(`token ${tok} belongs to two keys`);
    tokenKey.set(tok, key);
    const re = tok.startsWith("«") ? tok : new RegExp(`(?<![\\w.])${tok.replace(/\./g, "\\.")}(?![\\w'])`);
    if (!(typeof re === "string" ? lean.includes(re) : re.test(lean))) errors.push(`element ${key}: ${tok} is not in ${LEAN_PATH}`);
    if (["noun", "event", "relation", "open", "phrase"].includes(el.group) && !decls.has(tok))
      errors.push(`element ${key}: no declaration of ${tok} in ${LEAN_PATH}`);
    if (!data.groups[el.group]) errors.push(`element ${key}: unknown group ${el.group}`);
  }

  const units = data.units.map((u) => {
    const segs = segments(u.text);
    const plain = segs.map((s) => s.text).join("");
    const src = sources.get(u.id);
    if (src === undefined) errors.push(`${u.id}: no Source literal in ${LEAN_PATH}`);
    else if (plain !== src) errors.push(`${u.id}: text differs from the Source literal\n  data: ${plain}\n  lean: ${src}`);
    for (const s of segs) {
      for (const k of s.keys ?? []) if (!elements[k]) errors.push(`${u.id}: unknown key ${k}`);
      if (s.note && !data.notes[s.note]) errors.push(`${u.id}: unknown note ${s.note}`);
    }
    const code = u.code.map((ref) => {
      const [name, arm] = ref.split("|");
      let lines = decls.get(name);
      if (!lines) { errors.push(`${u.id}: declaration ${name} not found`); return []; }
      if (arm) {
        const at = lines.findIndex((l) => l.trimStart().startsWith(`| ${arm} `));
        if (at < 0) { errors.push(`${u.id}: ${name} has no case ${arm}`); return []; }
        let end = at + 1;
        while (end < lines.length && !lines[end].trimStart().startsWith("| ")) end++;
        lines = lines.slice(at, end);
      }
      for (const t of lines.join("\n").match(/«[^»]+»/g) ?? [])
        if (!tokenKey.has(t)) errors.push(`${u.id}: ${t} in the shown Lean has no element`);
      return lines;
    });
    return { ...u, segs, code };
  });
  if (errors.length) throw new Error(`interpretation: ${errors.length} problem(s)\n- ${errors.join("\n- ")}`);

  // Relations, read from the atoms of every declaration. In a `Ground` x, i, c are the controller,
  // the information and the collection (see the file), so they are typed even when not stated.
  const defaults = { x: "«개인정보처리자»", i: "«개인정보»", c: "«수집»" };
  const sortlike = new Set(["«정보주체»"]);
  const rels = new Map(); // token → Set of relation tokens
  const links = new Map(); // relation token → Set of "a → b"
  for (const lines of decls.values()) {
    const as = atoms(lines);
    const sorts = new Map();
    const add = (v, s) => sorts.set(v, new Set([...(sorts.get(v) ?? []), s]));
    const open = (p) => elements[tokenKey.get(p)]?.group === "open";
    for (const a of as) if ((a.args.length === 1 && !open(a.p)) || sortlike.has(a.p)) add(a.args[0], a.p);
    for (const [v, s] of Object.entries(defaults)) if (!sorts.has(v) && as.some((a) => a.args.includes(v))) add(v, s);
    for (const a of as) {
      if (a.args.length < 2 || sortlike.has(a.p) || !tokenKey.has(a.p)) continue;
      const names = a.args.map((v) => [...(sorts.get(v) ?? [])]);
      a.args.forEach((v, n) => {
        for (const s of names[n]) rels.set(s, new Set([...(rels.get(s) ?? []), a.p]));
      });
      if (a.args.length === 2 && names[0].length && names[1].length)
        for (const l of names[0]) for (const r of names[1])
          links.set(a.p, new Set([...(links.get(a.p) ?? []), `${l} → ${r}`]));
    }
  }

  cache = { data, lean, decls, units, elements, tokenKey, rels, links };
  return cache;
}

function unitLabel(u, lang) {
  const [law, art, p, i] = u.id.split(".");
  if (art === "A2") return `${lang === "ko" ? "제2조" : "Art. 2"} ${p.slice(1).replace("_", "-")}${i ? u.label.slice(0, -1) : ""}`;
  const para = "①②③④⑤"[Number(p.slice(1)) - 1];
  const head = law === "L011468" ? `${T[lang].decree} ${para}` : para;
  return i ? `${head}${i.slice(1)}` : head;
}

function attrs(keys) {
  return `data-k="${esc(keys.join(" "))}" tabindex="0"`;
}

// `vars`: variable name → element key, for the declarations where a variable stands for a noun of the text.
function renderCode(lines, tokenKey, vars = {}) {
  return lines
    .map((line) =>
      (line.match(TOKEN) ?? [])
        .map((t) => {
          if (t.startsWith("--")) return `<span class="ix-cm">${esc(t)}</span>`;
          if (t.startsWith('"')) return `<span class="ix-str">${esc(t)}</span>`;
          const k = tokenKey.get(t) ?? (Object.hasOwn(vars, t) ? vars[t] : undefined);
          if (k) return `<span class="ix-x" ${attrs([k])}>${esc(t)}</span>`;
          if (KEYWORDS.has(t)) return `<span class="ix-kw">${esc(t)}</span>`;
          return esc(t);
        })
        .join(""),
    )
    .join("\n");
}

function renderSegs(segs, lang, notes) {
  return segs
    .map((s) => {
      if (s.keys) return `<span class="ix-w" ${attrs(s.keys)}>${esc(s.text)}</span>`;
      if (s.note)
        return `<span class="ix-none" tabindex="0" data-note="${esc(s.note)}" title="${esc(T[lang].noneTitle)}: ${esc(notes[s.note][lang])}">${esc(s.text)}</span>`;
      return esc(s.text);
    })
    .join("");
}

/** The comparison: the statute on the left, its Lean on the right, and an info panel (filled by interp.js). */
export function renderCompare(lang) {
  const { units, tokenKey, data } = load();
  const t = T[lang];
  const text = [];
  const code = [];
  let law = "";
  for (const u of units) {
    const [lawId, art] = u.id.split(".");
    const l = `${lawId}.${art}`;
    if (l !== law) {
      const title = esc(lawId === "L011468" ? t.decreeTitle : art === "A2" ? t.defTitle : t.title);
      text.push(`<p class="ix-art" lang="ko">${title}</p>`);
      code.push(`<p class="ix-art" lang="ko">${title}</p>`);
      law = l;
    }
    const item = (art === "A2" ? u.id.includes(".S") : u.id.includes(".I")) ? " ix-item" : "";
    const uid = esc(u.id.replace(/\./g, "-"));
    text.push(
      `<p class="ix-u ix-law${item}" id="ix-${uid}" data-u="${uid}" lang="ko"><span class="ix-lab">${esc(u.label)}</span> ${renderSegs(u.segs, lang, data.notes)}</p>`,
    );
    // In a `Ground` (the items of ①) x, i and c are the controller, the information and the collection.
    const vars = /\.A15\.P1\.I\d+$/.test(u.id)
      ? Object.fromEntries(Object.entries({ x: "«개인정보처리자»", i: "«개인정보»", c: "«수집»" }).map(([v, tok]) => [v, tokenKey.get(tok)]))
      : {};
    code.push(
      `<div class="ix-c" data-u="${uid}"><p class="ix-c-lab">${esc(unitLabel(u, lang))}</p>`,
      `<pre class="ix-code"><code>${u.code.map((c) => renderCode(c, tokenKey, vars)).join("\n\n")}</code></pre></div>`,
    );
  }
  return [
    `<div class="ix-cmp" data-ix>`,
    `<p class="ix-legend"><span class="ix-w">${esc(t.legendLinked)}</span> <span class="ix-none">${esc(t.legendNone)}</span> <span>${esc(t.legendPlain)}</span></p>`,
    `<div class="ix-split">`,
    `<div class="ix-col"><p class="ix-col-h">${esc(t.textHead)}</p><div class="ix-text">`,
    ...text,
    `</div></div>`,
    `<div class="ix-col ix-side"><p class="ix-col-h">${esc(t.leanHead)}</p><div class="ix-lean" tabindex="-1">`,
    ...code,
    `</div>`,
    `<aside class="ix-info" aria-live="polite" hidden><p class="ix-hint">${esc(t.hint)}</p><div class="ix-info-body"></div><button type="button" class="ix-clear" hidden>${esc(t.clear)}</button></aside>`,
    `</div>`,
    `<svg class="ix-wires" aria-hidden="true"></svg>`,
    `</div>`,
    `</div>`,
  ].join("\n");
}

/** Glossary of the shared elements, grouped; the info panel copies its entries. */
export function renderVocab(lang) {
  const { units, elements, data, decls, rels, links } = load();
  const t = T[lang];
  const words = new Map();
  const where = new Map();
  const note = (k, label) => where.set(k, [...new Set([...(where.get(k) ?? []), label])]);
  for (const u of units) {
    const label = unitLabel(u, lang);
    for (const s of u.segs) for (const k of s.keys ?? []) {
      words.set(k, [...new Set([...(words.get(k) ?? []), s.text])]);
      note(k, label);
    }
    for (const lines of u.code) for (const m of lines.join("\n").matchAll(TOKEN)) {
      const k = cache.tokenKey.get(m[0]);
      if (k) note(k, label);
    }
  }
  const out = [`<div class="ix-vocab">`];
  for (const [g, gl] of Object.entries(data.groups)) {
    out.push(`<section class="ix-group"><p class="ix-group-h">${esc(gl[lang])}</p>`);
    for (const [k, el] of Object.entries(elements)) {
      if (el.group !== g) continue;
      const tok = tokenOf(k, el);
      const r = [...(rels.get(tok) ?? [])].filter((x) => x !== tok);
      const l = [...(links.get(tok) ?? [])];
      const decl = decls.get(tok);
      out.push(
        `<div class="ix-entry" data-entry="${esc(k)}" data-rel="${esc(r.map((x) => cache.tokenKey.get(x)).join(" "))}">`,
        `<p class="ix-entry-h"><code class="ix-x" ${attrs([k])}>${esc(tok)}</code>${words.has(k) ? ` <span lang="ko">${esc(words.get(k).join(" · "))}</span>` : ""}</p>`,
        `<p>${esc(el[lang])}</p>`,
        decl && decl.length === 1 && g !== "phrase"
          ? `<p class="ix-entry-m"><code>${esc(decl[0])}</code></p>`
          : t.from[g]
            ? `<p class="ix-entry-m">${esc(t.from[g])}</p>`
            : "",
        r.length ? `<p class="ix-entry-m"><b>${esc(t.rel)}</b> ${r.map(esc).join(" ")}</p>` : "",
        l.length ? `<p class="ix-entry-m"><b>${esc(t.links)}</b> ${l.map(esc).join(", ")}</p>` : "",
        where.has(k) ? `<p class="ix-entry-m"><b>${esc(t.where)}</b> ${where.get(k).map(esc).join(" ")}</p>` : "",
        `</div>`,
      );
    }
    out.push(`</section>`);
  }
  out.push(`<section class="ix-group"><p class="ix-group-h">${esc(t.none)}</p>`);
  for (const [k, n] of Object.entries(data.notes))
    out.push(`<div class="ix-entry" data-entry="note:${esc(k)}"><p>${esc(n[lang])}</p></div>`);
  out.push(`</section></div>`);
  return out.join("\n");
}

/** One declaration as a code block, its elements marked like in the comparison. */
export function declHtml(...names) {
  const { tokenKey } = load();
  return `<pre class="ix-code ix-decl"><code>${names.map((n) => renderCode(declText(n).split("\n"), tokenKey)).join("\n\n")}</code></pre>`;
}

/** Exact lines of named declarations, for showing a norm outside the comparison. */
export function declText(...names) {
  const { decls } = load();
  return names.map((n) => {
    const d = decls.get(n);
    if (!d) throw new Error(`interpretation: declaration ${n} not found`);
    return d.join("\n");
  }).join("\n\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  load();
  if (process.argv.includes("--check")) {
    console.log(`interpretation: ${cache.units.length} units match ${LEAN_PATH}`);
  } else {
    const out = { decls: {} };
    for (const lang of ["en", "ko"]) out[lang] = { compare: renderCompare(lang), vocab: renderVocab(lang) };
    for (const name of cache.decls.keys()) out.decls[name] = declHtml(name);
    process.stdout.write(JSON.stringify(out));
  }
}
