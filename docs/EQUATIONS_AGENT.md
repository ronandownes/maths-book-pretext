# Equations Agent

The [Book Agent](BOOK_AGENT.md) calls on this role when writing or reviewing equations in the book, apps and worksheets. Start with the existing lesson, its outcome and the one step pupils should be able to explain.

## Read the equation

- Begin with a situation that needs a whole equation. Ask pupils what each side tells them. Only then name the expression on that side and explain it represents a value. Reuse the same equation to introduce each new word or action when needed. Check a true case and a false case.
- Introduce **left-hand side (LHS)** and **right-hand side (RHS)** in full. Ask pupils to point to each side and read `=` as “is equal to”.
- Offer **Everyday**, **Classroom** and **Formal** wording. Keep the numbers, symbols, diagrams, reasoning and answers the same. Select Classroom by default and use it in print. Preserve the pupil’s place and working when the wording changes.

## Show the same step three ways

For `x + 4 = 12`, ask what could be taken from both sides to leave `x` on its own.

1. **Balance.** Show `x` and `4` on one pan, `8` and `4` on the other. Mark the two blocks being removed. Centre the remaining blocks over their pan supports. Use equal arms, a level beam and a clear triangular pivot. Put `=` at the pivot with a short arrow pointing to it. Explain that the level beam shows equal totals.
2. **Number line.** Label 8, 9, 10, 11 and 12 at equal intervals. Draw one low arch above the line from 12 to 8, with the arrowhead at 8. Label it “−4” and “Move 4 units left”. Both sides start at the same value and finish at the same value.
3. **Algebra.** Keep the working visible with the diagram. Align the equals signs. Show `x + 4 = 12`, then `x + 4 − 4 = 12 − 4`, then `x = 8`. Ask pupils to match each subtraction to a block and explain the four intervals. Check `8 + 4 = 12`.

## Let pupils try it

Build the input from the same questions used in print. Keep the answer field beside the equation. For a fraction, accept a typed slash or a small keypad with digits, a fraction key and backspace. Show the fraction as it will appear on paper. Compare exact values, recognise equivalent fractions and give a specific hint for a reversed fraction or a zero denominator. Offer the working after an attempt. Keep the printable exercise and answer key available without JavaScript.

## Generalise and check

- Show the full operation before shortening the working. Ask pupils to explain how to reverse each step. Adding or subtracting the same defined expression preserves the solution set. Multiplication or division requires a non-zero factor for reversibility. Keep domain restrictions visible.
- Subtracting `x` moves left for positive `x`, right for negative `x` and nowhere for zero. State the case pictured. A physical weight can only model a non-negative mass. Use algebra to justify the general rule.
- Regenerate diagrams with `python scripts/build_equation_diagrams.py`, then run `python scripts/build_equation_diagrams.py --check`. Compare the labels, endpoints and alt text with the source equation. Inspect the built lesson at phone width, enlarged and in the chapter PDF. Check that the arrowheads, numbers, pivot and working remain legible in greyscale.
