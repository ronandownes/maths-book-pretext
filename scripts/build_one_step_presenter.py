"""Generate the board presenter from the book's twelve canonical exercise equations."""
from pathlib import Path
import json
import re
from lxml import etree

root = Path(__file__).resolve().parents[1]
src = root / "source/jc-algebra-equations-inequalities.ptx"
doc = etree.parse(str(src))
questions = []
for eid, sign in (("one-step-subtract", "+"), ("one-step-add", "-")):
    nodes = doc.xpath(f"//*[@xml:id='{eid}']/statement/ol/li/p/m", namespaces={"xml":"http://www.w3.org/XML/1998/namespace"})
    if len(nodes) != 6:
        raise ValueError(f"{eid} must have six equations")
    for node in nodes:
        match = re.fullmatch(r"x([+-])(\d+)=(\d+)", node.text.strip())
        if not match or match[1] != sign:
            raise ValueError(f"Unexpected equation: {node.text}")
        questions.append({"sign": match[1], "a": int(match[2]), "b": int(match[3])})
# Check the variation principle, including the transition between sets.
for left,right in zip(questions,questions[1:]):
    if sum(left[k] != right[k] for k in ("sign","a","b")) != 1:
        raise ValueError(f"More than one change between {left} and {right}")
for q in questions:
    assert q["a"] > 0 and q["b"] > 0
    assert (q["b"]-q["a"] if q["sign"]=="+" else q["b"]+q["a"]) > 0
out = root / "output/web"
target = out / "interactives/linear-equations-one-step.html"
target.parent.mkdir(parents=True, exist_ok=True)
template = (root / "assets/interactives/linear-equations-one-step.html").read_text(encoding="utf-8")
marker = "/* EQUATIONS_FROM_BOOK */ []"
assert template.count(marker) == 1
target.write_text(template.replace(marker, json.dumps(questions)), encoding="utf-8")
launcher = "linear-equations-presenter.js"
(out / launcher).write_text((root / "assets" / launcher).read_text(encoding="utf-8"), encoding="utf-8")
page = out / "algebra-linear-one-step-unit.html"
html = page.read_text(encoding="utf-8")
assert "linear-equations-one-step.html" in html and "</body>" in html
tag = f'<script defer src="{launcher}" data-wc-linear-equations="1"></script>'
if tag not in html:
    page.write_text(html.replace("</body>", tag + "\n</body>", 1), encoding="utf-8")
print("Verified twelve equations, one change at a time; generated board presenter and linked lesson.")
