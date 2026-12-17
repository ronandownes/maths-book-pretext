"""Keep bookmarks to former strand pages working after staging."""
from pathlib import Path

links = {
    "part-jc-number": "jc-looking-at-numbers",
    "part-jc-geometry": "jc-geometry-reference-entry",
    "part-jc-algebra": "chapter-algebra-patterns",
    "part-jc-statistics": "chapter-probability",
    "part-lc-ol-statistics": "lc-ol-counting",
    "part-lc-ol-geometry": "lc-ol-geometry-introduction",
    "part-lc-ol-number": "chapter-complex",
    "part-lc-ol-algebra": "lc-ol-algebra-fundamentals",
    "part-lc-ol-functions": "lc-ol-stationary-points",
    "part-lc-hl-statistics": "lc-hl-statistics-introduction",
    "part-lc-hl-geometry": "lc-hl-geometry-introduction",
    "part-lc-hl-number": "lc-hl-number-introduction",
    "part-lc-hl-algebra": "lc-hl-algebra-introduction",
    "part-lc-hl-functions": "lc-hl-calculus"
}
for old, new in links.items():
    target = Path("output/stage") / (new + ".html")
    assert target.is_file(), target
    target.with_name(old + ".html").write_text(
        f'<!doctype html><meta charset="utf-8"><title>First Steps in Maths | Well Connected</title>'
        f'<meta http-equiv="refresh" content="0;url={new}.html">'
        f'<a href="{new}.html">Open chapter</a>', encoding="utf-8")
