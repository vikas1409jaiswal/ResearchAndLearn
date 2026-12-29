# 05 · Lesson format and checker

Branch: `feature/lesson-format`

## Overview
Turn [LESSON-STANDARD.md](LESSON-STANDARD.md) into markup, styles and an automatic check. Today the median
lesson has roughly 160 to 370 words depending on the course, most pages have one or two short derivations,
and almost none has a worked example.

## Depends on
02, 04.

## Requirements
1. Lesson text stays HTML with KaTeX in `content/<id>.0.html` and `<id>.1.html`. Each part of the standard
   is a `<section data-part="...">`: `goals`, `idea`, `definitions`, `assumptions`, `derivation`,
   `examples`, `limits`, `mistakes`, `practice`, `further`. The lab stays between the two files.
2. Styled blocks exist for theorem, proof, worked example, warning and practice problem. A derivation step
   is a two-column row: the algebra and its reason. On a phone the reason goes under the algebra.
3. Long lessons show a small "On this page" list, and every section heading can be linked to.
4. `lessons.ts` gets an optional `standard: 1` per page. The checker applies the full standard only to
   pages that have it, so old lessons keep working until their course spec upgrades them.
5. The checker reports, per page: missing parts, parts out of order, fewer than two examples or four
   problems, problems without a solution, a derivation without steps, and links that lead nowhere.
6. Every formula in every course is parsed strictly by a test. All 7,657 formulas parse today; this keeps it so.
7. `npm run lessons` prints a coverage table: course, pages, pages at standard, 3D labs.
8. One lesson, `heat-transfer` 07 (Radial conduction), is upgraded as the reference example.

## Files to change or create
- `shared/src/CourseApp.tsx`, `shared/src/components/Prose.tsx`, `shared/src/styles.css`
- `tools/lessons.cjs`, `tools/content-lib.cjs`, `tests/project/lessons.test.ts`, `tests/project/formulas.test.ts`
- `heat-transfer/src/content/07.0.html`, `07.1.html`, `heat-transfer/src/lessons.ts`

## New dependencies
None. KaTeX is already installed and runs in Node.

## Rules
The checker looks at structure. Correctness is judged in review, not by word counts.

## Out of scope
Upgrading other lessons: that is the work of the course specs.

## Definition of done
- [ ] The reference lesson passes the checker and reads well at 400 px and 1400 px
- [ ] Removing any one part from it makes the test fail with a message that names the part
- [ ] A deliberately broken formula fails the test with its file name
- [ ] Pages without `standard` look the same as before
