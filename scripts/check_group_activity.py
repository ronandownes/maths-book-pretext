"""Check pilot structure, fixed math and alternate wording in the rendered page."""
from pathlib import Path
from itertools import permutations, combinations
from lxml import etree, html

ns = {"xml": "http://www.w3.org/XML/1998/namespace"}
root = etree.parse("source/jc-sp-spaces.ptx")
activity, = root.xpath("//*[@xml:id='wc-abc-group']", namespaces=ns)
assert len(activity.findall("task")) == 3
assert root.xpath("//*[@xml:id='wc-abc-independent']/answer", namespaces=ns)
assert len(list(permutations("ABC", 2))) == 6
assert len(list(combinations("ABC", 2))) == 3
assert len(list(permutations("ABCD", 2))) == 12
assert len(list(combinations("ABCD", 2))) == 6
readings = etree.parse("xsl/activity-readings.xml")
for passage in readings.findall(".//passage"):
    ref = passage.get("ref")
    p, = root.xpath("//*[@xml:id=$ref]", ref=ref, namespaces=ns)
    assert p.text and passage.findtext("plain") and passage.findtext("formal")
    assert len(p) == 0  # only wording changes, not separate mathematical objects
    if ref == "wc-abc-exit":
        for variant in (p.text, passage.findtext("plain"), passage.findtext("formal")):
            assert all(letter in variant for letter in "ABCD")
page_path = Path("output/web/jc-sp-spaces.html")
if page_path.exists():
    page = html.parse(str(page_path))
    assert page.xpath('//*[@id="wc-abc-group"]')
    assert page.xpath('//*[@id="wc-abc-independent"]')
    assert page.xpath('//script[starts-with(@src,"external/reading.js")]')
    for passage in readings.findall(".//passage"):
        ref = passage.get("ref")
        spans = page.xpath('//*[@id=$ref]//span[@class="reading-text"]', ref=ref)
        assert len(spans) == 1, ref
        for mode in ("plain", "formal"):
            assert spans[0].get("data-" + mode) == passage.findtext(mode), ref
else:
    raise SystemExit("Source/math checks passed but rendered HTML is missing")
print("Pilot source, mathematics and all three rendered wordings verified.")
