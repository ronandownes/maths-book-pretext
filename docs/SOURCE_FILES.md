# Finding and editing the book source

The source stays in one flat folder. Filenames group alphabetically by course,
strand and topic. Existing TY chapter files remain under `source/ty/`.

| Prefix | Material |
| --- | --- |
| `jc-number-` | Junior Cycle Number |
| `jc-algebra-` | Junior Cycle Algebra and Functions |
| `jc-geometry-` | Junior Cycle Geometry learning outcomes |
| `jc-trigonometry-` | Junior Cycle Trigonometry |
| `jc-statistics-` | Junior Cycle Statistics and Probability learning outcomes |
| `jc-sp-`, `lc-sp-` | Linked Statistics and Probability lessons. See [the writing and review guide](LESSON_WRITING.md). |
| `lc-ol-number-` | Leaving Certificate Ordinary Level Number |
| `lc-ol-algebra-`, `lc-ol-functions-`, `lc-ol-geometry-`, `lc-ol-statistics-` | Other LC Ordinary Level strands |
| `shared-` | Shared reference material and teaching source not assigned to a course |
| `draft-` | Future draft material |

Start with [N11, Looking at Numbers](../source/jc-looking-at-numbers.ptx). Its opening sections are “Counting objects” and “What counts as one?”. Continue in [N12, Working with Numbers](../source/jc-working-with-numbers.ptx).

## Years and learning outcomes

Edit the lesson in its PreTeXt source. Keep its `xml:id` so bookmarks continue to work. A new section in an existing chapter needs no entry in the year list.

[main.ptx](../source/main.ptx) assembles the chapters in reading order. [years.xml](../xsl/years.xml) groups chapters by programme, year and strand for the web and PDF. When adding a chapter to a year, put its ID in the corresponding group in the same order as the book. Use a single group per strand in each year. Add a `unit` with its chapter `ref`. The [numbering template](../xsl/year-numbers.xsl) adds the strand letters, year digit and position within that group, starting at 1. After N29 comes N210, the tenth Second Year Number chapter. Foundation Level has no year digit. Use the level with the code when referring across programmes. Titles come directly from the chapter. The reading guide is a preface in [jc-learning-paths.ptx](../source/jc-learning-paths.ptx).

Check coverage against the [learning outcomes index](https://ronandownes.github.io/learning-outcomes/). Keep the separate syllabus codes intact. The glossary, geometry appendix and bibliography belong in the back matter.

## Publishing

Saving changes to `main` starts the Build and publish PreTeXt book workflow.
Check that its build and deployment both succeed before refreshing the live book.

## Print editions

The web book and the combined PDF share `source/main.ptx`. Keep lesson text,
examples, questions and answers in the teaching sources. The contents use
`shorttitle` where a course name is long. The preface and part openings use
the full title. Programme names stay off the cover.

Build the four-page Counting booklet from the project root with `pretext build counting`.
Its short wrapper, `source/counting.ptx`, selects lessons by XInclude and stable
IDs. It arranges Junior Cycle, Ordinary Level and Higher Level on separate
A4 pages, then collects the answers. Its page breaks and answer visibility
live in `publication/booklet.ptx`. Check the layout after changing those lessons.

For another topic, select the lesson IDs in a new wrapper and register its
target in `project.ptx`. Check the resolved cross-references, answer pages and
print layout before adding it to `BOOKLETS` in `scripts/build_print_pdf.py`
and linking the PDF on the cover page. The existing publish job copies the
finished PDFs into `downloads/`.

For course editions, select the relevant chapters from the same source.
A Higher Level edition should include the shared Ordinary Level chapters
before their extensions. Include or link the required reference sections
and give each edition a short introduction specific to its readers.

## Filename changes

The following source files were renamed together with their include paths and
build-script references. Course content, identifiers and publication order were
preserved. Files already using consistent course prefixes retained their names.

| Previous filename | Current filename |
| --- | --- |
| `accuracy-standard-form.ptx` | `jc-number-accuracy-rounding.ptx` |
| `algebra-changing-subject.ptx` | `jc-algebra-changing-subject.ptx` |
| `algebra-division-fractions.ptx` | `jc-algebra-division-fractions.ptx` |
| `algebra-equations-inequalities.ptx` | `jc-algebra-equations-inequalities.ptx` |
| `algebra-factorisation.ptx` | `jc-algebra-factorisation.ptx` |
| `algebra-language.ptx` | `jc-algebra-language.ptx` |
| `algebra-patterns.ptx` | `jc-algebra-patterns.ptx` |
| `algebra-simplifying.ptx` | `jc-algebra-simplifying.ptx` |
| `algebra-substitution.ptx` | `jc-algebra-substitution.ptx` |
| `arithmetic.ptx` | `jc-number-operations.ptx` |
| `complex-numbers-chapter.ptx` | `lc-ol-number-complex-numbers.ptx` |
| `decimals-percentages.ptx` | `jc-number-decimals-percentages.ptx` |
| `expanding-brackets.ptx` | `jc-algebra-expanding-brackets.ptx` |
| `expansions-like-factors.ptx` | `jc-algebra-expansions-like-factors.ptx` |
| `expansions-unlike-factors.ptx` | `jc-algebra-expansions-unlike-factors.ptx` |
| `factors-multiples-primes.ptx` | `jc-number-factors-multiples-primes.ptx` |
| `financial-mathematics.ptx` | `shared-financial-mathematics.ptx` |
| `fractions.ptx` | `jc-number-fractions.ptx` |
| `glossary.ptx` | `shared-glossary.ptx` |
| `index-laws.ptx` | `jc-number-index-laws.ptx` |
| `indices-roots.ptx` | `jc-number-powers-roots.ptx` |
| `lc-ordinary-official-outcomes.ptx` | `lc-ol-official-outcomes.ptx` |
| `number-graphs.ptx` | `jc-number-graphs.ptx` |
| `number-introduction.ptx` | `jc-number-representation.ptx` |
| `number-patterns.ptx` | `jc-number-sequences.ptx` |
| `number-systems.ptx` | `jc-number-systems.ptx` |
| `order-of-operations.ptx` | `jc-number-order-of-operations.ptx` |
| `ratio-proportion.ptx` | `jc-number-ratio-proportion.ptx` |
| `scientific-notation.ptx` | `jc-number-scientific-notation.ptx` |
| `sequences-chapter.ptx` | `lc-ol-number-sequences-series.ptx` |
| `sequences-families.ptx` | `lc-ol-number-sequences-families.ptx` |
| `sequences-foundations.ptx` | `lc-ol-number-sequences-foundations.ptx` |
| `sequences-resources.ptx` | `lc-ol-number-sequences-resources.ptx` |
| `sequences-rules.ptx` | `lc-ol-number-sequences-rules.ptx` |
| `sequences-series-introduction.ptx` | `lc-ol-number-sequences-series-introduction.ptx` |
| `sets-chapter.ptx` | `jc-number-sets.ptx` |
| `specifications.ptx` | `shared-specifications.ptx` |
| `trigonometry-chapter.ptx` | `jc-trigonometry-ratios-triangles.ptx` |
| `unifying-strand.ptx` | `jc-unifying-strand.ptx` |
| `vectors-future-draft.ptx` | `draft-vectors.ptx` |
