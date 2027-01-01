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

from count_chapters import chapter_codes
from render_atomic_cards import build_cards

ROOT = Path("output/web")
SOURCE = Path("source/main.ptx")
ASSETS = Path("assets")

PARTS = {
    "primary-school-maths-recap": "primary",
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
    strands = set(years.xpath("/programmes/strand/@code"))
    year_ids = ["first-year", "second-year", "third-year", "transition-year", "fifth-year", "sixth-year"]
    for programme in years.findall("programme"):
        part_id = programme.get("ref")
        part = doc.find(f".//part[@{XML_ID}='{part_id}']")
        for year in programme.findall("year"):
            if year.get("digit") != str(year_ids.index(year.get("id")) + 1):
                raise ValueError(f"Incorrect year digit in {part_id} for {year.get('id')}")
        groups = programme.findall(".//group")
        if any(group.get("strand") not in strands for group in groups):
            raise ValueError(f"Unknown strand in {part_id}")
        # The same code can appear in different levels. IDs remain unique book-wide.
        entries = [item for group in groups for item in chapter_codes(group)]
        codes = [code for code, ref in entries]
        if len(set(codes)) != len(codes):
            raise ValueError(f"Duplicate chapter code within {part_id}")
        planned = [ref for code, ref in entries]
        actual = [] if part is None else [chapter.get(XML_ID) for chapter in part.findall("chapter")]
        if len(planned) != len(set(planned)) or len(actual) != len(planned) or set(actual) != set(planned):
            raise ValueError(f"Check chapter IDs for {part_id} in xsl/years.xml and source/main.ptx")
        # Chapters can interleave strands, but preserve strand-local and year order.
        for group in groups:
            refs = [ref for _, ref in chapter_codes(group)]
            if refs != [ref for ref in actual if ref in refs]:
                raise ValueError(f"Check strand order for {part_id}: {group.get('strand')}")
        years_in_part = programme.findall("year")
        if years_in_part:
            year_rank = {unit.get("ref"): rank for rank, year in enumerate(years_in_part) for unit in year.findall(".//unit")}
            if [year_rank[ref] for ref in actual] != sorted(year_rank[ref] for ref in actual):
                raise ValueError(f"Check year order for {part_id}")
        if len(years_in_part) > 1:
            page = etree.HTML((ROOT / f"{part_id}.html").read_bytes())
            for year in years_in_part:
                view_id = "topics-" + year.get("id")
                refs = [unit.get("ref") for unit in year.findall(".//unit")]
                year_actual = [ref for ref in actual if ref in refs]
                strand_links = page.xpath(f"//div[@id='{view_id}']//div[@data-order-panel='strand']//li/a/@href")
                time_links = page.xpath(f"//div[@id='{view_id}']//div[@data-order-panel='time']//li/a/@href")
                if strand_links != [f"{ref}.html" for ref in refs] or time_links != [f"{ref}.html" for ref in year_actual]:
                    raise ValueError(f"Missing or misplaced links in {part_id}.html: {view_id}")
                labels = page.xpath(f"//div[@id='{view_id}']//div[@data-order-panel='strand']//span[@class='unit-code']/text()")
                expected_labels = [code for group in year.findall("group") for code, ref in chapter_codes(group)]
                if labels != expected_labels:
                    raise ValueError(f"Unexpected chapter labels in {part_id}.html: {view_id}")
        for code, ref in entries:
            page = etree.HTML((ROOT / f"{ref}.html").read_bytes())
            if page.xpath("//main//h1/span[@class='codenumber']/text()") != [code]:
                raise ValueError(f"Expected chapter {code} on {ref}.html")

    # The recap is a standalone include before the school programmes.
    # Check its place and links after expanding the complete source.
    recap = doc.find("./book/part")
    if recap is None or recap.get(XML_ID) != "primary-school-maths-recap":
        raise ValueError("The opening part must be the primary recap")
    for item in [recap, *recap.iter("section")]:
        page = ROOT / (item.get(XML_ID) + ".html")
        if not page.is_file():
            raise ValueError(f"Missing primary recap page: {page}")

    # Confirm the direct lesson link has both sets of six cards, and both scripts
    # were copied by the ordinary PreTeXt asset build.
    build_cards(Path("."), ROOT)
    lesson = etree.HTML((ROOT / "algebra-first-equations.html").read_bytes())
    for exercise_id in ("atomic-over-to-you-addition", "atomic-over-to-you-transposition"):
        cards = lesson.xpath(f"//*[@id='{exercise_id}']//*[@class='atomic-card']")
        if len(cards) != 6 or any(not card.get("data-expected") for card in cards):
            raise ValueError(f"Missing six answer-first cards at {exercise_id}")
        for card in cards:
            if len(card.xpath(".//summary//math")) != 1 or len(card.xpath(".//*[@class='atomic-boxed-answer']//math")) != 1:
                raise ValueError(f"Missing native maths in {exercise_id}")
            if "\\" in "".join(card.itertext()):
                raise ValueError(f"Raw TeX in rendered card at {exercise_id}")
    for script in ("chapter-order.js", "atomic-cards.js"):
        if not (ROOT / "external" / script).is_file():
            raise ValueError(f"Missing interactive script: {script}")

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
