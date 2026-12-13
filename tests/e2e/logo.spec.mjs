// SPDX-License-Identifier: Apache-2.0
// W10: exactly one logo mark is visible in the open phone menu (drawer) and in the header, in every colour scheme.
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

const hasMkdocs = readdirSync(resolve(".e2e-dist")).includes("analysis");
test.skip(!hasMkdocs, "mkdocs pages are not built");

const visibleMarks = (page) => page.evaluate(() => [...document.querySelectorAll("img.lx-logo")]
  .filter((i) => getComputedStyle(i).display !== "none" && getComputedStyle(i).visibility !== "hidden" && i.getBoundingClientRect().width > 0)
  .map((i) => i.getAttribute("src").split("/").pop()));

for (const [scheme, mark] of [["light", "lawlean-mark.svg"], ["dark", "lawlean-mark-dark.svg"], ["no-preference", "lawlean-mark.svg"]]) {
  test(`one logo in the open menu at 375 px (${scheme})`, async ({ browser }) => {
    const page = await (await browser.newContext({ viewport: { width: 375, height: 812 }, colorScheme: scheme })).newPage();
    await page.goto("");
    await page.click("label.md-header__button[for=__drawer]");
    await page.waitForTimeout(400);
    expect(await visibleMarks(page)).toEqual([mark]);
    // every logo element, visible or not: exactly one is displayed
    const shown = await page.evaluate(() => [...document.querySelectorAll("img.lx-logo")].filter((i) => getComputedStyle(i).display !== "none").length);
    // header and drawer each hold a pair; one of each pair is displayed
    expect(shown).toBe(2);
  });
}

test("one logo after switching the scheme with the toggle", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 375, height: 812 }, colorScheme: "light" })).newPage();
  await page.goto("");
  await page.locator("form.md-header__option label.md-header__button:not([hidden])").first().click();
  await page.click("label.md-header__button[for=__drawer]");
  await page.waitForTimeout(400);
  expect(await visibleMarks(page)).toEqual(["lawlean-mark-dark.svg"]);
});
