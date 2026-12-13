// SPDX-License-Identifier: Apache-2.0
// The reference explorer on /showcase/: one statute's article map and, per article, what the
// viewer's reference panel lists. Pure string rendering, used at build time and in the browser.
import data from "../data/viewer-pipa.json";
import type { Lang } from "../site";

type Ref = [src: string, dst: string | null, kind: string, to?: string];
const refs = data.refs as unknown as Ref[];
const laws = data.laws as Record<string, string>;

const T = {
  en: {
    cites: "Cites in this Act", other: "Cites other statutes", cited: "Cited by, in this Act",
    deleg: "Leaves to lower rules", mutatis: "Applies other provisions mutatis mutandis (준용)",
    terms: "Defined terms used", none: "None found", official: "Read the text on law.go.kr",
    unnamed: "statute", target: "targets not resolved",
  },
  ko: {
    cites: "이 법 안에서 인용", other: "다른 법령 인용", cited: "이 법 안에서 인용하는 곳",
    deleg: "하위 규정에 맡김", mutatis: "다른 규정을 준용",
    terms: "쓰인 정의 용어", none: "찾은 것 없음", official: "law.go.kr 에서 원문 읽기",
    unnamed: "법령", target: "대상은 아직 연결하지 않음",
  },
};

const KO_ITEMS = "가나다라마바사아자차카타파하";
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const articleOf = (uid: string) => uid.split(".")[0];

/** "A15.P1.I2" as "art. 15(1) item 2" or "제15조 제1항 제2호". */
export function label(uid: string, lang: Lang): string {
  const out = uid.split(".").map((part) => {
    const [n, branch] = part.slice(1).split("_");
    const b = branch ? (lang === "ko" ? `의${branch}` : `-${branch}`) : "";
    if (lang === "ko") {
      if (part[0] === "A") return `제${n}조${b}`;
      if (part[0] === "P") return ` 제${n}항${b}`;
      if (part[0] === "I") return ` 제${n}호${b}`;
      return ` ${KO_ITEMS[Number(n) - 1] ?? n}목${b}`;
    }
    if (part[0] === "A") return `art. ${n}${b}`;
    if (part[0] === "P") return `(${n}${b})`;
    return part[0] === "I" ? ` item ${n}${b}` : ` sub-item ${n}${b}`;
  });
  return out.join("");
}

const incoming = new Map<string, number>();
for (const [src, dst] of refs) {
  if (dst && data.articles.includes(articleOf(dst)) && articleOf(src) !== articleOf(dst))
    incoming.set(articleOf(dst), (incoming.get(articleOf(dst)) ?? 0) + 1);
}

/** One button per article; the shade shows how often other articles cite it. */
export function renderMap(current: string, lang: Lang): string {
  return data.articles.map((a) => {
    const n = incoming.get(a) ?? 0;
    const shade = n === 0 ? 0 : n < 3 ? 1 : n < 8 ? 2 : 3;
    const [no, branch] = a.slice(1).split("_");
    const name = `${label(a, lang)}, ${lang === "ko" ? `다른 조문의 인용 ${n}건` : `cited ${n} times by other articles`}`;
    return `<button type="button" data-a="${a}" class="s${shade}" aria-pressed="${a === current}" title="${name}" aria-label="${name}">${no}${branch ? `<sub>${branch}</sub>` : ""}</button>`;
  }).join("");
}

export function renderArticle(article: string, lang: Lang): string {
  const t = T[lang];
  const here = (uid: string) => articleOf(uid) === article;
  const inAct = (uid: string) => data.articles.includes(articleOf(uid));
  const from = (uid: string) => `<span class="ex-from">${label(uid, lang)}</span>`;
  const jump = (uid: string) => `<button type="button" data-a="${articleOf(uid)}">${label(uid, lang)}</button>`;
  const list = (title: string, items: string[]) =>
    `<section><h4>${title} <span>${items.length}</span></h4>${items.length
      ? `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>` : `<p class="ex-none">${t.none}</p>`}</section>`;

  const own = refs.filter(([src]) => here(src));
  const resolved = own.filter((r) => r[1] && r[2] !== "delegation");
  const cites = resolved.filter((r) => inAct(r[1]!)).map(([src, dst]) => `${from(src)} → ${jump(dst!)}`);
  const other = resolved.filter((r) => !inAct(r[1]!)).map(([src, dst]) => {
    const [law, ...rest] = dst!.split(".");
    const name = laws[law] ? esc(laws[law]) : `${t.unnamed} ${law.slice(1)}`;
    return `${from(src)} → ${name}${rest.length ? ` ${label(rest.join("."), lang)}` : ""}`;
  });
  const cited = refs.filter(([src, dst]) => dst && here(dst) && !here(src))
    .map(([src, dst]) => `${jump(src)} → ${from(dst!)}`);
  const deleg = own.filter((r) => r[2] === "delegation")
    .map(([src, , , to]) => `${from(src)} → <span lang="ko">${esc(to ?? "")}</span>`);
  const mutatis = own.filter((r) => r[2] === "mutatis").map(([src]) => `${from(src)} (${t.target})`);
  const terms = Object.entries(data.terms as Record<string, string[]>)
    .filter(([, uses]) => uses.some(here)).map(([term]) => `<li lang="ko">${esc(term)}</li>`);

  const [no, branch] = article.slice(1).split("_");
  const url = `https://www.law.go.kr/법령/개인정보보호법/제${no}조${branch ? `의${branch}` : ""}`;
  return `<header><h3>${label(article, lang)}</h3><a href="${encodeURI(url)}">${t.official}</a></header>
<div class="ex-cols">${list(t.cites, cites)}${list(t.cited, cited)}${list(t.other, other)}${list(t.deleg, deleg)}${mutatis.length ? list(t.mutatis, mutatis) : ""}</div>
<section class="ex-terms"><h4>${t.terms} <span>${terms.length}</span></h4>${terms.length ? `<ul>${terms.join("")}</ul>` : `<p class="ex-none">${t.none}</p>`}</section>`;
}
