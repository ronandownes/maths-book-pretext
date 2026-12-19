"""Run after pretext build web. Check statistics and algebra wording against the book and HTML."""
from pathlib import Path
from lxml import etree, html

xml_id = "{http://www.w3.org/XML/1998/namespace}id"
source = {}
for path in Path("source/statistics").glob("*.ptx"):
    section = etree.parse(str(path)).getroot()
    source[section.get(xml_id)] = section

for section in etree.parse("source/jc-algebra-equations-inequalities.ptx").findall("section"):
    source[section.get(xml_id)] = section

lessons = [lesson for subject in ("statistics", "algebra")
           for lesson in etree.parse(f"xsl/{subject}-readings.xml").findall("lesson")]
root = Path("output/web")
seen = set()
for lesson in lessons:
    name = lesson.get("ref")
    page = html.parse(str(root / (name + ".html")))
    assert len(page.xpath('//script[starts-with(@src,"external/reading.js")]')) == 1, name
    assert page.xpath('//link[starts-with(@href,"external/reading.css")]'), name
    if name == "algebra-equations-intro":
        ids = page.xpath('//section[@id=$name]//@id', name=name)
        assert len(set(ids)) == len(ids), "Duplicate equation lesson anchor"
        prose = source[name].xpath('.//p[@xml:id and text()[normalize-space()]]/@xml:id')
        assert set(prose) == set(lesson.xpath("passage/@ref")), "Missing equation lesson wording"
        for term, short in (("left-hand side", "LHS"), ("right-hand side", "RHS")):
            text = "".join(source[name].itertext())
            assert 0 <= text.find(term) < text.find(short), short
    for passage in lesson.findall("passage"):
        ref = passage.get("ref")
        assert ref and ref not in seen, ref
        seen.add(ref)
        p, = source[name].xpath('.//p[@xml:id=$ref]', ref=ref)
        spans = page.xpath('//main//*[@id=$ref]//span[@class="reading-text"]', ref=ref)
        assert spans, ref
        parts = [child for child in p if child.tag != "idx"]
        start = p.find("idx").tail if p.find("idx") is not None else p.text
        slots = [start] + [child.tail for child in parts]
        assert [x.text for x in spans] == [text for text in slots if text], ref
        for mode in ("plain", "formal"):
            variant = passage.find(mode)
            assert [x.tag for x in variant] == [x.tag for x in parts], ref
            assert all(not x.text and not x.attrib and len(x) == 0 for x in variant), ref
            words = [variant.text] + [x.tail for x in variant]
            assert all(original or not alt for original, alt in zip(slots, words)), ref
            expected = [alt or "" for original, alt in zip(slots, words) if original]
            assert [x.get("data-" + mode) for x in spans] == expected, (ref, mode)
for file in ("reading.js", "reading.css"):
    assert (root / "external" / file).read_bytes() == (Path("assets") / file).read_bytes()
print(f"Verified three wordings in {len(seen)} passages across {len(lessons)} lessons.")
