"""Count chapters and their direct sections by school year from the book's contents.

Run python scripts/count_chapters.py for all groups, or append Algebra for just
the Algebra groups. A section can be a short introduction, an investigation or
a long sequence of exercises. These are counts of book entries, not class times.
"""
from argparse import ArgumentParser
from pathlib import Path

from lxml import etree

ROOT = Path(__file__).resolve().parents[1]
XML_ID = "{http://www.w3.org/XML/1998/namespace}id"


def label(n, word):
    return f"{n} {word}" + ("" if n == 1 else "s")


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("group", nargs="?", help="Exact contents group, e.g. Algebra")
    args = parser.parse_args()
    book = etree.parse(str(ROOT / "source/main.ptx"))
    book.xinclude()
    chapters = {c.get(XML_ID): c for c in book.findall(".//part/chapter")}
    years = etree.parse(str(ROOT / "xsl/years.xml"))
    count = 0
    for group in years.findall(".//group"):
        if args.group and args.group.casefold() != group.get("name").casefold():
            continue
        programme = next(group.iterancestors("programme")).get("ref")
        year = next(group.iterancestors("year"), None)
        scope = programme if year is None else f"{programme} / {year.get('name')}"
        refs = [(u.get("code"), chapters[u.get("ref")]) for u in group.findall("unit")]
        totals = [len(c.findall("section")) for _, c in refs]
        print(f"{scope} / {group.get('name')} — "
              f"{label(len(refs), 'chapter')}, {label(sum(totals), 'section')}")
        for (code, chapter), number in zip(refs, totals):
            title = "".join(chapter.find("title").itertext()).strip()
            print(f"  {code}  {title} ({number})")
        count += len(refs)
    if not count:
        parser.error("No matching group in xsl/years.xml")


if __name__ == "__main__":
    main()
