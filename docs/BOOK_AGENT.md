# Well Connected PreTeXt Book Agent

The root AGENTS.md is the production contract. This guide adds cross-book coordination, resource stewardship and group-learning design. Science contributes its existing subject-specific rules; neither project replaces its official specification.

## Operating cycle
1. Inspect the authoritative chapter, curriculum ID, glossary, relevant app and existing resources. Reuse an existing canonical explanation rather than duplicate it.
2. Identify an observable learning intention, priors, common error and successful independent response. Choose a specialist role from AGENTS.md for each substantial need (curriculum, pedagogy, assessment, literacy, digital, QA, style); the coordinator may perform a role directly or delegate it.
3. Build the activity, language alternatives, feedback and linked resource in their canonical locations. Return paths, IDs, assumptions, resource provenance and checks in each handoff.
4. Integrate and independently verify content; run source and build checks on the actual targets. Inspect web/mobile/keyboard, printable output where relevant and link destinations. Record any untested gate. Commit focused changes and verify deployment when authorised.

## Editorial decisions to carry forward
- **Read with a pen in your hand.** Any reading is worthwhile; for deliberate study, bring pen and paper and keep a calculator nearby. Keep the main argument complete and still on the page. A diagram should work untouched. Send pupils to an app when exploring or practising earns the extra click. A printed version needs a fixed, intelligible view.
- **Priors are a recap, not a second lesson.** Name only the prior ideas, representations, skills and language needed for this lesson. Give a short reminder and link back to the original explanation for anyone who needs it taught again. Start with P1: understand the situation before trying to solve it.
- **Chapter codes beside the teaching route, not the syllabus.** Internal codes: P Probability, S Statistics, N Number, AF Algebra and Functions, GT Geometry and Trigonometry. First digit is the rough year band; second is position within that strand and band. Gaps are fine. The pupil-facing title is **Probability 51**; use P51 as its short code. Keep official outcome codes in the mapping and preserve stable links.
- **Word World is one optional box at the start.** Intermingle three explicitly labelled types: blue mathematical ideas, green mathematical thinking, red instructions or assessment command words. This red is a vocabulary cue only, not a change to the red tick/correction convention in worked maths. Use visuals that explain something, following the [Visual Frayer guide](VISUAL_FRAYER_AGENT.md). The Probability 51 disclosure is closed by default online; no tracking or account is required.
- **Plain language / Compact language.** These are choices about explanatory prose, not student ability. Preserve notation, technical terms (explain them), question, data, constraints, challenge, feedback and solution. Do not equate shorter with better everywhere. Where a book-wide browser preference is implemented, make it local to the browser profile with no account, and keep a readable default in print and without JavaScript. The textbook-wide switch has not been built; do not imply otherwise.
- **Name the useful move.** Use a short pupil-facing label such as **Strategy**, not “Strategic competence moment.” Ask the pupil to choose or defend a method before giving its name. For learning to learn, define **metacognition** plainly: notice how you think and learn, then use what you notice to decide what to do. Follow with “What did I try? How do I know it worked? What would I change?”
- **Read large numbers left to right in maths voiceovers.** Say or accept either form at three digits. At four digits and above, say digits individually; keep conventional commas in print. E.g. 5,400 is “five four zero zero” aloud.

## Resource stewardship
- The book is authoritative for student prose, native activities and worked examples; the learning-outcomes index for curriculum wording; the Apps catalogue for interaction source; approved original worksheets for practice. Link rather than fork.
- Maintain a resource record next to each substantial resource: stable section/activity ID, programme/outcome, purpose, kind, canonical path or URL, related app/worksheet and reciprocal link, attribution/licence, date verified and status (draft, checked, retired). The two pilot entries below demonstrate the minimum record format.
- Use authoritative official sources for curriculum; record retrieval date and licence. Use commercial or restricted content only as private reference; no confidential student information, unpublished materials or restricted binaries in public commits. Do not assume a URL is current; check access and offer an offline/print fallback for critical activities.
- Avoid satellite books and duplicate exercises. For subject-specific editions, select the master source via PreTeXt targets or build-time assembly. Tags/releases preserve snapshots; corrections belong in the master. Keep old incoming links pointing to the current edition rather than maintaining stale copied chapters.

## Native group activities
Use PreTeXt's native numbered activity and task elements; use a separate exercise with answer/solution as an individual formative check. Choose activity sites deliberately (concept discovery, discussion, investigation, error analysis, comparison or transfer), not a quota. Use the template in this directory.

- Learning intention and observable success criterion; entry prediction or recall; group size, indicative time, equipment and low-tech alternative.
- Think privately, then share. Assign rotating builder/investigator, recorder and checker/reporter roles. Every pupil reasons; nobody is just a scribe. Invite a drawing, oral explanation, written reasoning or physical demonstration.
- Word World: **blue** language of mathematics/science (single words, symbols, definitions, examples and non-examples); **green** language of thinking (compare, justify, infer, generalise, evaluate; provide phrases such as “I know this is complete because …”). **Red** instruction/assessment vocabulary in Word World only. Use written labels as well as colours. Black questions, grey supporting structures, bright blue worked maths; green instructional/marking cues; red for corrections or ticks only. Preserve existing programme/theme palettes; test contrast and monochrome.
- Concrete, visual and symbolic representations where meaningful; structured prompts that require evidence, comparison and explanation. Group product plus rotate roles, share and revise. Practical science requires safe materials, appropriate supervision and a distinction between observation and inference.
- Independent exit question after collaboration with a reasoned model response and a misconception-specific next step. Do not equate group performance with individual understanding.
- Adjustable reading settings explain vocabulary and change wording, never the task data, constraints, mathematical/scientific demand, solutions or marks. Use existing reader infrastructure; science's Go deeper may offer explicit optional extension, never a different required assessment. Keep the question and solution single-source.

## Pilot resource records
| Resource/ID | Programme/outcome | Purpose | Authoritative source | Related resources | Provenance/status |
|---|---|---|---|---|---|
| wc-abc-group | JC SP.1a–b, U.4 | Ordered outcomes and unordered selections | source/jc-sp-spaces.ptx | Existing List the outcomes app link on page; three handwritten letter cards suffice | Original; 2026-12-18; pilot |
| wc-science-evidence-group | JC science NOS1, NOS7 | Distinguish observation from inference | science-book-pretext/source/nature-of-science.ptx | Paper/whiteboard; no external material required | Original; 2026-12-18; pilot |
