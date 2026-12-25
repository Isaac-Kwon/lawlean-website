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

  test(`${name}: a link to a folded label opens its group`, async ({ page }) => {
    test.skip(!finer.length, "no finer labels");
    const id = finer.at(-1);
    await page.goto(`${path}#${id}`);
    await expect(byId(page, id)).toBeInViewport();
    const fold = page.locator("details.lg-fold", { has: byId(page, id) });
    await expect(fold).toHaveAttribute("open", "");
  });

  test(`${name}: without JavaScript the groups open with the keyboard`, async ({ browser, baseURL }) => {
    test.skip(!finer.length, "no finer labels");
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();
    await page.goto(path);
    const fold = page.locator("details.lg-fold").first();
    await expect(fold.locator(".lg-name").first()).toBeHidden();
    await fold.locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(fold.locator(".lg-name").first()).toBeVisible();
    await context.close();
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

test("the search finds a finer label", async ({ page, baseURL }) => {
  test.skip(!finer.length, "no finer labels");
  const index = await (await page.request.get(new URL("search/search_index.json", baseURL).href)).json();
  const locations = index.docs.map((d) => d.location);
  for (const id of finer) expect(locations).toContain(`docs/labels/#${id}`);
  for (const r of data.readings) expect(locations).toContain(`docs/labels/#${r.id}`);
});
