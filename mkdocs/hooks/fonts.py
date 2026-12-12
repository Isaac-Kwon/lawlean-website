"""Serve Pretendard from this site instead of a CDN (copied from the npm package)."""
import os
import shutil

PACKAGE = os.path.join(os.path.dirname(__file__), "..", "..", "node_modules", "pretendard", "dist", "web", "variable")


def on_post_build(config, **kwargs):
    if not os.path.isdir(PACKAGE):
        raise FileNotFoundError("Pretendard is missing: run `npm ci` in the repository root first.")
    shutil.copytree(PACKAGE, os.path.join(config["site_dir"], "assets", "pretendard"), dirs_exist_ok=True,
                    ignore=shutil.ignore_patterns("*.ttf"))
