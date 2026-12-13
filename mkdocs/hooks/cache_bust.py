# SPDX-License-Identifier: Apache-2.0
"""Give the site's own CSS and JS a version in the URL (W10).

The host serves every file under /assets/ with `Cache-Control: immutable` for a year, and our files (extra.css, ...)
have no hash in their name. A browser that cached an older extra.css therefore kept using it with newer pages: the
phone menu then showed the light and the dark logo together, because the old file had no rule to hide one of them.
Appending `?v=<hash of the file>` changes the URL exactly when the content changes, so every browser fetches the
current file and keeps it until the next change.
"""
import hashlib
from pathlib import Path


def _version(config, path):
    file = Path(config["docs_dir"]) / path
    if not file.is_file():
        return None
    return hashlib.sha256(file.read_bytes()).hexdigest()[:10]


def _bust(config, items):
    out = []
    for item in items:
        path = getattr(item, "path", item)
        v = _version(config, str(path))
        out.append(f"{path}?v={v}" if v else item)
    return out


def on_config(config, **kwargs):
    config["extra_css"] = _bust(config, config["extra_css"])
    config["extra_javascript"] = _bust(config, config["extra_javascript"])
    return config
