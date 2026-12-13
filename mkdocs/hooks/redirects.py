# SPDX-License-Identifier: Apache-2.0
"""Write redirect stubs for docs pages that moved from / to /docs/ (2026-12-10).

Old links such as /lawlean/pipeline/graph/ and /lawlean/ko/lean/ keep working.
The old docs roadmap /docs/roadmap/ goes to the roadmap page, /roadmap/ (2026-12-12).
"""
import os

OLD = [
    "getting-started", "methodology", "ids", "viewer",
    "pipeline", "pipeline/enumerate", "pipeline/graph", "pipeline/analyses",
    "pipeline/llm", "pipeline/lean-check", "pipeline/corpora", "pipeline/bench",
    "lean", "lean/example", "lean/open-texture", "lean/legal",
]

STUB = """<!doctype html><html><head><meta charset="utf-8"><title>Moved</title>
<link rel="canonical" href="{to}"><meta name="robots" content="noindex">
<script>location.replace("{to}" + location.hash)</script>
<meta http-equiv="refresh" content="0; url={to}"></head>
<body>Moved to <a href="{to}">{to}</a></body></html>
"""


def on_post_build(config, **kwargs):
    site = config["site_dir"]
    for prefix in ("", "ko/"):
        moved = [(old, "docs/" + old) for old in OLD] + [("docs/roadmap", "roadmap")]
        for old, new in moved:
            depth = (prefix + old).count("/") + 1
            to = "../" * depth + prefix + new + "/"
            path = os.path.join(site, prefix, old, "index.html")
            if os.path.exists(path):
                continue
            os.makedirs(os.path.dirname(path), exist_ok=True)
            with open(path, "w", encoding="utf-8") as f:
                f.write(STUB.format(to=to))
