# SPDX-License-Identifier: Apache-2.0
"""Fill the `<!-- labels -->` marker with the label guide built from src/data/label-guide.json.

scripts/labels.mjs checks the data and returns Markdown (headings for the table of contents and the search index,
HTML blocks in between), so it is put in before the page is converted. The build stops when the data is missing
or broken: the page has no fallback text.
"""
import json
import os
import subprocess

from mkdocs.exceptions import PluginError

MARK = "<!-- labels -->"
_cache = {}


def on_config(config, **kwargs):
    _cache.clear()
    return config


def _render(config):
    if "out" not in _cache:
        root = os.path.dirname(os.path.dirname(config["config_file_path"]))
        run = subprocess.run(
            ["node", os.path.join(root, "scripts", "labels.mjs")],
            cwd=root, capture_output=True, encoding="utf-8",
        )
        if run.returncode != 0:
            raise PluginError(f"scripts/labels.mjs failed:\n{run.stderr}")
        _cache["out"] = json.loads(run.stdout)
    return _cache["out"]


def on_page_markdown(markdown, page, config, files):
    if MARK not in markdown:
        return markdown
    src = page.file.src_path.replace("\\", "/")
    lang = "ko" if ".ko." in src or page.file.dest_uri.startswith("ko/") else "en"
    return markdown.replace(MARK, _render(config)[lang])
