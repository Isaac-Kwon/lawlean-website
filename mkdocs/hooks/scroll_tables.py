# SPDX-License-Identifier: Apache-2.0
"""Put a scroll box around every hand-written HTML table (W10).

Material already wraps plain Markdown tables (no class) in a box that scrolls sideways. Tables written as raw HTML
with a class (`<table class="lx-score">`) get no box, so on a phone they widen the whole page. This hook wraps them:
the box scrolls sideways only when the table is wider than the column, is reachable by keyboard (tabindex, role and
label), and leaves the table markup unchanged.
"""
import re

TABLE = re.compile(r"<table\b[^>]*\bclass=", re.I)
LABEL = {"ko": "가로로 스크롤되는 표"}


def on_page_content(html, page, config, **kwargs):
    if "<table" not in html:
        return html
    label = LABEL.get(config["theme"].get("language") or "en", "Scrollable table")
    out, pos = [], 0
    for m in TABLE.finditer(html):
        start = m.start()
        end = html.find("</table>", start)
        if end < 0 or start < pos:
            continue
        end += len("</table>")
        out.append(html[pos:start])
        out.append(f'<div class="lx-scroll" role="region" tabindex="0" aria-label="{label}">{html[start:end]}</div>')
        pos = end
    out.append(html[pos:])
    return "".join(out)
