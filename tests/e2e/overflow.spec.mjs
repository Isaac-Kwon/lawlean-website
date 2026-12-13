// SPDX-License-Identifier: Apache-2.0
// W10: on a phone nothing may widen the page; wide content scrolls inside its own box. On a desktop a box shows a
// scrollbar only when its content does not fit.
import { readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { expect, test } from "@playwright/test";

const root = resolve(".e2e-dist");
const pages = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile() && e.name === "index.html")
  .map((e) => relative(root, e.parentPath).split("\\").join("/"))
  .filter((p) => !p.startsWith("assets") && !p.startsWith("_astro"))
  .sort();

const widths = [375, 390];
for (const w of widths) {
  test(`no page-level horizontal overflow at ${w} px (${pages.length} pages)`, async ({ browser }) => {
    test.setTimeout(240_000);
    const page = await (await browser.newContext({ viewport: { width: w, height: 800 } })).newPage();
    const bad = [];
    for (const p of pages) {
      await page.goto(p ? `${p}/` : "");
      const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
      if (r.sw > r.cw) bad.push(`${p || "/"}: ${r.sw} > ${r.cw}`);
    }
    expect(bad).toEqual([]);
  });
}

const hasMkdocs = pages.includes("analysis");
test.describe("wide table box", () => {
  test.skip(!hasMkdocs, "mkdocs pages are not built");
  for (const lang of ["", "ko/"]) {
    test(`${lang || "en/"}analysis: the table scrolls in its box at 375 px, no scrollbar at 1440 px`, async ({ browser }) => {
      const phone = await (await browser.newContext({ viewport: { width: 375, height: 800 } })).newPage();
      await phone.goto(`${lang}analysis/`);
      const box = phone.locator(".lx-scroll").first();
      await expect(box).toHaveAttribute("role", "region");
      await expect(box).toHaveAttribute("tabindex", "0");
      const m = await box.evaluate((e) => ({ sw: e.scrollWidth, cw: e.clientWidth, ox: getComputedStyle(e).overflowX,
        page: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth }));
      expect(m.ox).toBe("auto");
      expect(m.sw).toBeGreaterThan(m.cw);
      expect(m.page).toBe(m.vw);
      await box.evaluate((e) => { e.scrollLeft = 9999; });
      expect(await box.evaluate((e) => e.scrollLeft)).toBeGreaterThan(0);
      expect(await phone.evaluate(() => document.documentElement.scrollLeft)).toBe(0);

      const desk = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
      await desk.goto(`${lang}analysis/`);
      for (const b of await desk.locator(".lx-scroll").all()) {
        const d = await b.evaluate((e) => ({ sw: e.scrollWidth, cw: e.clientWidth, bar: e.offsetHeight - e.clientHeight }));
        expect(d.sw).toBeLessThanOrEqual(d.cw);
        expect(d.bar).toBe(0);
      }
    });
  }
});
