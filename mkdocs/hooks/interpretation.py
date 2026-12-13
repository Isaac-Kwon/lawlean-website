# SPDX-License-Identifier: Apache-2.0
"""Fill the Article 15 markers with the comparison, glossary and Lean excerpts.

Markers in a page (each on its own line, blank lines around):
  <!-- ix:compare -->      statute units with their Lean, and the info panel
  <!-- ix:vocab -->        glossary of the shared elements
  <!-- ix:decl NAME ... --> declarations of the Lean file, exact lines

The HTML comes from scripts/interpretation.mjs (also used by the Astro /showcase/ pages). That script checks the
data against the Lean copy in snippets/ and the build stops when they disagree.
"""
import json
import os
import re
import subprocess

from mkdocs.exceptions import PluginError

MARK = re.compile(r"<!-- ix:(compare|vocab|decl)((?: [^ >]+)*) -->")
_cache = {}


def _render(config):
    if "out" not in _cache:
        root = os.path.dirname(os.path.dirname(config["config_file_path"]))
        run = subprocess.run(
            ["node", os.path.join(root, "scripts", "interpretation.mjs")],
            cwd=root, capture_output=True, encoding="utf-8",
        )
        if run.returncode != 0:
            raise PluginError(f"scripts/interpretation.mjs failed:\n{run.stderr}")
        _cache["out"] = json.loads(run.stdout)
    return _cache["out"]


def on_page_content(html, page, config, files):
    if "<!-- ix:" not in html:
        return html
    out = _render(config)
    src = page.file.src_path.replace("\\", "/")
    lang = "ko" if ".ko." in src or page.file.dest_uri.startswith("ko/") else "en"

    def sub(m):
        kind, args = m.group(1), m.group(2).split()
        if kind == "decl":
            # An argument ".cls" replaces the block's classes (e.g. the landing card); its words are then
            # not focusable, since that page has no comparison.
            cls = [a[1:] for a in args if a.startswith(".")]
            names = [a for a in args if not a.startswith(".")]
            missing = [a for a in names if a not in out["decls"]]
            if missing:
                raise PluginError(f"{src}: no declaration {missing} in the Lean file")
            block = "\n".join(out["decls"][a] for a in names)
            if cls:
                block = block.replace('class="ix-code ix-decl"', f'class="{" ".join(cls)}"')
                block = block.replace(' tabindex="0"', "")
            return block
        return out[lang][kind]

    return MARK.sub(sub, html)
