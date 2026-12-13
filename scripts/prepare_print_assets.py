#!/usr/bin/env python3
"""Prepare the Well Connected Maths cover and SVG artwork for PDF output."""

from pathlib import Path
import shutil

import pymupdf
from lxml import etree
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "source" / "main.ptx"
ASSETS = ROOT / "assets"
COVER = ASSETS / "well-connected-maths-cover.webp"
COVER_PDF = ASSETS / "well-connected-maths-cover.pdf"
COVER_WEB = ASSETS / "well-connected-maths-cover-current.webp"


def prepare_cover() -> None:
    """Typeset the programme list using the original title and artwork.

    The original illustration is retained as a source asset. Both published
    editions receive the same newly composed cover, without the old slogan.
    """
    with Image.open(COVER) as original:
        original = original.convert("RGB")
    if original.size != (1024, 1536):
        raise SystemExit("Unexpected source cover dimensions; review the cover layout.")

    # Keep the existing title, logo, illustrations and author unchanged.
    # Compose the new editable text band between the title and artwork.
    top, bottom = 520, 690
    composed = Image.new("RGB", original.size, original.getpixel((16, top)))
    composed.paste(original.crop((0, 0, 1024, top)), (0, 0))
    composed.paste(original.crop((0, bottom, 1024, 1536)), (0, bottom))
    draw = ImageDraw.Draw(composed)
    for y in range(top, bottom):
        left = original.getpixel((12, y))
        right = original.getpixel((1012, y))
        fill = tuple((a + b) // 2 for a, b in zip(left, right))
        draw.line((0, y, 1023, y), fill=fill)

    font_names = (
        "DejaVuSerif-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf",
        "C:/Windows/Fonts/georgiab.ttf",
        "C:/Windows/Fonts/timesbd.ttf",
    )

    def load_font(size: int):
        for name in font_names:
            try:
                return ImageFont.truetype(name, size)
            except OSError:
                continue
        raise SystemExit("A supported bold serif font is required for the cover.")

    lines = (
        ("Junior Cycle · Leaving Certificate", 551),
        ("LCA · TY · L2LP", 605),
        ("Individualised Learning Units", 659),
    )
    for wording, centre_y in lines:
        size = 43
        font = load_font(size)
        while draw.textlength(wording, font=font) > 940 and size > 30:
            size -= 1
            font = load_font(size)
        if draw.textlength(wording, font=font) > 940:
            raise SystemExit("Cover programme label does not fit.")
        draw.text((512, centre_y), wording, font=font, fill=(8, 46, 80), anchor="mm")

    composed.save(COVER_WEB, "WEBP", quality=96, method=6)
    composed.save(COVER_PDF, "PDF", resolution=300.0)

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
