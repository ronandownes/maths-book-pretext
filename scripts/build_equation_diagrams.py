"""Render two-sided subtraction from the worked steps in the PreTeXt lesson.

Run from the book root, with --check to catch stale or inconsistent figures.
The SVG uses native paths and text supported by the book's print converter.
"""
import argparse
from pathlib import Path
from xml.sax.saxutils import escape
import re
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "source/jc-algebra-equations-inequalities.ptx"
ASSETS = ROOT / "assets/diagrams"
INK, EDGE = "#182532", "#374a5c"
BLUE, GREEN = "#0755c4", "#09674f"


def label(x, y, value, size=24, colour=INK, bold=False, anchor="middle", maths=False):
    face = 'Times New Roman, serif' if maths else 'Arial, sans-serif'
    weight = "bold" if bold else "normal"
    return (f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-family="{face}" '
            f'font-size="{size}" font-weight="{weight}" fill="{colour}">{value}</text>')


def path(d, stroke=EDGE, width=3, fill="none"):
    return (f'<path d="{d}" stroke="{stroke}" stroke-width="{width}" fill="{fill}" '
            'stroke-linecap="round" stroke-linejoin="round"/>')


def balance(centre, lhs, rhs, title, remove=None):
    """The midpoint of the two pan centres is the fulcrum in both states."""
    out = [f'<g transform="translate({centre} 0)">',
           label(0, 34, title, 32, BLUE if not remove else INK, True, maths=True),
           path('M-25 159 L0 111 L25 159 Z', EDGE, 3, '#eef2f5'),
           path('M-32 160 H32', EDGE, 5),
           path('M-90 113 H90', EDGE, 6)]
    for pan, items in ((-90, lhs), (90, rhs)):
        out.append(f'<g transform="translate({pan} 0)">')
        for i, block in enumerate(items):
            cx = (2*i - len(items) + 1)*26
            marked = remove is not None and i == remove[0 if pan < 0 else 1]
            if marked:
                # The PDF converter ignores stroke-dasharray. Draw the dashes as
                # separate strokes so that photocopies identify both removed blocks.
                out += [f'<g transform="translate({cx-23} 48)">',
                        '<rect width="46" height="42" rx="5" fill="#eff9f5"/>',
                        path('M0 5 Q0 0 5 0 M10 0 H16 M20 0 H26 M30 0 H36 M41 0 Q46 0 46 5 '
                             'M46 10 V16 M46 20 V26 M46 30 V34 M46 37 Q46 42 41 42 '
                             'M36 42 H30 M26 42 H20 M16 42 H10 M5 42 Q0 42 0 37 '
                             'M0 32 V27 M0 23 V18 M0 14 V10', GREEN, 2.2), '</g>']
            else:
                out.append(f'<rect x="{cx-23}" y="48" width="46" height="42" rx="5" '
                           f'stroke="{EDGE}" stroke-width="2.3" fill="#eaf0f6"/>')
            out.append(label(cx, 79, block, 30, GREEN if marked else INK, maths=True))
        # A shallow pan and a short support at the centre of its load.
        out += [path('M0 102 V113', EDGE, 5),
                path('M-57 92 H57 L46 102 H-46 Z', EDGE, 2.5, '#dce4ec'),
                '</g>']
    out += ['<circle cx="0" cy="113" r="18" fill="white" stroke="#09674f" stroke-width="3"/>',
            path('M-8 109 H8 M-8 117 H8', GREEN, 4),
            path('M0 52 V85 M-7 77 L0 85 L7 77', GREEN, 3.5), '</g>']
    return out


def number_line(start, end, term):
    # One mark per integer, with room past each end of the move.
    count = start-end
    if not 2 <= count <= 6:
        raise ValueError("This layout supports leftward moves of 2–6 units")
    step = 288 // (count+2)
    left = 185 - (count*step)//2
    right = left + count*step
    arc_label = f"−x = −{count}" if term == "x" else f"−{term}"
    out = ['<g id="number-line">',
           label(185, 218, f"Move {count} units left", 23, GREEN, True),
           path("M15 307 H355 M346 301 L355 307 L346 313", EDGE, 2.6)]
    for n in range(end-1, start+2):
        x = left + (n-end)*step
        highlight = n in (start, end)
        out.append(path(f'M{x} 300 V315', EDGE, 3 if highlight else 2))
        if highlight:
            out.append(f'<circle cx="{x}" cy="307" r="5.5" fill="{BLUE}"/>')
        out.append(label(x, 345, n, 26 if highlight else 21,
                         BLUE if highlight else INK, highlight))
    # Start above the original value and finish with one arrowhead above the answer.
    out += [path(f'M{right} 291 C{right-17} 222 {left+17} 222 {left} 291', BLUE, 3.8),
            path(f'M{left-4} 278 L{left} 291 L{left+12} 283', BLUE, 3.8),
            label(185, 282, arc_label, 27, BLUE, True, maths=True), '</g>']
    return out


def maths(s):
    return s.replace("+", " + ").replace("-", " − ").replace("=", " = ")


def algebra(steps, term):
    out = ['<g id="algebra">', label(550, 218, f"Subtract {term} from both sides", 22, GREEN, True)]
    for i, (lhs, rhs) in enumerate(steps):
        y = 257 + 43*i
        c = BLUE if i else INK
        out += [label(545, y, maths(lhs), 30, c, i == 2, 'end', True),
                label(563, y, '=', 30, c, i == 2, maths=True),
                label(581, y, maths(rhs), 30, c, i == 2, 'start', True)]
    return out + ['</g>']


def diagram(lesson, name):
    section = lesson.find(f".//paragraphs[@xml:id='additive-eliminate-{name}']",
                          {"xml": "http://www.w3.org/XML/1998/namespace"})
    steps = [row.text.replace(' ', '').split('&=') for row in section.find('md').findall('mrow')]
    (lhs, rhs), middle, final = steps
    if name == 'number':
        term = re.fullmatch(r'x\+([2-6])', lhs)[1]
        start = int(rhs)
        end = start - int(term)
        pans = (['x', term], [str(end), term])
        marked = (1, 1)
    else:
        term = 'x'
        end = int(re.fullmatch(r'x\+([1-6])', rhs)[1])
        if lhs != '2x':
            raise ValueError('Expected two x-blocks')
        start = 2*end
        pans = (['x', 'x'], ['x', str(end)])
        marked = (1, 0)
    if middle != [f'{lhs}-{term}', f'{rhs}-{term}'] or final != ['x', str(end)]:
        raise ValueError(f'Check the worked steps in {name}')
    if not 1 < end < start < 99:
        raise ValueError('The balance needs positive block values within the available space')
    image = section.find("image")
    filename = ASSETS / Path(image.get("source")).name
    desc = image.findtext("shortdescription")
    if str(start) not in desc or str(end) not in desc:
        raise ValueError('Describe both endpoints in the PreTeXt alternative text')
    out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 740 365" role="img" aria-labelledby="title desc">',
           '<!-- Generated by scripts/build_equation_diagrams.py from the PreTeXt worked example. -->',
           f'<title id="title">Subtract {term} from both sides</title>',
           f'<desc id="desc">{escape(desc)}</desc>',
           '<rect width="740" height="365" fill="white"/>',
           *balance(164, *pans, maths(lhs+'='+rhs), marked),
           *balance(576, ['x'], [str(end)], maths('x='+str(end))),
           label(370, 84, '−'+term, 28, GREEN, True, maths=True),
           path('M333 104 H407 M396 95 L407 104 L396 113', GREEN, 4),
           path('M14 182 H726 M370 198 V352', '#c4cfd6', 1.5),
           *number_line(start, end, term), *algebra(steps, term), '</svg>']
    svg = '\n'.join(out) + '\n'
    ET.fromstring(svg)
    return filename, svg


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help="Verify without writing")
    args = parser.parse_args()
    lesson = ET.parse(SOURCE)
    for name in ('number', 'x'):
        file, drawing = diagram(lesson, name)
        if args.check:
            if file.read_text(encoding="utf-8") != drawing:
                raise SystemExit(f'Stale diagram: {file.name}')
        else:
            file.write_text(drawing, encoding="utf-8")
        print(('Checked' if args.check else 'Created'), file.name)
