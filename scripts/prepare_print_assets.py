#!/usr/bin/env python3
"""Prepare the book cover and SVG artwork for PDF output."""

from io import BytesIO
from pathlib import Path
import shutil

import pymupdf
from lxml import etree
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "source" / "main.ptx"
ASSETS = ROOT / "assets"
COVER = ASSETS / "well-connected-maths-cover.webp"
COVER_PDF = ASSETS / "well-connected-maths-cover.pdf"
COVER_WEB = ASSETS / "well-connected-maths-cover-current.webp"


def prepare_cover() -> None:
    """Typeset one cover for print and render the same page for the web."""
    book = etree.parse(str(SOURCE)).find("book")
    title = book.findtext("title")
    subtitle = book.findtext("subtitle")
    author = book.findtext("frontmatter/bibinfo/author/personname")
    codes = [part.findtext("title") for part in book.findall("part")]

    # Reuse the two illustrations from the original cover at their natural
    # proportions. The source file stays intact. Only the text is typeset.
    with Image.open(COVER) as original:
        if original.size != (1024, 1536):
            raise SystemExit("Check the artwork positions on the source cover.")
        artwork = BytesIO()
        original.save(artwork, "PNG")

    source = pymupdf.open()
    originals = source.new_page(width=1024, height=1536)
    originals.insert_image(originals.rect, stream=artwork.getvalue())
    cover = pymupdf.open()
    page = cover.new_page(width=1024, height=1536)
    page.draw_rect(page.rect, color=None, fill=(0.989, 0.984, 0.969))
    navy = (0.015, 0.15, 0.275)
    blue = (0.07, 0.30, 0.43)

    def label(text, baseline, size, face="tibo", colour=navy, centre=512, width=900):
        font = pymupdf.Font(face)
        size = min(size, width / font.text_length(text, fontsize=1))
        x = centre - font.text_length(text, fontsize=size) / 2
        page.insert_font(fontname="wc" + face, fontbuffer=font.buffer)
        page.insert_text((x, baseline), text, fontsize=size, fontname="wc" + face, color=colour)

    page.show_pdf_page(pymupdf.Rect(260, 41, 356, 131), source, 0, clip=pymupdf.Rect(667, 29, 879, 226))
    label("Well Connected", 103, 50, "hebo", centre=570)
    first, join, subject = title.partition(" in ")
    if join:
        label(first, 291, 182)
        label(join.strip() + " " + subject, 461, 190)
    else:
        label(title, 375, 190)
    label(subtitle, 541, 51, "hebo", blue)
    label("Junior Cycle  ·  Transition Year  ·  Leaving Certificate", 612, 38, "helv")
    label("   ·   ".join(codes[2:]), 665, 38, "hebo")
    page.show_pdf_page(pymupdf.Rect(96, 698, 928, 1418), source, 0, clip=pymupdf.Rect(58, 690, 966, 1451))
    label(author, 1483, 80)
    cover.set_metadata({"title": title, "subject": subtitle, "author": author})
    cover.save(COVER_PDF, garbage=4, deflate=True)
    pixels = page.get_pixmap()
    Image.frombytes("RGB", (pixels.width, pixels.height), pixels.samples).save(
        COVER_WEB, "WEBP", quality=96, method=6
    )
    cover.close()
    source.close()

    # CI builds the web edition before preparing the print assets.
    web_output = ROOT / "output" / "web"
    if web_output.is_dir():
        external = web_output / "external"
        external.mkdir(parents=True, exist_ok=True)
        shutil.copy2(COVER_WEB, external / COVER_WEB.name)


def main() -> None:
    document = etree.parse(str(SOURCE))
    document.xinclude()
    image_sources = sorted(
        {
            image.get("source")
            for image in document.xpath(".//image[@source]")
            if image.get("source")
        }
    )
    svg_sources = set()
    for source in image_sources:
        source_path = Path(source)
        if source_path.suffix.lower() == ".svg":
            svg_sources.add(source_path)
        elif not source_path.suffix:
            # Extensionless image sources let PreTeXt select PDF for print
            # and SVG for web. Build the print counterpart when an SVG exists.
            svg_sources.add(source_path.with_suffix(".svg"))

    prepared = 0
    for source_path in sorted(svg_sources):
        svg_path = (ASSETS / source_path).resolve()
        if ASSETS.resolve() not in svg_path.parents:
            raise SystemExit(f"Image path leaves the assets directory: {source_path}")
        if not svg_path.is_file():
            if source_path.suffix.lower() == ".svg":
                raise SystemExit(f"SVG image is missing: {svg_path.relative_to(ROOT)}")
            continue

        pdf_path = svg_path.with_suffix(".pdf")
        svg_document = pymupdf.open(str(svg_path))
        try:
            pdf_bytes = svg_document.convert_to_pdf()
        finally:
            svg_document.close()
        if not pdf_bytes.startswith(b"%PDF-"):
            raise SystemExit(f"Could not convert SVG to PDF: {source_path}")
        pdf_path.write_bytes(pdf_bytes)
        prepared += 1

    if prepared == 0:
        raise SystemExit("No SVG image sources were prepared for print.")

    if not COVER.is_file():
        raise SystemExit(f"Cover image is missing: {COVER.relative_to(ROOT)}")
    prepare_cover()
    if COVER_PDF.stat().st_size < 10_000:
        raise SystemExit("The prepared PDF cover is unexpectedly small.")

    print(f"Prepared {prepared} vector diagrams for the PDF edition.")
    print(f"Prepared front cover: {COVER_PDF.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
