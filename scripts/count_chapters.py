"""Count chapters and their direct sections by school year from the book's contents.

Run python scripts/count_chapters.py for all groups, or append AF for just
the Algebra and Functions groups. A section can be a short introduction,
an investigation or a long sequence of exercises. Counts refer to entries,
not class times.
"""
from argparse import ArgumentParser
from pathlib import Path

from lxml import etree

ROOT = Path(__file__).resolve().parents[1]
XML_ID = "{http://www.w3.org/XML/1998/namespace}id"


def label(n, word):
    return f"{n} {word}" + ("" if n == 1 else "s")


def chapter_codes(group):
    """Expected labels, also checked against the actual PreTeXt pages at publication."""
    prefix = group.get("strand") + group.getparent().get("digit", "")
    return [(f"{prefix}{n}", unit.get("ref")) for n, unit in enumerate(group.findall("unit"), 1)]


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("group", nargs="?", help="Exact contents group, e.g. Algebra or AF")
    args = parser.parse_args()
    book = etree.parse(str(ROOT / "source/main.ptx"))
    book.xinclude()
    chapters = {c.get(XML_ID): c for c in book.findall(".//part/chapter")}
    years = etree.parse(str(ROOT / "xsl/years.xml"))
    strands = {s.get("code"): s.get("name") for s in years.findall("strand")}
    count = 0
    for group in years.findall(".//group"):
        strand = group.get("strand")
        name = strands[strand]
        aliases = (strand, name, name.split(" and ")[0])
        if args.group and args.group.casefold() not in map(str.casefold, aliases):
            continue
        programme = next(group.iterancestors("programme")).get("ref")
        year = next(group.iterancestors("year"), None)
        scope = programme if year is None else f"{programme} / {year.get('name')}"
        refs = [(code, chapters[ref]) for code, ref in chapter_codes(group)]
        totals = [len(c.findall("section")) for _, c in refs]
        print(f"{scope} / {name} — "
              f"{label(len(refs), 'chapter')}, {label(sum(totals), 'section')}")
        for (code, chapter), number in zip(refs, totals):
            title = "".join(chapter.find("title").itertext()).strip()
            print(f"  {code}  {title} ({number})")
        count += len(refs)
    if not count:
        parser.error("No matching group in xsl/years.xml")


if __name__ == "__main__":
    main()
