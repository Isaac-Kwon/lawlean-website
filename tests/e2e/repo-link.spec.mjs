// SPDX-License-Identifier: Apache-2.0
// W13: the repository link (git icon, name, facts) in the phone drawer sits on the dark primary header and must stay readable
// (>= 4.5:1) in both colour schemes and after the palette toggle; the desktop primary sidebar shows no such block.
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

const hasMkdocs = readdirSync(resolve(".e2e-dist")).includes("analysis");
test.skip(!hasMkdocs, "mkdocs pages are not built");

function report() {
  const n = document.querySelector(".md-sidebar--primary .md-nav__source");
  const src = n && n.querySelector("a.md-source");
  if (!src) return null;
  if (!src.querySelector(".md-source__facts")) { // the facts are fetched from the host at run time; stand in for them offline
    const f = document.createElement("ul");
    f.className = "md-source__facts";
    f.innerHTML = '<li class="md-source__fact md-source__fact--stars">1</li>';
    src.appendChild(f);
  }
  const rgba = (c) => { const m = c.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
  const over = (f, b, a) => ({ r: f.r * a + b.r * (1 - a), g: f.g * a + b.g * (1 - a), b: f.b * a + b.b * (1 - a) });
  const lum = (c) => { const t = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * t(c.r) + 0.7152 * t(c.g) + 0.0722 * t(c.b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const bg = rgba(getComputedStyle(n).backgroundColor);
  const out = { display: getComputedStyle(n).display, bg: getComputedStyle(n).backgroundColor };
  const parts = { icon: [".md-source__icon svg", "fill"], repository: [".md-source__repository", "color"], facts: [".md-source__facts", "color"] };
  for (const [k, [sel, prop]] of Object.entries(parts)) {
    const el = n.querySelector(sel);
    const c = rgba(getComputedStyle(el)[prop]);
    let op = 1;
    for (let e = el; e && n.contains(e); e = e.parentElement) op *= Number(getComputedStyle(e).opacity);
    out[k] = ratio(over(c, bg, c.a * op), bg);
  }
  return out;
}

for (const scheme of ["light", "dark"]) {
  test(`drawer repository link is readable on the header, 390 px (${scheme})`, async ({ browser, baseURL }) => {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: scheme })).newPage();
    await page.goto(baseURL);
    await page.click("label.md-header__button[for=__drawer]");
    await page.waitForTimeout(500);
    let r = await page.evaluate(report);
    expect(r?.display).toBe("block");
    for (const k of ["icon", "repository", "facts"]) expect(r[k], `${k} contrast ${JSON.stringify(r)}`).toBeGreaterThanOrEqual(4.5);
    await page.close();
    const toggled = await (await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: scheme })).newPage();
    await toggled.goto(baseURL);
    await toggled.locator("form.md-header__option label.md-header__button:not([hidden])").first().click(); // palette toggle
    await toggled.click("label.md-header__button[for=__drawer]");
    await toggled.waitForTimeout(500);
    r = await toggled.evaluate(report);
    for (const k of ["icon", "repository", "facts"]) expect(r[k], `after toggle ${k} ${JSON.stringify(r)}`).toBeGreaterThanOrEqual(4.5);
    await toggled.close();
  });

  test(`desktop primary sidebar has no repository block on a coloured header, 1440 px (${scheme})`, async ({ browser, baseURL }) => {
    const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: scheme })).newPage();
    await page.goto(baseURL);
    const r = await page.evaluate(report);
    expect(r === null || r.display === "none").toBe(true);
    await page.close();
  });
}
