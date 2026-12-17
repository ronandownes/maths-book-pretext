#!/usr/bin/env python3
"""Attach programme-aware sidebar colours to generated PreTeXt HTML.

Derive all chapter links from the resolved PreTeXt source: new chapters inherit
their programme palette automatically without hand-updating JavaScript.
"""
from __future__ import annotations
import hashlib
import json
from pathlib import Path
from lxml import etree

ROOT = Path("output/web")
SOURCE = Path("source/main.ptx")
ASSETS = Path("assets")

PARTS = {
    "part-jc": "number",
    "part-ty": "assessment",
    "part-fl": "geometry",
    "part-ol": "statistics",
    "part-hl": "algebra",
    "part-lca": "geometry",
    "part-l2lp": "statistics",
    "part-l1lp": "number"
}
XML_ID = "{http://www.w3.org/XML/1998/namespace}id"

def main() -> None:
    doc = etree.parse(str(SOURCE))
    doc.xinclude()
    chapters: dict[str, str] = {}
    missing = []
    for part in doc.getroot().iter("part"):
        part_id = part.get(XML_ID)
        if part_id not in PARTS:
            continue
        palette = PARTS[part_id]
        for chapter in part.findall("./chapter"):
            chapter_id = chapter.get(XML_ID)
            if not chapter_id:
                raise RuntimeError(f"Chapter without xml:id in {part_id}")
            name = f"{chapter_id}.html"
            if not (ROOT / name).is_file():
                missing.append(name)
            else:
                chapters[name] = palette
    if missing:
        raise RuntimeError("Expected chapter HTML files not built: " + ", ".join(missing))
    built_parts = {part.get(XML_ID) for part in doc.getroot().iter("part")}
    if built_parts != set(PARTS):
        raise RuntimeError(f"Expected {len(PARTS)} programme Parts, found: {sorted(built_parts)}")
    if len(chapters) < 10:
        raise RuntimeError(f"Unexpectedly few published teaching chapters: {len(chapters)}")

    css = (ASSETS / "programme-colours.css").read_text(encoding="utf-8")
    js = (ASSETS / "programme-colours.js").read_text(encoding="utf-8")
    js = js.replace("__MATHS_PARTS__", json.dumps({f"{part}.html": colour for part, colour in PARTS.items()}))
    marker = "__MATHS_CHAPTERS__"
    if js.count(marker) != 1:
        raise RuntimeError("Missing or repeated chapter manifest placeholder.")
    js = js.replace(marker, json.dumps(chapters, separators=(",", ":"), ensure_ascii=True))

    (ROOT / "programme-colours.css").write_text(css, encoding="utf-8")
    (ROOT / "programme-colours.js").write_text(js, encoding="utf-8")
    # Asset version changed to invalidate previously cached CSS and JavaScript.
    style_tag = '<link rel="stylesheet" href="programme-colours.css?v=6" data-maths-programme="colour"/>'
    script_tag = '<script defer src="programme-colours.js?v=5" data-maths-programme="colour"></script>'
    # Readers returning to the book must see the latest title-page artwork.
    style_version = hashlib.sha256((ASSETS / "custom-styles.css").read_bytes()).hexdigest()[:12]
    changed = 0
    for page in ROOT.glob("*.html"):
        text = page.read_text(encoding="utf-8")
        if "</head>" not in text or "</body>" not in text:
            continue
        text = text.replace('href="external/custom-styles.css"',
                            f'href="external/custom-styles.css?v={style_version}"')
        # Remove any earlier version without affecting unrelated app scripts.
        import re
        text = re.sub(r'<link[^>]+data-maths-programme="colour"[^>]*>', "", text)
        text = re.sub(r'<script[^>]+data-maths-programme="colour"[^>]*></script>', "", text)
        text = text.replace("</head>", "  " + style_tag + "\n</head>", 1)
        text = text.replace("</body>", "  " + script_tag + "\n</body>", 1)
        page.write_text(text, encoding="utf-8")
        changed += 1
    if not changed:
        raise RuntimeError("No textbook HTML pages received the programme colour assets.")
    print(f"Colour mapping: {len(chapters)} chapters in {len(PARTS)} parts; annotated {changed} pages.")
    print("Part colours: grey, pink, mint and blue. Chapters: lighter shades. Sections: unmodified white.")

if __name__ == "__main__":
    main()
