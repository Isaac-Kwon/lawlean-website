# SPDX-License-Identifier: Apache-2.0
"""Fill the `<!-- roadmap -->` marker with the chart and list built from src/data/roadmap.yaml.

The HTML comes from scripts/roadmap.mjs, which also checks the data and stops the build when it is broken.
"""
import json
import os
import subprocess

from mkdocs.exceptions import PluginError

MARK = "<!-- roadmap -->"


def on_page_content(html, page, config, files):
    if MARK not in html:
        return html
    root = os.path.dirname(os.path.dirname(config["config_file_path"]))
    run = subprocess.run(
        ["node", os.path.join(root, "scripts", "roadmap.mjs")],
        cwd=root, capture_output=True, encoding="utf-8",
    )
    if run.returncode != 0:
        raise PluginError(f"scripts/roadmap.mjs failed:\n{run.stderr}")
    src = page.file.src_path.replace("\\", "/")
    lang = "ko" if ".ko." in src or page.file.dest_uri.startswith("ko/") else "en"
    return html.replace(MARK, json.loads(run.stdout)[lang])
