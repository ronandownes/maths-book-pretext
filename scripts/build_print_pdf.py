#!/usr/bin/env python3
"""Build the full book and its standalone PDF booklets for the downloads folder."""

from pathlib import Path
import re
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[1]
LATEX_DIR = ROOT / "output" / "print-latex"
LATEX_SOURCE = LATEX_DIR / "main.tex"
LATEX_PDF = LATEX_DIR / "main.pdf"
PRINT_PDF = ROOT / "output" / "print" / "well-connected-maths.pdf"
BOOKLETS = {"counting": "first-steps-counting.pdf"}
SVG_SUFFIX = re.compile(r"\.svg\b", re.IGNORECASE)
PDF_ASSET = re.compile(r"(external/[^\s{}]+\.pdf)", re.IGNORECASE)


def use_prepared_pdf_graphics() -> int:
    source = LATEX_SOURCE.read_text(encoding="utf-8")
    updated, count = SVG_SUFFIX.subn(".pdf", source)

    missing = sorted(
        relative
        for relative in set(PDF_ASSET.findall(updated))
        if not (LATEX_DIR / relative).is_file()
    )
    if missing:
        raise SystemExit("Missing PDF graphics in the print folder: " + ", ".join(missing))

    LATEX_SOURCE.write_text(updated, encoding="utf-8")
    print(f"Prepared LaTeX with {count} SVG references redirected to PDF assets.")
    return count


def build_booklets() -> None:
    """Only copy the finished PDFs into the full book's deployment folder."""
    for target, filename in BOOKLETS.items():
        subprocess.run(["pretext", "build", target], cwd=ROOT, check=True)
        pdf = ROOT / "output" / target / filename
        if not pdf.read_bytes().startswith(b"%PDF-"):
            raise SystemExit(f"Invalid booklet: {pdf}")
        shutil.copy2(pdf, PRINT_PDF.parent / filename)
        print(f"Built booklet: {filename}")


def main() -> None:
    subprocess.run(["pretext", "build", "print-latex"], cwd=ROOT, check=True)
    if not LATEX_SOURCE.is_file():
        raise SystemExit(f"PreTeXt did not create {LATEX_SOURCE.relative_to(ROOT)}")

    external = LATEX_DIR / "external"
    shutil.copytree(ROOT / "assets", external, dirs_exist_ok=True)
    use_prepared_pdf_graphics()
    subprocess.run(
        [
            "latexmk",
            "-xelatex",
            "-interaction=nonstopmode",
            "-halt-on-error",
            "-file-line-error",
            "main.tex",
        ],
        cwd=LATEX_DIR,
        check=True,
    )
    if not LATEX_PDF.is_file() or LATEX_PDF.stat().st_size < 50_000:
        raise SystemExit("The compiled PDF is missing or unexpectedly small.")

    PRINT_PDF.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(LATEX_PDF, PRINT_PDF)
    print(f"Built print edition: {PRINT_PDF.relative_to(ROOT)} ({PRINT_PDF.stat().st_size:,} bytes)")
    build_booklets()


if __name__ == "__main__":
    main()
