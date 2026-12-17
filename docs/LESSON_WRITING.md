# Writing and reviewing a maths lesson

Give each lesson the same title, example and starting values in the book and Maths Apps. A pupil should be able to move between them without starting the problem again.

## Book writer

Model the page on [List the outcomes](../source/jc-sp-spaces.ptx). Read it aloud. Keep questions short and allow time to think.

1. **Start with a puzzle.** “The coin lands heads. Are you finished?” Recall only what the pupil needs to begin.
2. **Say what success looks like.** Put the outcome code beside one testable intention. “I can list every possible outcome once and explain how I know my list is complete.”
3. **Work one example.** Define a term where it first helps. Show why each step works. Connect a path on the tree to one cell in the table. Include a way to check the answer on paper.
4. **Open the matching app.** Predict where T2 belongs. One partner traces the path and explains it. The other checks for gaps or repeats. Swap roles.
5. **Leave the thinking to the pupil.** Address a likely mistake. Use *Try it yourself* for independent practice, *Go further* to change a condition and *Before you finish* for a fresh question. Give reasoned answers separately.

Keep stable `xml:id` values. Test both directions of the book–app link, the printed example and the activity on a phone.

## Maths teaching reviewer · Inspectorate guidance

Read the page without the answers. Where must the pupil use mathematical language, justify a choice or correct an error? What will you see or hear that shows progress?

If a pupil adds two and three, ask them to point to a complete turn in “H, T, 1, 2, 3”. Model H1, let them finish the H row, then remove the prompt. Ask them to draw the T branches independently. Recheck with a four-sector spinner. If the pupil can explain both branches, ask what changes when the chicken wrap sells out.

These are editorial choices. [Looking at Our School 2022, updated January 2024, pp. 30–31](https://oide.ie/wp-content/uploads/2023/10/looking-at-our-school-2022-a-quality-framework-for-post-primary-schools-209e3a3a-19fd-.pdf#page=31) supports shared success criteria, purposeful questioning, planned challenge and feedback pupils can act on. The [Scoil Chonglais Mathematics inspection, June 2024, section 1](https://assets.gov.ie/static/documents/09fe3ad4/scoil-chonglais-baltinglass-co-wicklow-wicklow-7b3e2c72-4ffc-4e60-8585-20a1cf.pdf#page=4) illustrates how one school used discussion and revisited learning intentions. Inspectors recommended more opportunities for pupils to use key terms and closer review of written work.

## Curriculum reviewer

The years suggest a teaching order. [Junior Cycle outcomes span three years](https://www.curriculumonline.ie/junior-cycle/junior-cycle-subjects/mathematics/expectations-for-students/). Use N10, N20 and N31 for the opening Number chapters in First, Second and Third Year. The 40s are for TY. Use 50s for Fifth Year and 60s for Sixth Year, with the level in front. Keep official outcome codes such as SP.1a separate.

### Writing the next Number lesson

1. Open [Number 10](../source/jc-looking-at-numbers.ptx) alongside the [Gallery’s Natural Numbers chapter](https://ronandownes.github.io/gallery/am1/viewer.html#page=28) and [Junior Cycle Number outcomes](https://ronandownes.github.io/learning-outcomes/?subject=jc-maths#number-strand).
2. Pick one thing pupils should be able to explain. In “What counts as one?” ask how the same picture can show three, six or twelve. Look for an answer that names boxes, pairs and dots.
3. Check what is already in Number 10 and [Number 11](../source/jc-working-with-numbers.ptx). Keep one clear explanation. Link back to it when a later problem reuses the idea. Add a fresh example where the pupil needs a new step.
4. Use the Gallery to spot gaps. Write an original problem and check which outcome it helps pupils demonstrate.

### Statistics and Probability

Pair each strand outcome (SP) with a skill from the Unifying strand (U). The last column points ahead to further study.

| Book reference | Book and app | Junior Cycle focus | Evidence to look for | Leaving Cert connection |
| --- | --- | --- | --- | --- |
| SP11 · Outcomes and chance | List the outcomes | SP.1a–b, U.4 | Matches tree and table and explains the count | 1.1–1.2 Counting and sample spaces |
| SP11 · Outcomes and chance | Measure chance | SP.2a–c, U.13 | Explains why an estimate may move away from the probability | 1.2–1.3 Events and repeated trials |
| SP20 · Collecting and displaying data | Plan an investigation | SP.3a–c, U.6 | Identifies whom a method misses and checks the frequency total | 1.4–1.5 Populations and samples |
| SP20 · Collecting and displaying data | Choose a display | SP.3d and SP.3f, U.4 | Draws a display and explains what another would obscure | 1.6 Graphical summaries |
| SP31 · Summaries and claims | Summarise the data | SP.3e, U.9 | Chooses a measure and interprets it in minutes | 1.6 Centre and spread |
| SP31 · Summaries and claims | Question a claim | SP.3g–h, U.10 | Revises a headline using a count and limits it to the sample | 1.4, 1.7 Conclusions and inference |

Check the [Junior Cycle specification, pp. 14 and 20](https://curriculumonline.ie/getmedia/6a7f1ff5-9b9e-4d71-8e1f-6d4f932191db/JC_Mathematics_Specification.pdf#page=20). Use a thin rule and a Higher Level label for ordered back-to-back stem-and-leaf plots (SP.3d) and the mean of a grouped frequency distribution (SP.3e). Check the [Leaving Certificate syllabus, pp. 17, 19 and 21](https://curriculumonline.ie/getmedia/f6f2e822-2b0c-461e-bcd4-dfcde6decc0c/SCSEC25_Maths_syllabus_examination-2015_English.pdf#page=17) for progression. Keep consultation drafts separate.

Recalculate examples independently. Does the task actually elicit each claimed skill? A correct click alone gives little evidence of reasoning. Look for an independent explanation in a new case. Use fictional data, keep student information out of public materials and check relevant school policies on assessment and data protection when planning a class survey. Never invent classroom experiences or results.

### Offer three ways to read a statistics lesson

Keep the concise version in the PreTeXt paragraph. It also serves print and readers with scripts disabled. Give the paragraph a stable XML ID, keeping its existing web anchor. Add the two alternatives under the corresponding lesson in [statistics-readings.xml](../xsl/statistics-readings.xml).

* **Simpler** uses short sentences and familiar actions. Explain each term when it first appears.
* **Concise** gives the idea directly.
* **More formal** uses the mathematical language pupils will meet in questions and solutions.

Each empty tag stands for the matching inline element in the paragraph, in order. Keep the same tags, including links, maths and terms. Omit index entries. Only write where the source paragraph already has text. Check that the question asks for the same reasoning in every version. These choices describe language, with no age or attainment label.

After building the web book, run `python scripts/check_statistics_readings.py` and `python scripts/add_ty_displays.py`. Change the wording midway through a worked example, keep a solution open and follow a link to the next lesson.
