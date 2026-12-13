// SPDX-License-Identifier: Apache-2.0
import test from "node:test";
import assert from "node:assert/strict";
import { scan, withHeader, headerState, uniquePaths } from "../../scripts/spdx.mjs";

test("every tracked source file has the SPDX header", () => {
  const { missing, other, covered } = scan();
  assert.ok(covered > 0);
  assert.deepEqual(missing, [], "run node scripts/spdx.mjs --write");
  assert.deepEqual(other, []);
});

test("header placement and idempotence", () => {
  const cases = [
    ["a.py", "#!/usr/bin/env python3\n# -*- coding: utf-8 -*-\nx = 1\n", 2],
    ["b.html", "<!doctype html>\r\n<html></html>\r\n", 1],
    ["c.css", '@charset "utf-8";\na{}\n', 1],
    ["d.astro", "---\nconst a = 1;\n---\n<p/>\n", 1],
    ["e.astro", "<p/>\n", 0],
    ["f.mjs", "#!/usr/bin/env node\nexport {};\n", 1],
  ];
  for (const [name, src, line] of cases) {
    const out = withHeader(name, src);
    assert.match(out.split(/(?<=\n)/)[line], /SPDX-License-Identifier: Apache-2\.0/, name);
    assert.equal(headerState(out), "ok");
    assert.equal(out.includes("\r\n"), src.includes("\r\n"));
    assert.equal(out.split("\n").length, src.split("\n").length + 1);
  }
});

test("duplicate paths from a conflicted index are removed", () => {
  assert.deepEqual(uniquePaths(["b.mjs", "a.css", "a.css", "a.css"]), ["a.css", "b.mjs"]);
});
