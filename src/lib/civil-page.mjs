// SPDX-License-Identifier: Apache-2.0
// The self-check page: questions from facts.json, the answer from table.json, the reasons from articles.json.
// All legal content is data. This file builds the interface and calls the walker and the date module.
import table from "../data/civil-minor/table.json";
import facts from "../data/civil-minor/facts.json";
import articlesFile from "../data/civil-minor/articles.json";
import { buildIndex, lookup, traceArticles, walk } from "./civil-walk.mjs";
import { helperFor, todayIso } from "./civil-dates.mjs";
import { CHOICE_RULES, COPY } from "./civil-copy.mjs";

const index = buildIndex(table);

/** Element builder; text is always set as text, never as markup. */
function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v === null || v === undefined) continue;
    if (k === "class") el.className = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false) el.append(kid);
  return el;
}

/** Article text of articles.json: paragraphs split by a blank line, markdown bold and escapes removed. */
function articleText(text) {
  return text.split("\n\n").map((para) =>
    h("p", { class: "ck-law-p" }, para.replace(/\*\*/g, "").replace(/\\([.])/g, "$1")));
}

export function mount(root, lang) {
  const t = COPY[lang];
  const L = (o) => o[lang];
  const given = {};
  const dates = {};
  const cards = new Map();
  const list = root.querySelector("[data-ck-questions]");
  const result = root.querySelector("[data-ck-result]");
  const count = root.querySelector("[data-ck-count]");
  const reset = root.querySelector("[data-ck-reset]");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  function card(f) {
    const answerText = (a) => L(a);
    const radios = f.answers.map((a) => {
      const id = `ck-${f.id}-${a.value}`;
      return h("label", { class: "ck-opt", for: id },
        h("input", {
          type: "radio", name: f.id, value: String(a.value), id,
          onchange: () => { given[f.id] = a.value; update(); },
        }),
        h("span", {}, answerText(a)));
    });
    const kids = [
      h("legend", {}, h("span", { class: "ck-art", lang: "ko" }, f.article), h("span", { class: "ck-qtext" }, L(f))),
      h("div", { class: "ck-answers" }, radios),
    ];
    const helper = helperFor(f);
    if (helper) kids.push(dateHelper(f, helper));
    return h("fieldset", { class: "ck-q", "data-fact": f.id }, kids);
  }

  function dateHelper(f, helper) {
    const out = h("p", { class: "ck-dates-out", "aria-live": "polite" });
    const use = h("button", { type: "button", class: "ck-btn", hidden: true }, t.useAnswer);
    let value = null;
    const values = (dates[f.id] ??= {});
    const refresh = () => {
      value = helper.compute(values);
      const filled = helper.inputs.every((i) => values[i.key]);
      use.hidden = value === null;
      out.textContent = value !== null
        ? t.dateResult(L(f.answers.find((a) => a.value === value)))
        : filled ? t.dateOpen : "";
    };
    use.addEventListener("click", () => {
      if (value === null) return;
      given[f.id] = value;
      update();
      root.querySelector(`#ck-${f.id}-${value}`)?.focus();
    });
    const fields = helper.inputs.map((i) => {
      if (i.today && !values[i.key]) values[i.key] = todayIso();
      return h("label", { class: "ck-date" },
        h("span", {}, L(i)),
        h("input", {
          type: "date", name: `${f.id}-${i.key}`, value: values[i.key] ?? "",
          oninput: (e) => { values[i.key] = e.target.value; refresh(); },
        }));
    });
    const d = h("details", { class: "ck-dates" },
      h("summary", {}, t.dates), h("p", { class: "ck-small" }, t.datesNote),
      h("div", { class: "ck-date-row" }, fields), out, use,
      h("p", { class: "ck-small ck-basis" }, t.countedBy, " ",
        h("span", { lang: "ko" }, helper.articles.join(", ")), ". ",
        h("span", { lang: "en" }, helper.boundary)));
    refresh();
    return d;
  }

  function update() {
    const w = walk(facts, given);
    // answers of questions that no longer matter are forgotten
    for (const id of Object.keys(given)) if (!(id in w.answers)) delete given[id];
    const ids = new Set(w.shown.map((f) => f.id));
    for (const [id, el] of cards) if (!ids.has(id)) { el.remove(); cards.delete(id); }
    let prev = null;
    for (const f of w.shown) {
      let el = cards.get(f.id);
      if (!el) { el = card(f); cards.set(f.id, el); }
      if (prev ? prev.nextElementSibling !== el : list.firstElementChild !== el) {
        prev ? prev.after(el) : list.prepend(el);
      }
      for (const r of el.querySelectorAll("input[type=radio]")) r.checked = given[f.id] === Number(r.value);
      el.classList.toggle("ck-current", w.next?.id === f.id);
      prev = el;
    }
    const n = Object.keys(w.answers).length;
    count.textContent = t.progress(n);
    reset.hidden = n === 0;
    if (w.complete) showResult(w.answers); else hideResult();
  }

  function hideResult() {
    result.hidden = true;
    result.replaceChildren();
    delete result.dataset.kind;
  }

  function showResult(answers) {
    const d = lookup(table, index, answers);
    if (!d) throw new Error("no row for these answers");
    const wasHidden = result.hidden;
    const o = d.outcome;
    const detail = o.reason ?? o.cause ?? "";
    result.dataset.kind = o.kind;
    result.dataset.detail = detail;
    result.dataset.trace = d.trace.join(" ");
    const used = traceArticles(facts, d);
    const usedRules = new Set(d.trace);
    const reasons = used.map((e) => {
      const a = articlesFile.articles[e.key];
      return h("li", { class: "ck-why-item", "data-article": e.key },
        h("h4", {}, h("span", { lang: "ko" }, e.key), a ? h("span", { class: "ck-law-title", lang: "ko" }, ` ${a.title}`) : null),
        h("ul", { class: "ck-reasons" }, e.rules.map((r) =>
          h("li", { class: "ck-reason", "data-label": r.article, "data-rule": r.id },
            h("span", { class: "ck-art", lang: "ko" }, r.article), " ", L(r)))),
        a ? h("div", { class: "ck-law", lang: "ko" }, articleText(a.text)) : null);
    });
    const choices = table.params.map((p) => {
      const c = t.choices[p.id];
      const mattered = (CHOICE_RULES[p.id] ?? []).some((r) => usedRules.has(r));
      return h("li", { class: `ck-choice${mattered ? " ck-mattered" : ""}`, "data-choice": p.id },
        h("b", {}, c.title, " ", h("span", { class: "ck-art", lang: "ko" }, p.article)),
        mattered ? h("span", { class: "ck-tag" }, t.choiceMattered) : null,
        h("p", {}, c.text.replace(/\{years:(\w+)\}/g, (_, id) => String(facts.facts.find((x) => x.id === id).derivation.years))));
    });
    result.replaceChildren(
      h("h2", { class: "ck-h2", id: "ck-result-title" }, t.resultTitle),
      h("div", { class: "ck-outcome" },
        h("p", { class: "ck-kind", "data-ck-kind": o.kind }, t.outcomes[o.kind]),
        h("p", { class: "ck-outcome-text" }, L(d)),
        h("p", { class: "ck-small" }, t.outcomeNote[o.kind])),
      h("h3", { class: "ck-h3" }, t.why), h("p", { class: "ck-small" }, t.whyHint),
      h("ol", { class: "ck-why" }, reasons),
      h("h3", { class: "ck-h3" }, t.choicesTitle), h("p", { class: "ck-small" }, t.choicesLead),
      h("ul", { class: "ck-choices" }, choices));
    result.hidden = false;
    if (wasHidden) result.scrollIntoView({ block: "start", behavior: reduce.matches ? "auto" : "smooth" });
  }

  reset.addEventListener("click", () => {
    for (const k of Object.keys(given)) delete given[k];
    update();
    list.querySelector("input[type=radio]")?.focus();
    window.scrollTo({ top: root.offsetTop, behavior: "auto" });
  });
  update();
  root.dataset.ready = "true";
}
