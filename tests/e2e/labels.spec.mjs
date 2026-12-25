// SPDX-License-Identifier: Apache-2.0
// The labels page (/docs/labels/). The data is the synced copy, or the test fixture while there is none (serve.mjs).
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

const data = JSON.parse(readFileSync(existsSync("src/data/label-guide.json") ? "src/data/label-guide.json" : "tests/fixtures/label-guide.fixture.json", "utf8"));
const finer = data.codebooks.flatMap((b) => b.labels.map((l) => (l.id.includes("/") ? l.id : `${b.id}/${l.id}`)));
const byId = (page, id) => page.locator(`[id="${id}"]`);

test.skip(!readdirSync(resolve(".e2e-dist")).includes("analysis"), "mkdocs pages are not built");

for (const lang of ["", "ko/"]) {
  const path = `${lang}docs/labels/`;
  const name = lang ? "ko" : "en";

  test(`${name}: every label has its anchor and every link on the page leads to one`, async ({ page }) => {
    await page.goto(path);
    for (const id of [...data.readings.map((r) => r.id), ...finer]) await expect(byId(page, id)).toHaveCount(1);
    const broken = await page.evaluate(() => [...document.querySelectorAll('.md-content a[href^="#"]')]
      .map((a) => decodeURIComponent(a.getAttribute("href").slice(1))).filter((id) => id && !document.getElementById(id)));
    expect(broken).toEqual([]);
    await expect(page.locator(".lg-table tbody tr")).toHaveCount(10);
    // paths come first
    expect(await page.evaluate(() => [...document.querySelectorAll(".md-content h2")][0].id)).toBe(data.paths.length ? "paths" : "overview");
  });

  const label = data.codebooks.at(-1)?.labels.at(-1);
  const fold = (page, id) => page.locator(".lg-label", { has: byId(page, id) }).locator("details.lg-fold");

  test(`${name}: the address of a finer label shows it opened`, async ({ page }) => {
    test.skip(!finer.length, "no finer labels");
    const id = finer.at(-1);
    await page.goto(`${path}#${id}`);
    await expect(byId(page, id)).toBeInViewport();
    await expect(fold(page, id)).toHaveAttribute("open", "");
    // a link inside the page opens its target as well
    const other = finer[0];
    await page.evaluate((h) => { location.hash = h; }, other);
    await expect(fold(page, other)).toHaveAttribute("open", "");
    // the opened part uses the whole width of the row, not only the column beside the toggle
    const [row, body] = await Promise.all([page.locator(".lg-label", { has: byId(page, other) }), fold(page, other).locator(".lg-body")].map((l) => l.boundingBox()));
    expect(body.width).toBeGreaterThan(row.width - 2);
  });

  test(`${name}: the table of contents lists codebooks, not labels`, async ({ page }) => {
    await page.goto(path);
    const toc = await page.locator(".md-nav--secondary a.md-nav__link").evaluateAll((a) => a.map((x) => decodeURIComponent(x.getAttribute("href"))));
    for (const b of data.codebooks) expect(toc).toContain(`#book-${b.id}`);
    for (const id of finer) expect(toc).not.toContain(`#${id}`);
  });

  test(`${name}: without JavaScript every label is listed and opens with the keyboard`, async ({ browser, baseURL }) => {
    test.skip(!finer.length, "no finer labels");
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();
    await page.goto(path);
    await expect(page.locator(".lg-label .lg-name")).toHaveCount(finer.length);
    await expect(page.locator(".lg-label .lg-name").last()).toBeVisible();
    const first = fold(page, finer[0]);
    await expect(first.locator(".lg-body")).toBeHidden();
    await first.locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(first.locator(".lg-body")).toBeVisible();
    // the address alone shows the content too
    await page.goto(`${path}#${finer.at(-1)}`);
    await expect(fold(page, finer.at(-1)).locator(".lg-body")).toBeVisible();
    await context.close();
  });

  test(`${name}: the site search finds a finer label by its name`, async ({ page }) => {
    test.skip(!finer.length, "no finer labels");
    await page.goto(path);
    await page.locator(".md-search__input").click();
    await page.locator(".md-search__input").pressSequentially(label.name[lang ? "ko" : "en"]);
    const id = finer.at(-1);
    const hit = page.locator(`.md-search-result a[href*="docs/labels/"]`);
    await expect.poll(async () => (await hit.evaluateAll((a) => a.map((x) => decodeURIComponent(x.href)))).some((h) => h.includes(`#${id}`))).toBe(true);
  });

  test(`${name}: nothing widens the page at 320 px with every group open`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ viewport: { width: 320, height: 700 }, baseURL });
    const page = await context.newPage();
    await page.goto(path);
    await page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
    const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    expect(m.sw).toBeLessThanOrEqual(m.cw);
    await context.close();
  });
}

test("the search index has every finer label and reading", async ({ page, baseURL }) => {
  const index = await (await page.request.get(new URL("search/search_index.json", baseURL).href)).json();
  const locations = index.docs.map((d) => d.location);
  for (const lang of ["", "ko/"]) {
    for (const id of [...data.readings.map((r) => r.id), ...finer]) expect(locations).toContain(`${lang}docs/labels/#${id}`);
  }
});
