# Plan 08 · Home page, learning paths and search

Spec: `../spec/08-home-and-search.md`. Each step ends with `npm run typecheck` and `npm test` passing.

## Steps

1. **One reader for the whole site.** `tools/site-index.mts`: reads the catalogue and, for each live course, its
   pages, lesson text and lab files, and returns the cards (lessons, 3D labs), the "needs" and "used later in"
   links, and the search entries. It numbers lessons with the same `lessonNumbers` the app uses.
   `vite.config.mjs` serves it as generated modules: `virtual:home`, `virtual:links` and `virtual:search-index`.
   *Check:* tests on real files (21 courses, every page present, a 3D lab counted only when the lab uses
   `Lab` or `LabSplit`); the compressed index is under 300 kB.

2. **Matching.** `shared/src/search/match.ts`: plain function from a query and the entries to a ranked list.
   Curly apostrophes, dashes and accents are read as plain ones. Every word of the query must match; a word of
   four letters or more may be one edit off. Exact beats one edit; title beats subtitle, heading and quantity.
   *Check:* the ten searches below against the real index, and small cases for each kind of typing error.

3. **Search window.** `shared/src/search/Search.tsx`: a dialog with a button, `/` and Ctrl+K, arrow keys, Enter,
   Esc, focus returned. The index is imported when it first opens. Added to the course shell.
   *Check:* browser check of keys and of which files are requested before and after opening.

4. **Links between lessons.** `{{lesson:course/07}}` in `shared/src/courseText.ts`; `Lesson.tsx` shows **Needs**
   and **Used later in**. The lesson checker and the dead-link test learn the new form.
   *Check:* tests with made-up courses for both directions, within and across courses; an unknown target fails.

5. **Where the student was.** `shared/src/visits.ts`: opened lessons and the last one, per course, and the time of
   the last visit. `Lesson.tsx` records them. Broken or missing stored data reads as nothing.
   *Check:* tests with a stand-in for the browser's storage.

6. **Home page.** `home/src/` (React) replaces the inline script of `index.html`: branches, search button, the
   last lesson of all, cards with counts, progress, quiz mastery and **Continue**. `home/tsconfig.json`;
   `tools/typecheck.cjs` checks it too.
   *Check:* the courses of each branch match `catalogue.json`; photographs at full width and 400 px; requests show
   no three.js and no lesson text.

7. **Path view.** Levels from `needs` (a plain function in `home/src/path.ts`), drawn as cards in columns with
   lines between them; on a narrow screen a list by level. Choosing a course marks all that comes before it.
   *Check:* tests of levels and of the set of prerequisites; photographs of all four branches.

8. **Theme.** `[data-theme]` colours in `styles.css`; a control (System, Light, Dark) on the home page and in the
   course menu. The Vite plugin puts a few lines into the head of every page that apply the choice before the
   first draw, so the 21 `index.html` files and `new-course` need no edit (the spec expected one).
   *Check:* reload and move between courses with each choice; contrast of both.

9. **Tests and notes.** The browser test opens the home page (both views, search, theme). `CLAUDE.md`,
   `LESSON-STANDARD.md`, spec status.

10. **Stages 4 to 6:** tests written from the spec, full browser test, reviews, pull request.

## Sample searches (first result)

| Search | Expected lesson |
|---|---|
| `critical radius` | heat-transfer `07` |
| `gauss law` | electromagnetics `05` |
| `beam bendng` | strength-of-materials `02` |
| `root lcus` | control-systems `04` |
| `denavit` | robotics-lab `09` |
| `bernouli` | fluid-mechanics `05` |
| `thevenin` | basic-electrical-circuits `03` |
| `convolution` | signals-and-systems `02` |
| `rankine` | thermodynamics `03` |
| `insulation conductivity` | heat-transfer `07` |

## Main risks
- **The reader and the app disagree** (numbers, links, pages). Guard: the reader imports the app's own numbering
  and part-splitting, and tests compare it with `lessons.ts`.
- **The home page quietly pulls in course code** through a shared import. Guard: the browser check of requests.
- **A theme change breaks colours** in places that assumed dark or light. Guard: photographs of both.
