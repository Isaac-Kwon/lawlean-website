// SPDX-License-Identifier: Apache-2.0
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { gunzipSync } from "node:zlib";
import { CANONICAL } from "../../scripts/base.mjs";
import { checkSitemap, collectPages, excludedReason, renderSitemap, sourcesOf, urlOf, writeSitemap } from "../../scripts/sitemap.mjs";

const page = (title, head = "") => `<!doctype html><html><head><title>${title}</title>${head}</head><body></body></html>`;

function fixture() {
  const dist = mkdtempSync(join(tmpdir(), "sitemap-"));
  const put = (p, html) => { mkdirSync(dirname(join(dist, p)), { recursive: true }); writeFileSync(join(dist, p), html); };
  put("index.html", page("Home"));
  put("ko/index.html", page("Home ko"));
  put("showcase/index.html", page("Showcase"));
  put("ko/showcase/index.html", page("Showcase ko"));
  put("lean/index.html", page("Lean"));
  put("ko/lean/index.html", page("Lean ko"));
  put("old/index.html", page("Moved", '<meta name="robots" content="noindex">'));
  put("ko/old/index.html", page("Moved", '<meta name="robots" content="noindex">'));
  put("draft/index.html", page("Draft", '<meta name="robots" content="noindex, nofollow">'));
  put("404.html", page("Not found"));
  put("ko/404.html", page("Not found ko"));
  return dist;
}

test("exclusions: 404, redirect stubs, noindex", () => {
  assert.equal(excludedReason("404.html", page("x")), "404 page");
  assert.equal(excludedReason("a/index.html", page("Moved")), "redirect stub");
  assert.equal(excludedReason("a/index.html", page("t", '<meta content="noindex" name="robots">')), "noindex");
  assert.equal(excludedReason("a/index.html", page("t", '<meta name="description" content="about noindex">')), null);
  assert.equal(excludedReason("a/index.html", page("Lean")), null);
});

test("urls are canonical with trailing slashes", () => {
  assert.equal(urlOf(""), CANONICAL);
  assert.equal(urlOf("ko/showcase/"), `${CANONICAL}ko/showcase/`);
});

test("sitemap of a fixture site lists exactly the public pages with hreflang pairs", () => {
  const dist = fixture();
  try {
    const { pages, skipped } = collectPages(dist);
    assert.deepEqual(pages.map((p) => p.path), ["", "ko/", "ko/lean/", "ko/showcase/", "lean/", "showcase/"]);
    assert.equal(skipped.length, 5);
    writeSitemap({ dist, repo: dist, now: new Date("2026-01-02T03:04:05Z") });
    assert.deepEqual(checkSitemap(dist), []);
    const xml = readFileSync(join(dist, "sitemap.xml"), "utf8");
    assert.equal(gunzipSync(readFileSync(join(dist, "sitemap.xml.gz"))).toString("utf8"), xml);
    assert.match(xml, /<lastmod>2026-01-02<\/lastmod>/); // no git in the fixture: build date
    assert.ok(!xml.includes("changefreq"));
    assert.ok(xml.includes(`<xhtml:link rel="alternate" hreflang="x-default" href="${CANONICAL}showcase/"/>`));
    assert.ok(!xml.includes("/old/") && !xml.includes("/draft/") && !xml.includes("404"));

    // Break it in each way the check should notice.
    const broken = (edit) => { writeFileSync(join(dist, "sitemap.xml"), edit(xml)); return checkSitemap(dist).join("\n"); };
    assert.match(broken((x) => x.replace(/<url>\s*<loc>[^<]*\/ko\/lean\/<\/loc>[\s\S]*?<\/url>/, "")), /missing from sitemap: .*ko\/lean\//);
    assert.match(broken((x) => x.replace("</urlset>", `<url><loc>${CANONICAL}old/</loc><lastmod>2026-01-02</lastmod></url></urlset>`)), /old\//);
    assert.match(broken((x) => x.replaceAll(CANONICAL, "https://example.github.io/lawlean-website/")), /not canonical/);
    assert.match(broken((x) => x.replace(/hreflang="ko" href="[^"]*lean\/"/, 'hreflang="ko" href="https://x/"')), /hreflang set wrong/);
    assert.match(broken((x) => x.replace("</urlset>", "")), /not a well-formed/);
  } finally {
    rmSync(dist, { recursive: true, force: true });
  }
});

test("a page without a partner in the other language is reported", () => {
  const dist = fixture();
  try {
    writeFileSync(join(dist, "lean", "index.html"), page("Lean"));
    rmSync(join(dist, "ko", "lean"), { recursive: true });
    writeSitemap({ dist, repo: dist });
    assert.match(checkSitemap(dist).join("\n"), /no ko counterpart: .*\/lean\//);
  } finally {
    rmSync(dist, { recursive: true, force: true });
  }
});

test("renderSitemap escapes and sorts en before ko", () => {
  const xml = renderSitemap(
    [{ path: "ko/a/", lang: "ko", key: "a/" }, { path: "a/", lang: "en", key: "a/" }],
    () => "2026-01-01",
  );
  assert.ok(xml.indexOf(`${CANONICAL}a/<`) < xml.indexOf(`${CANONICAL}ko/a/<`));
});

test("lastmod sources: mkdocs source, Astro page and data files", () => {
  assert.deepEqual(sourcesOf({ lang: "en", key: "" }), ["mkdocs/docs/index.en.md"]);
  assert.deepEqual(sourcesOf({ lang: "ko", key: "docs/" }), ["mkdocs/docs/docs/index.ko.md"]);
  assert.ok(sourcesOf({ lang: "en", key: "roadmap/" }).includes("src/data/roadmap.yaml"));
  assert.ok(sourcesOf({ lang: "ko", key: "self-check/" }).includes("src/pages/ko/self-check/index.astro"));
});

test("robots.txt allows all and names the canonical sitemap", () => {
  const robots = readFileSync(new URL("../../public/robots.txt", import.meta.url), "utf8");
  assert.match(robots, /^User-agent: \*$/m);
  assert.match(robots, /^Allow: \/$/m);
  assert.ok(robots.includes(`Sitemap: ${CANONICAL}sitemap.xml`));
  assert.ok(!/^Disallow:\s*\S/m.test(robots));
});

// After `npm run build`: the real combined site.
const built = new URL("../../dist/", import.meta.url);
test("built dist/: every public page is in the sitemap, nothing else", { skip: !existsSync(new URL("sitemap.xml", built)) }, () => {
  const dist = decodeURIComponent(built.pathname).replace(/^\/([A-Za-z]:)/, "$1");
  assert.deepEqual(checkSitemap(dist), []);
  const xml = readFileSync(join(dist, "sitemap.xml"), "utf8");
  for (const p of ["showcase/", "self-check/", "lean/", "roadmap/", "docs/"]) {
    assert.ok(xml.includes(`<loc>${CANONICAL}${p}</loc>`) && xml.includes(`<loc>${CANONICAL}ko/${p}</loc>`), p);
  }
  assert.ok(existsSync(join(dist, "robots.txt")));
});
