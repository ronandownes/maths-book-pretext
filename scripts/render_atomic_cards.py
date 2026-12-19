#!/usr/bin/env python3
"""Render answer-first cards from the native PreTeXt exercises after web generation.

The native exercises remain the authoritative print/accessible source. This
replaces their web presentation only, retaining the original fragment IDs.
"""
from pathlib import Path
from lxml import etree, html
from html import escape
import re

IDS = ("atomic-over-to-you-addition", "atomic-over-to-you-transposition")


def build_cards(root, output):
    source = etree.parse(str(root / "source/jc-algebra-language.ptx"))
    page = output / "algebra-first-equations.html"
    doc = html.parse(str(page))
    for exercise_id in IDS:
        exercise = source.xpath("//*[@xml:id=$id]", id=exercise_id)[0]
        questions = exercise.xpath("statement/ol/li/p/m/text()")
        solutions = exercise.xpath("solution/ol/li")
        assert len(questions) == len(solutions) == 6, exercise_id
        title = escape(exercise.findtext("title"))
        pieces = [f'<div class="atomic-practice" id="{exercise_id}"><h3>{title}</h3>',
                  '<p class="atomic-instruction">Enter a value, then flip.</p><div class="atomic-grid">']
        for i, (q, solution) in enumerate(zip(questions, solutions), 1):
            lines = solution.xpath("p/m/text()")
            expected = re.fullmatch(r"\\boxed\{x=([+-]?\d+)\}", lines[-1])
            assert expected, lines[-1]
            assert all(lines), exercise_id
            pieces.append(f'<article class="atomic-card" data-expected="{expected.group(1)}">'
                          f'<details><summary aria-label="Question {i}: show or hide worked solution">'
                          f'<span class="atomic-equation">\\({escape(q)}\\)</span>'
                          '<span class="atomic-flip" aria-hidden="true">↻</span></summary>'
                          '<div class="atomic-working">')
            for line in lines:
                pieces.append(f'<p>\\({escape(line)}\\)</p>')
            pieces.append('</div></details><label class="atomic-attempt"><span>x =</span>'
                          f'<input type="text" inputmode="decimal" autocomplete="off" aria-label="Your answer to question {i}"></label>'
                          '<output class="atomic-feedback" aria-live="polite" hidden></output></article>')
        pieces.append('</div><p class="atomic-screenshot" hidden aria-live="polite">6/6 checked. Screenshot if your teacher requests it.</p></div>')
        replacement = html.fragment_fromstring(''.join(pieces))
        matches = doc.xpath("//*[@id=$id]", id=exercise_id)
        if not matches:
            raise ValueError(f"Native exercise fragment absent from generated lesson: {exercise_id}; available anchors: {doc.xpath('//*[@id]/@id')}")
        target = matches[0]
        # The ID can belong to a nested permalink instead of the exercise wrapper.
        if target.tag == "a":
            candidates = target.xpath("ancestor::article[contains(@class,'exercise')][1]")
            if candidates:
                target = candidates[0]
        target.getparent().replace(target, replacement)
    for script in doc.xpath("//script[contains(@src,'atomic-cards.js')]"):
        script.getparent().remove(script)
    script = etree.Element("script", src="external/atomic-cards.js?v=3", defer="defer")
    doc.find(".//body").append(script)
    page.write_bytes(etree.tostring(doc, method="html", encoding="UTF-8", doctype="<!DOCTYPE html>"))
    print("Rendered both answer-first exercises at their original fragments.")


if __name__ == "__main__":
    build_cards(Path("."), Path("output/web"))
