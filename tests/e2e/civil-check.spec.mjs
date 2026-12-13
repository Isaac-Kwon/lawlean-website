// SPDX-License-Identifier: Apache-2.0
// End to end: the 30 situations of lawlean tests/lean/test_civil_minor.py are run through the page, in both
// languages, and must give the outcome, the reason and the articles of the decision table.
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const json = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const { situations, source } = json("./civil-minor-situations.json");
const table = json("../../src/data/civil-minor/table.json");
const facts = json("../../src/data/civil-minor/facts.json");
const articles = json("../../src/data/civil-minor/articles.json").articles;

// An independent lookup (the test must not share code with the page).
function holds(c, a) {
  if (c.op === "true") return true;
  if (c.op === "eq") return a[c.fact] === c.value;
  if (c.op === "ne") return a[c.fact] !== c.value;
  const r = (c.args ?? []).map((x) => holds(x, a));
  return c.op === "and" ? r.every(Boolean) : c.op === "or" ? r.some(Boolean) : !r[0];
}
function expected(given) {
  const ans = {}, asked = [], row = [];
  for (const f of facts.facts) {
    if (holds(f.relevant, ans)) { const v = given[f.id] ?? 0; ans[f.id] = v; asked.push(f.id); row.push(v); } else row.push(null);
  }
  const hit = table.rows.filter((r) => r.slice(0, -1).every((v, i) => v === row[i]));
  expect(hit).toHaveLength(1);
  return { decision: table.decisions[hit[0].at(-1)], asked };
}

const PATH = { en: "self-check/", ko: "ko/self-check/" };

test("the source of the situations is recorded", () => {
  expect(source.file).toBe("tests/lean/test_civil_minor.py");
  expect(source.commit).toMatch(/^[0-9a-f]{40}$/);
  expect(situations).toHaveLength(30);
});

for (const lang of ["en", "ko"]) {
  for (const s of situations) {
    test(`${lang} ${s.id}: ${s.case}`, async ({ page }) => {
      await page.goto(PATH[lang]);
      await expect(page.locator("[data-ck-root][data-ready]")).toBeAttached();
      const { decision, asked } = expected(s.given);
      // every answer the situation sets is a question the page asks (nothing is set on a skipped question)
      for (const id of Object.keys(s.given)) expect(asked, `${id} is skipped here`).toContain(id);

      const seen = [];
      for (let i = 0; i < 30; i++) {
        const cur = page.locator(".ck-q.ck-current");
        if ((await cur.count()) === 0) break;
        const id = await cur.getAttribute("data-fact");
        seen.push(id);
        await cur.locator(`input[name="${id}"][value="${s.given[id] ?? 0}"]`).check();
      }
      expect(seen).toEqual(asked);
      await expect(page.locator(".ck-q")).toHaveCount(asked.length);

      const result = page.locator("[data-ck-result]");
      await expect(result).toBeVisible();
      await expect(result).toHaveAttribute("data-kind", s.kind);
      expect(decision.outcome.kind).toBe(s.kind);
      if (s.detail) await expect(result).toHaveAttribute("data-detail", s.detail);
      await expect(result).toHaveAttribute("data-trace", decision.trace.join(" "));
      await expect(result.locator(".ck-outcome-text")).toHaveText(decision[lang]);

      const labels = await result.locator(".ck-reason").evaluateAll((els) => els.map((e) => e.dataset.label));
      expect([...new Set(labels)]).toEqual(s.articles);

      // each article used is quoted from articles.json
      const keys = await result.locator(".ck-why-item").evaluateAll((els) => els.map((e) => e.dataset.article));
      expect(keys.length).toBeGreaterThan(0);
      for (const k of keys) {
        const text = articles[k].text.replace(/\*\*/g, "").replace(/\\\./g, ".").split("\n\n")[0].split("\n")[0];
        await expect(result.locator(`[data-article="${k}"] .ck-law`)).toContainText(text);
      }
      if (s.kind === "voidable") await expect(result.locator("[data-ck-kind]")).toHaveText(lang === "en" ? "The act can be rescinded" : "그 행위는 취소할 수 있습니다");
    });
  }
}

test("questions that no longer matter are skipped, and an earlier answer can be changed", async ({ page }) => {
  await page.goto(PATH.en);
  await page.locator('input[name="adultAtAct"][value="0"]').check();
  await page.locator('input[name="marriedAtAct"][value="0"]').check();
  await expect(page.locator(".ck-q")).toHaveCount(3);
  await page.locator('input[name="adultAtAct"][value="1"]').check();
  await expect(page.locator(".ck-q")).toHaveCount(1);
  await expect(page.locator("[data-ck-result]")).toHaveAttribute("data-kind", "valid");
  await page.locator('input[name="adultAtAct"][value="0"]').check();
  await expect(page.locator("[data-ck-result]")).toBeHidden();
  await expect(page.locator(".ck-current")).toHaveAttribute("data-fact", "marriedAtAct");
  await page.locator("[data-ck-reset]").click();
  await expect(page.locator(".ck-q")).toHaveCount(1);
  await expect(page.locator('input:checked')).toHaveCount(0);
});

test("the date helper turns dates into an answer, decides the birthday exactly", async ({ page }) => {
  await page.goto(PATH.en);
  const q = page.locator('[data-fact="adultAtAct"]');
  await q.locator("summary").click();
  await expect(q.locator(".ck-basis")).toContainText("제158조");
  await q.locator('input[name="adultAtAct-birth"]').fill("2000-05-17");
  await q.locator('input[name="adultAtAct-act"]').fill("2024-01-01");
  await expect(q.locator(".ck-dates-out")).toContainText("Yes");
  await q.getByRole("button", { name: "Use this answer" }).click();
  await expect(q.locator('input[value="1"]')).toBeChecked();
  await q.locator('input[name="adultAtAct-act"]').fill("2019-05-16");
  await expect(q.locator(".ck-dates-out")).toContainText("No");
  await q.locator('input[name="adultAtAct-act"]').fill("2019-05-17");
  await expect(q.locator(".ck-dates-out")).toContainText("Yes");
});

test("keyboard: the questions can be answered without a mouse", async ({ page }) => {
  await page.goto(PATH.en);
  await page.locator('input[name="adultAtAct"][value="0"]').focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('input[name="adultAtAct"][value="1"]')).toBeChecked();
  await expect(page.locator("[data-ck-result]")).toHaveAttribute("data-kind", "valid");
});

test("the page makes no external request and logs no error", async ({ page, baseURL }) => {
  const external = [], errors = [];
  page.on("request", (r) => { if (!r.url().startsWith(baseURL) && !r.url().startsWith("data:")) external.push(r.url()); });
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  for (const lang of ["en", "ko"]) {
    await page.goto(PATH[lang]);
    await page.locator('input[name="adultAtAct"][value="1"]').check();
  }
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});

test("the notice, the basis and the language link are on the page", async ({ page }) => {
  await page.goto(PATH.en);
  await expect(page.locator(".ck-notice").first()).toContainText("not legal advice");
  await expect(page.locator("section.ck-basis")).toContainText("2026-03-17");
  await expect(page.locator("section.ck-basis")).toContainText("legalize-kr");
  await expect(page.locator("nav a", { hasText: "Self-check" })).toHaveAttribute("aria-current", "page");
  await page.locator('nav a[hreflang="ko"]').click();
  await expect(page).toHaveURL(/\/ko\/self-check\/$/);
  await expect(page.locator(".ck-notice").first()).toContainText("법률 자문이 아닙니다");
});

test("no horizontal scroll on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto(PATH.ko);
  await page.locator('input[name="adultAtAct"][value="0"]').check();
  await page.locator('input[name="marriedAtAct"][value="0"]').check();
  const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(wide).toBe(false);
});
