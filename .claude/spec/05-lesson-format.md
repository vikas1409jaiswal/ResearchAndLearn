# 05 · Lesson format and checker

Branch: `feature/lesson-format`

## Overview
Turn [LESSON-STANDARD.md](LESSON-STANDARD.md) into markup, styles and an automatic check. Today the median
lesson has roughly 160 to 350 words depending on the course, most pages have one or two short derivations,
and almost none has a worked example.

## Depends on
02, 04, 07.

## Requirements
1. **Parts.** Lesson text stays HTML with KaTeX in `content/<id>.0.html` and `<id>.1.html`. Each part of the
   standard is a `<section data-part="...">` that starts with an `<h2>`. `goals`, `idea`, `definitions`,
   `assumptions` and `derivation` come before the lab; `examples`, `limits`, `mistakes`, `practice` and `further`
   after it.
2. **Blocks.** Styles exist, in light and dark, for a theorem, a proof, a worked example, a warning and a practice
   problem. A derivation step is a row with two columns: the algebra and its reason. On a phone the reason goes
   under the algebra. A practice problem shows its statement; the final answer and the full solution open separately,
   so that a student can check the number first.
3. **Finding the way.** A page at the standard shows an "On this page" list under its title. Each part and the lab
   has its own address, `#/07/derivation`, which can be shared and opens the page at that place. The course menu
   still marks the page, and Back works.
4. **The mark.** A page in `lessons.ts` gets an optional `standard`: `1` when it meets the standard, `'exempt'` for
   the reference, practice-only and progress pages. The full check applies only to pages with `1`, so old lessons
   keep working until their course spec upgrades them. The 8 Robotics pages that spec 22 exempts are marked here.
5. **The checker** reports, by page: missing parts, parts out of order or on the wrong side of the lab, fewer than
   two examples, two mistakes or four problems, a problem without an answer or a solution, a derivation without
   steps, a step without a reason, no book chapter in "Going further", and links that lead nowhere, also to a part
   or to another course.
6. **Formulas.** A test parses every formula of every lesson with KaTeX in strict mode and names the file of a broken
   one. All 7,650 parse today. Formulas in quizzes and labs are already covered by the tests of spec 07.
7. **Coverage.** `npm run lessons` prints a table: course, lessons, lessons at the standard, 3D labs. Overviews,
   quizzes and exempt pages do not count as lessons. `npm run lessons -- <course>` lists the problems of that course.
8. **Reference lesson.** `heat-transfer` `07` (Radial conduction) is upgraded to the standard. The rule of spec 07
   applies to it, so the equations of its lab move to `lib/` with tests, and the numbers of its examples and problems are
   recomputed by a test. The lab stays 2D here: spec 17 replaces it with a 3D one, using the kit of spec 06.
   The marker of the lab, which leaves the curve when $r_2$ is set below $r_1$, is fixed.

## Files to change or create
- `shared/src/lessonParts.ts` (the list of parts, used by the app and the checker), `shared/src/course.ts`,
  `shared/src/components/Lesson.tsx`, `Shell.tsx`, `Sidebar.tsx`, `shared/src/styles.css`
- `tools/lessons.ts`, `package.json` (the `lessons` script)
- `tests/project/lessons.test.ts`, `formulas.test.ts`, `structure.test.ts` (accepts addresses of parts),
  `tests/shared/`, `tests/heat-transfer/`
- `heat-transfer/src/content/07.0.html`, `07.1.html`, `src/lessons.ts`, `src/lib/radial.ts`, `src/labs/L07Radial.tsx`
- `robotics-lab/src/lessons.ts` (the exempt pages)
- `LESSON-STANDARD.md` (the markup, with a short sample to copy), `CLAUDE.md`, `COURSES.md`, `.claude/spec/README.md`

## New dependencies
None. KaTeX is already installed and runs in Node.

## Rules
The checker looks at structure. Correctness is judged in review, not by word counts.

## Out of scope
Upgrading other lessons: that is the work of the course specs. Problems with new numbers each time: spec 09.

## Definition of done
- [x] The reference lesson passes the checker and reads well at 400 px and 1400 px, in light and dark
- [x] Removing any one part from it makes the test fail with a message that names the part
- [x] A deliberately broken formula fails the test with its file name
- [x] `#/07/derivation` opens the page at the derivation, from a new tab and from the list
- [x] The numbers in the reference lesson are recomputed by a test
- [x] `npm run lessons` prints 21 courses, with one lesson at the standard
- [x] Pages without `standard` look the same as before
- [x] `npm run test:browser` passes for all courses
