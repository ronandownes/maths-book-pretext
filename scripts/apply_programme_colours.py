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
    "part-jc": "jc",
    "part-ty": "ty",
    "part-fl": "lc",
    "part-ol": "lc",
    "part-hl": "lc",
    "part-lca": "lca",
    "part-l2lp": "lp",
    "part-l1lp": "lp",
}
XML_ID = "{http://www.w3.org/XML/1998/namespace}id"

def main() -> None:
    doc = etree.parse(str(SOURCE))
    doc.xinclude()
    # A missing entry would hide a chapter in the year view. Also check the
    # order, since PreTeXt uses document order for Previous, Next and print.
    years = etree.parse("xsl/years.xml")
    codes = years.xpath("//unit/@code")
    if len(codes) != len(set(codes)):
        raise ValueError("Duplicate chapter code in xsl/years.xml")
    for programme in years.findall("programme"):
        part_id = programme.get("ref")
        part = doc.find(f".//part[@{XML_ID}='{part_id}']")
        planned = programme.xpath(".//unit/@ref")
        if part is None or planned != [chapter.get(XML_ID) for chapter in part.findall("chapter")]:
            raise ValueError(f"Check chapter IDs and order for {part_id} in xsl/years.xml and source/main.ptx")
        if len(programme.findall("year")) > 1:
            page = etree.HTML((ROOT / f"{part_id}.html").read_bytes())
            links = page.xpath("//div[@class='year-topics']//li/a/@href")
            if links != [f"{ref}.html" for ref in planned]:
                raise ValueError(f"Missing or misplaced links in {part_id}.html")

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
    # Hash the rendered assets so programme or chapter changes also refresh the map.
    css_version = hashlib.sha256(css.encode()).hexdigest()[:12]
    js_version = hashlib.sha256(js.encode()).hexdigest()[:12]
    style_tag = f'<link rel="stylesheet" href="programme-colours.css?v={css_version}" data-maths-programme="colour"/>'
    script_tag = f'<script defer src="programme-colours.js?v={js_version}" data-maths-programme="colour"></script>'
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

if __name__ == "__main__":
    main()
