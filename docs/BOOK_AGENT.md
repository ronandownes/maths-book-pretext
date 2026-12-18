# Well Connected PreTeXt Book Agent

The root AGENTS.md is the production contract. This guide adds cross-book coordination, resource stewardship and group-learning design. Science contributes its existing subject-specific rules; neither project replaces its official specification.

## Operating cycle
1. Inspect the authoritative chapter, curriculum ID, glossary, relevant app and existing resources. Reuse an existing canonical explanation rather than duplicate it.
2. Identify an observable learning intention, priors, common error and successful independent response. Choose a specialist role from AGENTS.md for each substantial need (curriculum, pedagogy, assessment, literacy, digital, QA, style); the coordinator may perform a role directly or delegate it.
3. Build the activity, language alternatives, feedback and linked resource in their canonical locations. Return paths, IDs, assumptions, resource provenance and checks in each handoff.
4. Integrate and independently verify content; run source and build checks on the actual targets. Inspect web/mobile/keyboard, printable output where relevant and link destinations. Record any untested gate. Commit focused changes and verify deployment when authorised.

## Resource stewardship
- The book is authoritative for student prose, native activities and worked examples; the learning-outcomes index for curriculum wording; the Apps catalogue for interaction source; approved original worksheets for practice. Link rather than fork.
- Maintain a resource record next to each substantial resource: stable section/activity ID, programme/outcome, purpose, kind, canonical path or URL, related app/worksheet and reciprocal link, attribution/licence, date verified and status (draft, checked, retired). The two pilot entries below demonstrate the minimum record format.
- Use authoritative official sources for curriculum; record retrieval date and licence. Use commercial or restricted content only as private reference; no confidential student information, unpublished materials or restricted binaries in public commits. Do not assume a URL is current; check access and offer an offline/print fallback for critical activities.
- Avoid satellite books and duplicate exercises. For subject-specific editions, select the master source via PreTeXt targets or build-time assembly. Tags/releases preserve snapshots; corrections belong in the master. Keep old incoming links pointing to the current edition rather than maintaining stale copied chapters.

## Native group activities
Use PreTeXt's native numbered activity and task elements; use a separate exercise with answer/solution as an individual formative check. Choose activity sites deliberately (concept discovery, discussion, investigation, error analysis, comparison or transfer), not a quota. Use the template in this directory.

- Learning intention and observable success criterion; entry prediction or recall; group size, indicative time, equipment and low-tech alternative.
- Think privately, then share. Assign rotating builder/investigator, recorder and checker/reporter roles. Every pupil reasons; nobody is just a scribe. Invite a drawing, oral explanation, written reasoning or physical demonstration.
- Word World: **blue** language of mathematics/science (single words, symbols, definitions, examples and non-examples); **green** language of thinking (compare, justify, infer, generalise, evaluate; provide phrases such as “I know this is complete because …”). Use written labels as well as colours. Black questions, grey supporting structures, bright blue worked maths; green instructional/marking cues; red for corrections or ticks only. Preserve existing programme/theme palettes; test contrast and monochrome.
- Concrete, visual and symbolic representations where meaningful; structured prompts that require evidence, comparison and explanation. Group product plus rotate roles, share and revise. Practical science requires safe materials, appropriate supervision and a distinction between observation and inference.
- Independent exit question after collaboration with a reasoned model response and a misconception-specific next step. Do not equate group performance with individual understanding.
- Adjustable reading settings explain vocabulary and change wording, never the task data, constraints, mathematical/scientific demand, solutions or marks. Use existing reader infrastructure; science's Go deeper may offer explicit optional extension, never a different required assessment. Keep the question and solution single-source.

## Pilot resource records
| Resource/ID | Programme/outcome | Purpose | Authoritative source | Related resources | Provenance/status |
|---|---|---|---|---|---|
| wc-abc-group | JC SP.1a–b, U.4 | Ordered outcomes and unordered selections | source/jc-sp-spaces.ptx | Existing List the outcomes app link on page; three handwritten letter cards suffice | Original; 2026-12-18; pilot |
| wc-science-evidence-group | JC science NOS1, NOS7 | Distinguish observation from inference | science-book-pretext/source/nature-of-science.ptx | Paper/whiteboard; no external material required | Original; 2026-12-18; pilot |
