# 08 · Home page, learning paths and search

Branch: `feature/home-and-search`

## Overview
The home page is one HTML file with inline scripts, its own copy of the colours (dark only), and a search that
matches only course titles and subtitles. With four branches and 47 courses (21 live, 26 planned), students need
to see what comes before what, to go back to where they were, and to find a topic without knowing its course.

## Depends on
03, 04 (both merged). It reads the lesson parts of 05 where a lesson has them.

## Requirements

**Home page**
1. The home page is a small React page in `home/`, using the shared styles and `catalogue.json`.
2. It keeps what it shows today: the four branches and "All", each branch in study order, shared courses in every
   branch that uses them, planned courses marked and not links, and the number of lessons on a card. A card also
   shows the number of 3D labs, when there are any.
3. A branch has a second view, **Path**: its courses placed in levels by the `needs` of the catalogue, with lines
   between them. Choosing a course marks everything that must come before it. On a narrow screen the same facts
   are shown as a list by level.

**Where the student was**
4. A course page records, in this browser only, which lessons were opened and which was last.
5. A card of a course that has been opened shows "n of m lessons opened", the quiz mastery if a quiz was taken,
   and **Continue**, which opens the last lesson. Above the branches the home page offers the last lesson of all.
   Scores already saved are read as they are. Full progress per lesson is spec 09.

**Search**
6. Search finds courses, lesson titles and subtitles, section headings (also derivation titles) and names of
   quantities (the slider names of the labs and the terms of the "definitions" part). Planned courses are found
   by title and subtitle and marked planned.
7. It opens with `/` or Ctrl+K on the home page and on every course page, and with a visible button. `/` types
   normally inside a text field. Results can be chosen with the arrow keys and Enter; Esc closes it and returns
   the focus.
8. It runs in the browser with no server. It tolerates one typing error in a word of four letters or more (one
   letter wrong, missing, extra or two swapped). A match in a lesson title comes before one in a subtitle,
   heading or quantity.
9. The index is made by Vite from the files of the courses, so it cannot fall behind them. It loads only when
   search is first opened.

**Between lessons**
10. A lesson can link a lesson of another course: `{{lesson:heat-transfer/07}}` shows the course and number.
11. A lesson with a "goals" part lists, at its top, the lessons linked there as **Needs**. Every lesson that such
    a part links shows **Used later in** with those lessons, across courses. Nothing is typed twice. A link to a
    course or page that does not exist fails a test.

**Theme**
12. Light and dark follow the system unless the student fixes one, with a control on the home page and in the
    course menu. The choice holds in every course and is applied before the page is first drawn. Lab views stay
    dark in both.

## Files to change or create
- `index.html`, `home/src/`, `vite.config.mjs`, `tools/typecheck.cjs`
- `shared/src/search/`, `shared/src/components/`, `shared/src/courseText.ts`, `shared/src/styles.css`
- `tools/site-index.mts`
- `tests/shared/`, `tests/project/`, `tests/browser/`
- `CLAUDE.md` (layout, cross-course links), `.claude/spec/LESSON-STANDARD.md` (cross-course links),
  `.claude/spec/README.md` (status)

## New dependencies
None. The index is built by a plugin in `vite.config.mjs` and searched by a small function in `shared/`.

## Rules
- Course and lesson addresses stay the same.
- The home page does not load three.js or lesson text.
- Everything stored stays in the browser. Nothing is sent anywhere.
- `shared/` imports no course: it receives the index from the build.

## Out of scope
Accounts, servers, analytics. Offline reload of pages (spec 10). Writing "goals" parts for lessons that do not
have one: the course specs do that, so until then most lessons show no "Needs" list. Progress beyond "opened" and
the quiz score (spec 09).

## Definition of done
- [x] Every course is reachable from its branch, and shared courses appear in each branch that uses them
- [x] The path view of each branch shows every course of it, and choosing one marks exactly its prerequisites
- [x] Opening lessons changes the card's count, and "Continue" opens the last one
- [x] Ten sample searches (listed in the plan), some with a typing error, give the expected first result
- [x] The search index is under 300 kB compressed and is not requested until search opens
- [x] The home page requests neither three.js nor lesson text
- [x] "Needs" and "Used later in" work within a course and across courses
- [x] A fixed theme holds after reload and in another course, with no flash of the other one
- [x] Home page, path view and search work with the keyboard alone and at 400 px width
- [x] `npm run test:browser` passes for all courses and opens the home page too
