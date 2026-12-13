// SPDX-License-Identifier: Apache-2.0
// Writes the screenshots in tests/e2e/screenshots/ (desktop and mobile, light and dark) from a finished walk.
import { mkdirSync } from "node:fs";
import { test } from "@playwright/test";

const dir = new URL("./screenshots/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
mkdirSync(dir, { recursive: true });

// A 17-year-old, unmarried, whose parent ratified: walks the longer path and ends in a result with reasons.
const GIVEN = { adultAtAct: 0, marriedAtAct: 0, benefitOnly: 0, consentGiven: 0, disposalPermitted: 0, businessPermitted: 0,
  deception: 0, ratifier: 2 };

async function walk(page) {
  for (let i = 0; i < 30; i++) {
    const cur = page.locator(".ck-q.ck-current");
    if ((await cur.count()) === 0) break;
    const id = await cur.getAttribute("data-fact");
    await cur.locator(`input[name="${id}"][value="${GIVEN[id] ?? 0}"]`).check();
  }
}

const sizes = { desktop: { width: 1280, height: 900 }, mobile: { width: 390, height: 844 } };
for (const [name, size] of Object.entries(sizes)) {
  for (const scheme of ["light", "dark"]) {
    test(`screenshot ${name} ${scheme}`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await page.goto("self-check/");
      await page.screenshot({ path: `${dir}self-check-start-${name}-${scheme}.png` });
      await walk(page);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `${dir}self-check-questions-${name}-${scheme}.png`, fullPage: true });
      await page.locator("[data-ck-result]").screenshot({ path: `${dir}self-check-result-${name}-${scheme}.png` });
    });
  }
}
test("screenshot korean desktop light", async ({ page }) => {
  await page.setViewportSize(sizes.desktop);
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("ko/self-check/");
  await walk(page);
  await page.screenshot({ path: `${dir}self-check-full-ko-desktop-light.png`, fullPage: true });
});
