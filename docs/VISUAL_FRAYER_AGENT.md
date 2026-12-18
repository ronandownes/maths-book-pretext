# Well Connected Visual Frayer Agent

This is an on-demand specialist pass inside the [PreTeXt Book Agent](BOOK_AGENT.md), not a second book, a permanent parallel agent, or a publishing service. Use it when a word, symbol or distinction would be easier to learn from a labelled visual. The root production contract still governs all changes.

**Ask for it:** “Use the Visual Frayer Agent on [term] in [chapter]. Here is what pupils should notice.” Corrections such as “label the point rather than the whole instrument” should go in the relevant concept record beside the source; promote a correction to this guide only if it applies across concepts.

## What to build

1. **Start from the concept.** Locate its canonical lesson, glossary entry and existing model. State the single feature pupils must notice and a plausible near miss. Reuse the canonical term, notation and source ID rather than duplicating definitions.
2. **Make the visual do mathematical work.** Put the term at the centre or as the unambiguous heading. Draw the relationship with meaningful labels: positions, parts, scale, unit, overlap or change as appropriate. For an instrument, label how its parts are used. Prefer a simple original vector or native model to a decorative picture; retain useful physical objects and compare what changes in the non-example.
3. **Keep the four Frayer regions:** **Meaning** (short precise definition), **What to look for** (defining feature, not superficial detail), **Examples** (one visible demonstration and its notation where useful), **Non-examples** (a near miss changing one decisive feature, with why). Keep the content and its reading order available in text even if a responsive visual groups the regions differently.
4. **Give one independent retrieval check.** Ask the pupil to point to a feature, compare or justify before the explanation is revealed. A native PreTeXt exercise/solution is sufficient for click-to-reveal where supported. Never hide the main term or definition behind a control or require hover/colour recognition. Test keyboard and touch when adding a control; include a usable print fallback.

## Colour and access

Use the existing Well Connected palette: named blue for mathematical language and working; named green for thinking cues; black for original questions and notation; grey for guides and grid; red only for earned ticks or teacher corrections. The words and line styles still convey the meaning without colour. Supply a short image description and a longer equivalent reading where needed; omit redundant decoration from the accessible name. Use labelled shapes, not colour alone, and allow cards to stack on mobile. Check focus order, large touch targets, notes in print and grayscale, and keep mathematics identical where the reading register changes.

![Labelled sequence example. The first row is A, B, C; the second is B, A, C. Positions 1 and 2 differ.](visual-frayer-sequence.svg)

For this sample, the decisive feature is **position**: `(A,B,C)` and `(B,A,C)` are different sequences; the unordered set `{A,B,C}` is not a sequence. Ask “Which positions changed?” before revealing the answer.

## Handoff and improvement

Use the [native starter](visual-frayer-template.ptx) in the existing chapter; keep its semantic reading order and replace placeholder IDs, prose, path and descriptions. Return the term, stable IDs, asset/source/licence, the example and near miss, how the visual proves the distinction, the retrievable check, and named tests run/not run. Before saying it is ready, check mathematical accuracy, render the actual entry point at wide and narrow widths, and check its print fallback. Record the author's correction and why; avoid inventing a new global rule from one instance.
