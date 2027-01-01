#!/usr/bin/env python3
"""Publish the full print edition's individual chapters and their direct web links.

The printed PDF remains authoritative: extraction preserves every page,
equation, diagram, visible page number and the layout of the complete chapter.
The explicit LaTeX destinations make the chapter boundaries independent of
titles, printed chapter numbers and changes in the teaching sequence.
"""
from pathlib import Path
from html import escape
import json
import re

import pymupdf
from lxml import etree

ROOT = Path(__file__).resolve().parents[1]
XML_ID = "{http://www.w3.org/XML/1998/namespace}id"
MARKER = "wc-chapter-"
PDF_RELATIVE = Path("downloads/well-connected-maths.pdf")


def chapter_records(source):
    book = etree.parse(str(source))
    book.xinclude()
    chapters = []
    for chapter in book.xpath("//part/chapter"):
        identifier = chapter.get(XML_ID)
        if not identifier or not re.fullmatch(r"[A-Za-z0-9_.-]+", identifier):
            raise ValueError(f"Missing/invalid stable chapter ID: {identifier}")
        title = "".join(chapter.find("title").itertext()).strip()
        section_ids = [s.get(XML_ID) for s in chapter.xpath(".//section | .//subsection")
                       if s.get(XML_ID)]
        chapters.append((identifier, title, section_ids))
    if not chapters or len({c[0] for c in chapters}) != len(chapters):
        raise ValueError("No chapters or duplicate stable chapter IDs")
    return chapters


def chapter_ranges(pdf, records):
    names = pdf.resolve_names()
    toc = pdf.get_toc()
    starts = []
    for identifier, _, _ in records:
        name = MARKER + identifier
        if name not in names:
            raise ValueError(f"Missing print destination: {name}")
        start = names[name]["page"]
        if not 0 <= start < pdf.page_count:
            raise ValueError(f"Invalid print destination page: {name}: {start}")
        starts.append(start)
    if starts != sorted(set(starts)):
        raise ValueError(f"Chapter destinations are not in unique document order: {starts}")

    for i, (identifier, title, sections) in enumerate(records):
        start = starts[i]
        limit = starts[i + 1] if i + 1 < len(starts) else pdf.page_count
        # The nearest outline entry on the first page is the chapter heading.
        # A later chapter, programme divider or backmatter entry at the same
        # or higher outline level marks the end, even before the next chapter.
        levels = [level for level, _, page in toc if page == start + 1]
        if not levels:
            raise ValueError(f"No chapter outline entry at {identifier}, page {start + 1}")
        level = min(levels)
        end = min([limit] + [page - 1 for depth, _, page in toc
                             if depth <= level and start < page - 1 <= limit])
        if not start < end <= pdf.page_count:
            raise ValueError(f"Empty chapter range: {identifier}")
        bookmarks = [[1, title, 1]]
        for depth, text, page in toc:
            if depth > level and start <= page - 1 < end:
                relative_level = min(depth - level + 1, bookmarks[-1][0] + 1)
                bookmarks.append([relative_level, text, page - start])
        yield identifier, title, sections, start, end, bookmarks


def recap_links(pdf, excerpt, start, end):
    """Keep the diagnostic and Priors links active when extracting the recap.

    insert_pdf keeps URI links but discards LaTeX named destinations. Resolve
    those within the booklet and send later references to the full edition.
    """
    base = "https://ronandownes.github.io/maths-book-pretext/"
    for index in range(start, end):
        page = excerpt[index - start]
        for link in pdf[index].get_links():
            dest = link.get("page", -1)
            if link["kind"] != pymupdf.LINK_NAMED or not 0 <= dest < pdf.page_count:
                continue
            if start <= dest < end:
                # The coordinates of a named destination use the PDF origin.
                point = link.get("to")
                to = pymupdf.Point(point) * pdf[dest].transformation_matrix if point else pymupdf.Point(0, 0)
                page.insert_link({"kind": pymupdf.LINK_GOTO, "from": link["from"],
                                  "page": dest - start, "to": to})
            else:
                page.insert_link({"kind": pymupdf.LINK_URI, "from": link["from"],
                                  "uri": f"{base}{PDF_RELATIVE.as_posix()}#page={dest + 1}"})


def write_chapter(pdf, target, title, start, end, bookmarks, *, recap=False):
    with pymupdf.open() as excerpt:
        excerpt.insert_pdf(pdf, from_page=start, to_page=end - 1, links=True, annots=True)
        if recap:
            recap_links(pdf, excerpt, start, end)
        excerpt.set_toc(bookmarks)
        metadata = pdf.metadata.copy()
        metadata["title"] = title + " — First Steps in Maths"
        excerpt.set_metadata(metadata)
        # Keep the original printed numbering, including the PDF viewer's labels.
        label = pdf[start].get_label()
        if label and label.isdigit() and int(label) > 0:
            excerpt.set_page_labels([{"startpage": 0, "prefix": "", "style": "D", "firstpagenum": int(label)}])
        excerpt.save(target, garbage=4, deflate=True)
    with pymupdf.open(target) as check:
        if check.page_count != end - start:
            raise ValueError(f"Chapter page count mismatch: {target}")


def add_download(page, identifier, chapter_title):
    text = page.read_text(encoding="utf-8")
    # Idempotent when re-staging. Keep all existing JavaScript and HTML intact.
    text = re.sub(r'<div class="chapter-pdf-download"[^>]*>.*?</div>', "", text, flags=re.S)
    main = re.search(r"<main\b[^>]*>", text, flags=re.I)
    if not main:
        raise ValueError(f"No main content on {page}")
    heading = re.search(r"<h([12])\b[^>]*>.*?</h\1>", text[main.end():], flags=re.I | re.S)
    if not heading:
        raise ValueError(f"No chapter/lesson heading on {page}")
    at = main.end() + heading.end()
    href = f"downloads/chapters/{identifier}.pdf"
    title = escape(chapter_title, quote=True)
    link = (f'<div class="chapter-pdf-download"><a href="{href}" download '
            f'aria-label="Download chapter PDF: {title}">Download chapter PDF</a></div>')
    page.write_text(text[:at] + "\n" + link + "\n" + text[at:], encoding="utf-8")


def publish_primary_recap(source, stage, pdf, manifest):
    """Keep the recap as a single printable unit as well as six chapter downloads."""
    book = etree.parse(str(source))
    book.xinclude()
    recap = book.find("./book/part")
    slug = recap.get(XML_ID)
    if slug != "primary-school-maths-recap":
        raise ValueError("Expected the primary recap as the opening part")
    title = recap.findtext("title")
    chapters = recap.findall("chapter")
    first = manifest[chapters[0].get(XML_ID)]["first_pdf_page"] - 1
    end = manifest[chapters[-1].get(XML_ID)]["last_pdf_page"]
    outline = pdf.get_toc()
    # Include the native part divider when it is present in the PDF outline.
    start = max((page - 1 for _, text, page in outline
                 if title in text and 0 < page <= first + 1), default=first)
    bookmarks = [[1, title, 1]]
    for chapter in chapters:
        entry = manifest[chapter.get(XML_ID)]
        page = entry["first_pdf_page"]
        bookmarks.append([2, entry["title"], page - start])
        for _, name, number in outline:
            if page <= number <= entry["last_pdf_page"] and entry["title"] not in name:
                bookmarks.append([3, name, number - start])
    write_chapter(pdf, stage / "downloads" / f"{slug}.pdf", title, start, end, bookmarks, recap=True)
    page = stage / f"{slug}.html"
    html = page.read_text(encoding="utf-8")
    marker = 'id="primary-recap-links"'
    if marker not in html:
        links = (f'<div {marker} class="chapter-pdf-download">'
                 '<a href="primary-start.html">Try six starting questions</a> · '
                 f'<a href="downloads/{slug}.pdf" download>Download the whole recap (PDF)</a></div>')
        html, count = re.subn(r"(<main\b.*?</h1>)", lambda m: m[1] + links, html, count=1, flags=re.S)
        if count != 1:
            raise ValueError("Missing primary recap heading")
        page.write_text(html, encoding="utf-8")
    print(f"Primary recap: {end - start} pages in one booklet.")


def publish(source, stage):
    records = chapter_records(source)
    full = stage / PDF_RELATIVE
    directory = stage / "downloads" / "chapters"
    directory.mkdir(parents=True, exist_ok=True)
    manifest = {}
    linked = 0
    with pymupdf.open(full) as pdf:
        for identifier, title, sections, start, end, bookmarks in chapter_ranges(pdf, records):
            target = directory / f"{identifier}.pdf"
            write_chapter(pdf, target, title, start, end, bookmarks)
            manifest[identifier] = {"title": title, "pages": end - start,
                                    "first_pdf_page": start + 1, "last_pdf_page": end}
            chapter_page = stage / f"{identifier}.html"
            if not chapter_page.is_file():
                raise ValueError(f"Missing chapter page: {chapter_page}")
            for page_id in dict.fromkeys([identifier, *sections]):
                page = stage / f"{page_id}.html"
                # A nested section may be part of a larger web page, rather
                # than be chunked independently.
                if page.is_file():
                    add_download(page, identifier, title)
                    linked += 1
            print(f"{identifier}: {end - start} pages")
        publish_primary_recap(source, stage, pdf, manifest)
    (directory / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    if len(manifest) != len(records):
        raise ValueError("Not every teaching chapter received a PDF")
    print(f"Published {len(manifest)} chapter PDFs and {linked} direct chapter/lesson links.")


if __name__ == "__main__":
    publish(ROOT / "source/main.ptx", ROOT / "output/stage")
