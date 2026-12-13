// SPDX-License-Identifier: Apache-2.0
// The roadmap page: a Gantt-like chart without dates (columns are stages, rows are tracks) and the list
// behind it. Data: src/data/roadmap.yaml. Used by the mkdocs hook (mkdocs/hooks/roadmap.py runs this file
// and reads {en, ko} HTML); behaviour and styles are mkdocs/docs/assets/roadmap.{js,css}.
// Under the chart: the technology list (each technology lights up the cards that use it) and the
// technology still to be built; then the list of all items.
// The geometry is computed here, so cards and connectors are complete without JavaScript.
// Throws, and so fails the build, when an item or stage is unknown or an arrow would not point right.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

const roadmap = parse(readFileSync(fileURLToPath(new URL("../src/data/roadmap.yaml", import.meta.url)), "utf8"));

const T = {
  en: {
    h1: "Roadmap", lede: "Columns are stages of work, not dates.", as: "Status as of", all: "all", byStatus: "Filter by status", byTrack: "Filter by track", every: "All tracks",
    list: "All items", needs: "Builds on",
    chart: "Roadmap chart. Stages run left to right, one row per track. Lines go from an item to the items that build on it.", hint: "Point at or select an item to see what it builds on and what it unblocks.",
    unblocks: "Unblocks", none: "nothing", tech: "Technology", techPlanned: "Planned technology", undecided: "not decided yet", why: "Why it matters", stage: "Stage", close: "Close",
    status: { done: "done", doing: "in progress", planned: "planned" },
    techs: "Technologies", techNote: "Select a technology to light up the items that use it in the chart. A dashed one is only planned so far.",
    common: "all work", develop: "Technology still to build", developNote: "Parts with no ready-made tool, which this project has to build. Select one to light up its items.",
    related: "Items", lit: "{name}: {n} items lit in the chart.",
  },
  ko: {
    h1: "로드맵", lede: "가로축은 날짜가 아니라 작업 단계입니다.", as: "상태 기준일", all: "전체", byStatus: "상태로 거르기", byTrack: "갈래로 거르기", every: "모든 갈래",
    list: "전체 항목", needs: "바탕",
    chart: "로드맵 도표입니다. 단계는 왼쪽에서 오른쪽으로, 갈래는 줄마다 놓았습니다. 선은 한 항목에서 그것을 바탕으로 하는 항목으로 갑니다.", hint: "항목을 짚거나 고르면 무엇을 바탕으로 하고 무엇을 열어 주는지 보입니다.",
    unblocks: "이어지는 항목", none: "없음", tech: "사용 기술", techPlanned: "예정 기술", undecided: "미정", why: "필요한 이유", stage: "단계", close: "닫기",
    status: { done: "완료", doing: "진행 중", planned: "계획" },
    techs: "기술 목록", techNote: "기술을 누르면 위 도표에서 그 기술을 쓰는 항목이 표시됩니다. 점선은 아직 계획에만 있는 기술입니다.",
    common: "공통", develop: "더 개발해야 할 기술", developNote: "쓸 만한 기성 도구가 없어 이 프로젝트에서 만들어야 하는 부분입니다. 누르면 관련 항목이 표시됩니다.",
    related: "관련 항목", lit: "{name}: 도표에서 항목 {n}개를 표시했습니다.",
  },
};
const STATUSES = ["done", "doing", "planned"];

const items = roadmap.tracks.flatMap((t) => t.items.map((i) => ({ ...i, track: t.id })));
const column = (id) => roadmap.stages.findIndex((s) => s.id === id);
const byId = new Map(items.map((i) => [i.id, i]));
if (byId.size !== items.length) throw new Error("roadmap: duplicate item id");
for (const i of items) {
  if (column(i.stage) < 0) throw new Error(`roadmap: unknown stage ${i.stage} (${i.id})`);
  if (!Array.isArray(i.tech)) throw new Error(`roadmap: ${i.id} has no tech list`);
  for (const k of i.tech) if (!roadmap.technologies[k]) throw new Error(`roadmap: unknown technology ${k} (${i.id})`);
  if (!STATUSES.includes(i.status)) throw new Error(`roadmap: unknown status ${i.status} (${i.id})`);
  for (const n of i.needs ?? []) {
    const from = byId.get(n);
    if (!from) throw new Error(`roadmap: ${i.id} needs unknown item ${n}`);
    if (column(from.stage) >= column(i.stage)) throw new Error(`roadmap: ${i.id} needs ${n}, which is not in an earlier stage`);
  }
}
const grouped = roadmap.techGroups.flatMap((g) => g.tech);
for (const k of grouped) if (!roadmap.technologies[k]) throw new Error(`roadmap: techGroups name unknown technology ${k}`);
for (const k of Object.keys(roadmap.technologies)) {
  const n = grouped.filter((g) => g === k).length;
  if (n !== 1) throw new Error(`roadmap: technology ${k} is in ${n} techGroups, not one`);
}
for (const d of roadmap.develop) for (const n of d.items) if (!byId.has(n)) throw new Error(`roadmap: develop ${d.id} names unknown item ${n}`);

// Geometry in px. roadmap.css relies on the same card height and font size.
const SIDE = 116, PITCH = 173, CARD_W = 145, CARD_H = 34, SLOT = 38, PAD = 3, HEAD = 30;
const GUTTER = PITCH - CARD_W;
const WIDTH = SIDE + roadmap.stages.length * PITCH;

let height = HEAD;
const rows = roadmap.tracks.map((track) => {
  const used = roadmap.stages.map(() => 0);
  const cards = track.items.map((item) => {
    const col = column(item.stage);
    const slot = used[col]++;
    return { ...item, track: track.id, col, x: SIDE + col * PITCH + GUTTER / 2, y: height + PAD + slot * SLOT };
  });
  const row = { track, top: height, height: Math.max(...used) * SLOT + 2 * PAD - (SLOT - CARD_H), cards };
  height += row.height;
  return row;
});
const cards = rows.flatMap((r) => r.cards);
const placed = new Map(cards.map((c) => [c.id, c]));

// Right-angle path with rounded corners through the given points.
const path = (pts) => {
  const p = pts.filter((q, i) => !i || q[0] !== pts[i - 1][0] || q[1] !== pts[i - 1][1]);
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 1; i < p.length - 1; i++) {
    const [a, b, c] = [p[i - 1], p[i], p[i + 1]];
    const toward = (q) => {
      const len = Math.hypot(q[0] - b[0], q[1] - b[1]);
      const r = Math.min(6, len / 2) / (len || 1);
      return `${b[0] + (q[0] - b[0]) * r} ${b[1] + (q[1] - b[1]) * r}`;
    };
    d += ` L${toward(a)} Q${b[0]} ${b[1]} ${toward(c)}`;
  }
  return `${d} L${p[p.length - 1][0]} ${p[p.length - 1][1]}`;
};

// Each edge runs: out of the source, along a gutter, along a height free of cards, along the gutter before the target.
const edges = cards.flatMap((to) => (to.needs ?? []).map((id, n, all) => {
  const from = placed.get(id);
  const sx = from.x + CARD_W, tx = to.x;
  const sy = from.y + CARD_H / 2;
  const ty = to.y + CARD_H / 2 + (n - (all.length - 1) / 2) * 9;
  const between = cards.filter((c) => c.col > from.col && c.col < to.col);
  const free = (y) => between.every((c) => y < c.y - 2 || y > c.y + CARD_H + 2);
  // Different sources get their own track inside a gutter.
  const shift = ((cards.indexOf(from) % 5) - 2) * 4;
  let pts;
  if (to.col === from.col + 1) {
    const gx = sx + GUTTER / 2 + shift;
    pts = [[sx, sy], [gx, sy], [gx, ty], [tx, ty]];
  } else {
    const lane = [ty, sy, to.y - 3, to.y + CARD_H + 3, from.y + CARD_H + 3, from.y - 3].find(free) ?? to.y - 3;
    const g1 = sx + GUTTER / 2 + shift, g2 = tx - GUTTER / 2 + shift;
    pts = [[sx, sy], [g1, sy], [g1, lane], [g2, lane], [g2, ty], [tx, ty]];
  }
  return { from: id, to: to.id, d: path(pts) };
}));

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function render(lang) {
  const t = T[lang];
  const name = (o) => esc(o.name[lang]);
  const dot = (status) => `<i class="gt-dot ${status}" aria-hidden="true"></i>`;
  const techLabel = (i) => (i.status === "planned" ? t.techPlanned : t.tech);
  const tech = (i) => i.tech.map((k) => roadmap.technologies[k][lang]).join(" · ") || t.undecided;
  const label = (c) => `${c.name[lang]}. ${t.status[c.status]}. ${t.stage}: ${roadmap.stages[c.col].name[lang]}.`;
  const data = Object.fromEntries(items.map((i) => [i.id, {
    name: i.name[lang], status: i.status, statusName: t.status[i.status], what: i.what[lang], why: i.why[lang], tech: tech(i), techLabel: techLabel(i),
    needs: i.needs ?? [], unblocks: items.filter((o) => o.needs?.includes(i.id)).map((o) => o.id),
    place: `${roadmap.tracks.find((tr) => tr.id === i.track).name[lang]} · ${roadmap.stages[column(i.stage)].name[lang]}`,
  }]));
  const chart = [
    `<div class="gt-scroll" role="region" aria-label="${esc(t.chart)}">`,
    `<div class="gt-canvas" style="width:${WIDTH}px;height:${height}px">`,
    `<div class="gt-side" style="width:${SIDE}px;height:${height}px">`,
    ...rows.map((r) => `<div class="gt-track" data-row="${r.track.id}" style="top:${r.top}px;height:${r.height}px">${name(r.track)}</div>`),
    `</div>`,
    ...rows.map((r) => `<div class="gt-band ${r.track.id}" style="top:${r.top}px;height:${r.height}px"></div>`),
    ...roadmap.stages.map((s, i) => `<div class="gt-stage" style="left:${SIDE + i * PITCH + GUTTER / 2}px;width:${CARD_W}px"><span>${i + 1}</span> ${name(s)}</div>`),
    `<svg class="gt-edges" width="${WIDTH}" height="${height}" viewBox="0 0 ${WIDTH} ${height}" style="width:${WIDTH}px;height:${height}px" aria-hidden="true">`,
    ...edges.map((e) => `<path d="${e.d}" data-from="${e.from}" data-to="${e.to}"/>`),
    `</svg>`,
    ...cards.map((c) => `<a class="gt-card ${c.status}" href="#item-${c.id}" data-id="${c.id}" data-track="${c.track}" data-status="${c.status}" aria-label="${esc(label(c))}" style="left:${c.x}px;top:${c.y}px;width:${CARD_W}px;height:${CARD_H}px"><span>${name(c)}</span></a>`),
    `</div></div>`,
  ];
  // A button lights up the given items; the title keeps their names for readers without JavaScript.
  const chip = (label, ids, extra = "", count = true) => `<button type="button" class="gt-chip${extra}" data-items="${ids.join(" ")}" data-name="${esc(label)}" aria-pressed="false" title="${esc(ids.map((n) => byId.get(n).name[lang]).join(", "))}">${esc(label)}${count ? ` <span>${ids.length}</span>` : ""}</button>`;
  const techs = [
    `<div class="gt-techs"><h2>${t.techs}</h2><p class="gt-note">${t.techNote}</p><dl>`,
    ...roadmap.techGroups.map((g) => `<dt>${name(g)}</dt><dd>${g.tech.map((k) => {
      const label = roadmap.technologies[k][lang];
      const users = items.filter((i) => i.tech.includes(k));
      if (!users.length) return `<span class="gt-chip common">${esc(label)} <span>${t.common}</span></span>`;
      return chip(label, users.map((i) => i.id), users.every((i) => i.status === "planned") ? " planned" : "");
    }).join("")}</dd>`),
    `</dl></div>`,
    `<div class="gt-dev"><h2>${t.develop}</h2><p class="gt-note">${t.developNote}</p><ul>`,
    ...roadmap.develop.map((d) => `<li>${chip(d.name[lang], d.items, "", false)}<div>${esc(d.what[lang])}<small>${t.related}: ${d.items.map((n) => `<a href="#item-${n}">${name(byId.get(n))}</a>`).join(", ")}</small></div></li>`),
    `</ul></div>`,
  ];
  const list = roadmap.tracks.map((track) => [
    `<div class="gt-group" id="track-${track.id}"><h3>${name(track)}</h3><ul>`,
    ...[...track.items].sort((a, b) => column(a.stage) - column(b.stage)).map((i) => [
      `<li id="item-${i.id}"><h4>${name(i)}</h4>`,
      `<span>${dot(i.status)}${t.status[i.status]} · ${name(roadmap.stages[column(i.stage)])}</span>`,
      `<div>${esc(i.what[lang])} ${esc(i.why[lang])}`,
      `<small>${techLabel(i)}: ${esc(tech(i))}</small>`,
      i.needs ? `<small>${t.needs}: ${i.needs.map((n) => name(byId.get(n))).join(", ")}</small>` : "",
      `</div></li>`,
    ].join("")),
    `</ul></div>`,
  ].join("\n"));
  return [
    `<div class="gt-page">`,
    `<div class="gt-head"><h1>${t.h1}</h1><p>${t.lede} ${t.as} ${esc(roadmap.updated)}.</p></div>`,
    `<div class="gt-bar"><div class="gt-legend">`,
    ...STATUSES.map((s) => `<span>${dot(s)}${t.status[s]}</span>`),
    `</div>`,
    `<div class="gt-filters" hidden><div role="group" aria-label="${t.byStatus}"><button type="button" data-status="" aria-pressed="true">${t.all}</button>`,
    ...STATUSES.map((s) => `<button type="button" data-status="${s}" aria-pressed="false">${t.status[s]}</button>`),
    `</div><select aria-label="${t.byTrack}"><option value="">${t.every}</option>`,
    ...roadmap.tracks.map((tr) => `<option value="${tr.id}">${name(tr)}</option>`),
    `</select></div></div>`,
    `<div class="gt" data-gantt>`,
    ...chart,
    `<div class="gt-panel" hidden><p class="gt-hint">${t.hint}</p>`,
    `<div class="gt-detail" hidden><div><h2></h2><p class="gt-meta"><i class="gt-dot" aria-hidden="true"></i><span></span></p><p class="gt-what"></p></div>`,
    `<dl><dt>${t.why}</dt><dd class="gt-why"></dd><dt class="gt-tech-label"></dt><dd class="gt-tech"></dd><dt class="gt-up">${t.needs}</dt><dd class="gt-needs"></dd><dt class="gt-down">${t.unblocks}</dt><dd class="gt-unblocks"></dd></dl>`,
    `<button type="button" class="gt-close">${t.close}</button></div>`,
    `<script type="application/json" class="gt-data">${JSON.stringify({ items: data, none: t.none, lit: t.lit }).replace(/</g, "\\u003c")}</script>`,
    `</div></div>`,
    ...techs,
    `<div class="gt-list"><h2>${t.list}</h2>`,
    ...list,
    `</div></div>`,
  ].join("\n");
}

process.stdout.write(JSON.stringify({ en: render("en"), ko: render("ko") }));
