# 07 · Physics and browser tests

Branch: `feature/lab-tests`

## Overview
The 216 tests check files, links, page order and the shared numeric helpers. No test checks the equations of a
course, and none opens a page, so a wrong formula or a crashing lab goes unnoticed. A trial run over all 370 pages
found 5 labs with a broken value or formula, 10 Robotics pages that log an exception, and 148 pages that scroll
sideways on a phone. The course specs add hundreds of tests of both kinds.

## Depends on
02.

## Requirements
1. New and upgraded labs keep their equations in `<course>/src/lib/` (or `shared/src/`) as plain functions with
   tests. Expected values are worked by hand from the equations or come from a limiting case, never from running the
   code first. Existing labs move when their course spec upgrades them, not here: about 250 of 329 have their
   equations inside the component.
2. The course functions that exist today get such tests: `control-systems` `tf.ts`, `digital-electronics` `qm.ts`,
   `strength-of-materials` `section.ts`, `thermodynamics` `steam.ts`, and `robotics-lab` `math.ts`, `quat.ts`,
   `ik.ts` and `jacobian.ts`. The known Routh defect in `shared/src/numeric.ts` is fixed.
3. A rule test: the lab of a page marked `standard: 1` uses a function from `lib/` or `shared/src/` that a test
   imports. No page has the mark until spec 05, so the rule is proven on examples.
4. `npm run test:browser` opens every page of the built app in headless Chrome, moving from page to page as a student
   does. On each page it:
   - moves every slider to both ends, picks every option, and presses every button of a lab except full screen;
   - fails on a console error, an uncaught exception, an empty canvas, or `NaN`, `Infinity` or `undefined` in a
     readout or in text drawn on a canvas;
   - fails if KaTeX reports an error in a formula, or the page scrolls sideways at 400 px;
   - fails if nothing was visited, so that a broken test cannot pass.
5. It can be limited to courses by name: `npm run test:browser -- heat-transfer`. CI runs it only for the courses a
   pull request changes, and for all of them when `shared/`, the build or the test itself changes, split over parallel
   jobs. A push to `main` runs all.
6. On failure it prints the page, the message and the slider values that caused it, and saves a screenshot in a
   folder that git ignores. CI keeps the screenshots of a failed run.
7. All failures the trial run found are fixed here:

| Where | Failure |
|---|---|
| `analog-electronics` `01` | Ripple is `Infinity` when the filter capacitor is 0 |
| `analog-electronics` `02` | Input resistance is `NaN` when the transistor is off |
| `electrical-machines` `13` | `NaN` is drawn on the canvas at the largest damping |
| `electromagnetics` `12`, `ic-engines-refrigeration` `09` | The readout is not valid TeX at some slider ends |
| `robotics-lab`, 10 pages | `removeChild` exception when leaving a page with 3D text labels |
| 148 pages in all courses | Wide equations and tables widen the page at 400 px; they should scroll in their own box |

   The finished test and the reviews found more, also fixed here:

| Where | Failure |
|---|---|
| 17 labs | A doubled backslash made the readout show the command instead of the unit or symbol |
| 17 lesson pages, 4 quizzes | `<` before a letter was read as an HTML tag and cut the formula off, or a `$` was missing |
| `electromagnetics` `02` | A canvas error from a circle with a negative radius |
| `control-systems` `03` | Wrong Routh verdicts for roots at zero and repeated roots on the axis |
| `analog-electronics` `01` | V_dc was not the mean of whole periods |

   Pages that rightly show "n/a" are listed in `tests/browser/known.ts` with the reason.

   A failure found later that is not small is listed in the spec of its course, and the test names it as a known
   failure with that spec number. A known failure that no longer fails is reported, so the list can only shrink.

## Files to change or create
- `tests/browser/`, `tests/<course>/`, `tests/support/`, `tests/project/`, `package.json`, `package-lock.json`,
  `.gitignore`, `.github/workflows/ci.yml`
- `shared/src/numeric.ts`, `shared/src/styles.css`, `robotics-lab/src/components/three.tsx`, the labs in the table
- `CLAUDE.md` (commands), `.claude/spec/README.md` (status), `.claude/agents/test-writer.md`
- `.claude/commands/build-feature.md`: stage 4 uses `npm run test:browser`; stage 3 no longer asks for the home road
  map, which builds itself since spec 04

## New dependencies
`playwright-core`, development only. It drives the installed Chrome, so nothing else is downloaded.

## Rules
A test is never weakened to pass. A flaky test is fixed or removed, not retried until green.

## Out of scope
Pixel-by-pixel screenshot comparison. Moving the equations of existing labs into `lib/`. Combinations of sliders: each
moves alone, with the others at their starting value.

## Definition of done
- [x] Every page of the 21 courses is visited, and the count is printed
- [x] A deliberate `NaN`, a deliberate exception, a blank canvas, a broken formula and a page that is too wide are
      each caught
- [x] A known failure that is fixed is reported
- [x] The browser test passes for all courses, three times in a row
- [x] One course alone finishes in under a minute on this laptop
- [ ] A pull request that changes one course runs only that course; one that changes `shared/` runs all
- [ ] CI is green, and its time is noted in the pull request
