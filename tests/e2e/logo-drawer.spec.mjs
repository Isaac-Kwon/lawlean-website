// SPDX-License-Identifier: Apache-2.0
// W10: the drawer header (phone menu) shows exactly one logo and the logo does not overlap the "Lawlean" title text.
// Covers Safari (WebKit, iPhone profiles) and Android Chrome (Pixel 7), both colour schemes, the palette toggle, and a
// browser that still holds an older extra.css (the host caches /assets/ for a year, so this really happens).
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { chromium, devices, expect, test, webkit } from "@playwright/test";

const hasMkdocs = readdirSync(resolve(".e2e-dist")).includes("analysis");
test.skip(!hasMkdocs, "mkdocs pages are not built");

const DRAWER_TITLE = ".md-nav--primary > .md-nav__title";

async function drawerReport(page) {
  await page.click("label.md-header__button[for=__drawer]");
  await page.waitForTimeout(500);
  return page.evaluate((sel) => {
    const title = document.querySelector(sel);
    const shown = [...title.querySelectorAll("img")].filter((i) => {
      const cs = getComputedStyle(i);
      return cs.display !== "none" && cs.visibility !== "hidden" && i.getBoundingClientRect().width > 0;
    });
    const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    let text = null;
    for (let n = walker.nextNode(); n; n = walker.nextNode()) if (n.textContent.trim()) { text = n; break; }
    const range = document.createRange();
    range.selectNodeContents(text);
    const t = range.getBoundingClientRect();
    const overlap = shown.some((i) => {
      const r = i.getBoundingClientRect();
      return r.left < t.right && r.right > t.left && r.top < t.bottom && r.bottom > t.top;
    });
    return { marks: shown.map((i) => i.getAttribute("src").split("/").pop()), overlap, text: text.textContent.trim() };
  }, DRAWER_TITLE);
}

const SCHEMES = [["light", "lawlean-mark.svg"], ["dark", "lawlean-mark-dark.svg"]];
const PROFILES = [["iPhone 15 / WebKit", webkit, "iPhone 15"], ["iPhone 13 / WebKit", webkit, "iPhone 13"], ["Pixel 7 / Chromium", chromium, "Pixel 7"]];

async function open(engine, device, scheme, baseURL, { staleCss = false } = {}) {
  let browser;
  try { browser = await engine.launch(); } catch { test.skip(true, "engine not installed"); }
  const page = await (await browser.newContext({ ...devices[device], colorScheme: scheme })).newPage();
  if (staleCss) {
    // the extra.css of a browser that cached it before the logo rules existed
    await page.route(/assets\/extra\.css/, async (route) => {
      const res = await route.fetch();
      const body = (await res.text()).split("\n").filter((l) => !/lx-logo/.test(l)).join("\n");
      await route.fulfill({ response: res, body, headers: { ...res.headers(), "content-length": String(Buffer.byteLength(body)) } });
    });
  }
  await page.goto(baseURL);
  return { browser, page };
}

for (const [label, engine, device] of PROFILES) {
  for (const [scheme, mark] of SCHEMES) {
    test(`drawer header: one logo, no overlap with the title, ${label} (${scheme})`, async ({ baseURL }) => {
      const { browser, page } = await open(engine, device, scheme, baseURL);
      const r = await drawerReport(page);
      expect(r.marks).toEqual([mark]);
      expect(r.text).toBe("Lawlean");
      expect(r.overlap).toBe(false);
      await browser.close();
    });
  }

  test(`drawer header after the palette toggle, ${label}`, async ({ baseURL }) => {
    for (const [from, mark] of [["light", "lawlean-mark-dark.svg"], ["dark", "lawlean-mark.svg"]]) {
      const { browser, page } = await open(engine, device, from, baseURL);
      await page.locator("form.md-header__option label.md-header__button:not([hidden])").first().click();
      const r = await drawerReport(page);
      expect(r.marks).toEqual([mark]);
      expect(r.overlap).toBe(false);
      await browser.close();
    }
  });

  test(`drawer header with a stale cached extra.css, ${label} (dark)`, async ({ baseURL }) => {
    const { browser, page } = await open(engine, device, "dark", baseURL, { staleCss: true });
    const r = await drawerReport(page);
    expect(r.marks).toHaveLength(1);
    expect(r.overlap).toBe(false);
    await browser.close();
  });
}

test("own CSS and JS carry a content version in their URL", async ({ page, baseURL }) => {
  await page.goto(baseURL);
  const urls = await page.evaluate(() => [...document.querySelectorAll('link[href*="assets/extra.css"], script[src*="assets/interp.js"]')]
    .map((e) => e.getAttribute("href") ?? e.getAttribute("src")));
  expect(urls).toHaveLength(2);
  for (const u of urls) expect(u).toMatch(/\?v=[0-9a-f]{10}$/);
});
