#!/usr/bin/env python3
"""Check the TY reading controls and displays emitted directly by web.xsl."""
from pathlib import Path
from lxml import etree, html

root = Path("output/web")
ids = set()
for path in Path("xsl").glob("ty-*readings.xml"):
    for passage in etree.parse(str(path)).findall("passage"):
        ref = passage.get("ref")
        assert ref and ref not in ids, f"Missing or duplicate passage in {path}: {ref}"
        assert all(passage.findtext(mode, "").strip() for mode in ("plain", "formal")), ref
        ids.add(ref)

found = set()
for stem in ("part-ty", "ty-news-story", "ty-number-theory-projects", "ty-programme-introduction",
             "chapter-ty-number-theory-2", "chapter-ty-programme-2", "chapter-ty-maths-news-2"):
    page = html.fromstring((root / (stem + ".html")).read_text(encoding="utf-8"))
    assert len(page.xpath('//script[starts-with(@src,"external/ty-display.js")]')) == 1, stem
    assert page.xpath('//link[starts-with(@href,"external/ty-display.css")]'), stem
    alts = page.xpath('//main//span[@class="ty-wording"]')
    assert alts, stem
    for alt in alts:
        ref = alt.getparent().get("id")
        assert ref not in found and alt.get("data-plain") and alt.get("data-formal"), ref
        found.add(ref)
    if stem in ("ty-number-theory-projects", "ty-news-story"):
        slides = page.xpath(f'//section[@id="{stem}"]/section[@class="subsection"]')
        assert len(slides) == 20, stem
        for slide in slides:
            assert slide.xpath('.//span[@class="ty-wording"]'), slide.get("id")
        if stem == "ty-news-story":
            assert page.xpath('//script[starts-with(@src,"external/ty-unit-pairs.js")]')
            assert len(page.xpath('//main//iframe[@class="video"]')) == 3
assert found == ids, f"Unmatched reading alternatives: {found ^ ids}"
for name in ("ty-display.js", "ty-display.css", "ty-unit-pairs.js", "ty-unit-pairs.css"):
    assert (root / "external" / name).read_bytes() == (Path("assets") / name).read_bytes(), name
print(f"Verified {len(found)} passages, 20 story slides and 20 projects.")
