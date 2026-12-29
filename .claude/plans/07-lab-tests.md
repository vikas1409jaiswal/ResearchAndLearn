# Plan 07 · Physics and browser tests

Spec: `../spec/07-lab-tests.md` · Branch: `feature/lab-tests`

## Choices

| Question | Choice | Why |
|---|---|---|
| Form of the browser test | A script, `tests/browser/run.ts`, not `*.test.ts` files | `npm test` stays fast and needs no Chrome. The script has its own list of failures and exit code |
| The built app | `npm run test:browser` runs `vite build` first, then serves `dist/` with Vite's `preview` | The build takes 2 seconds, and a test of an old build would mislead |
| Speed | Up to 6 tabs, fewer on a small machine. Each takes a run of 10 neighbouring pages, so a long course is shared out | The trial run needed 97 s, all of it waiting for Robotics in one tab |
| Moving between pages | By the address after `#`, in the same tab, within a run of pages | Leaving a page is where the Robotics exception occurs |
| Moving a slider | Set the value in the page, then wait two frames | The trial run did this without a false alarm |
| `NaN` on a canvas | The text functions of the canvas are wrapped before the page loads | A canvas has no text to read afterwards |
| Empty canvas | Copy it to a small one right after a frame and see whether all pixels are equal. Look a second time after half a second | Works for 2D and 3D, and allows for a slow first frame |
| Known failures | `tests/browser/known.ts`: page, part of the message, spec number. Empty at the end of this spec | A listed failure is printed but does not fail the run; one that no longer occurs does |
| Which courses CI runs | `tests/browser/affected.ts`: a pure function from changed files to courses | `npm test` can check it without GitHub |

## Steps

### 1. Browser test
Files: `package.json`, `package-lock.json`, `.gitignore`, `tests/browser/run.ts`, `visit.ts` (what happens on one page),
`inPage.ts` (the code that runs inside the page), `known.ts`.
- `playwright-core` is added. The script finds the installed Chrome and says what to do when there is none.
- Names on the command line select courses; an unknown name stops with the list of names.
- It prints pages, slider ends, options, buttons and time. A failure prints page, message and slider values, and saves
  a screenshot in `tests/browser/failures/`, which is emptied at each start.
- Check: it finds exactly the failures of the table in the spec, before any lab is changed.

### 2. Proof that it catches failures
Files: `tests/browser/selfCheck.ts`.
- Before the courses, the script opens small pages that are broken on purpose: `NaN` in a readout, `NaN` on a canvas,
  an exception, a console error, a blank canvas, a broken formula, a page that is too wide; and one sound page. Each
  must give its own failure and the sound page none. Otherwise the run stops.
- Check: switch off one check at a time and see the script stop.

### 3. Fixes
Files: `shared/src/styles.css`, `robotics-lab/src/components/three.tsx`, the five labs in the spec,
`shared/src/numeric.ts`, and the one page that stays too wide after the style rules (`robotics-lab` `09`).
- Wide equations and tables scroll in their own box. The spacing on a wide screen must not change.
- `removeChild`: find out first why the 3D label and React both remove the same element, then fix it there.
- Analog `01` and `02` show the limiting case in words or as "∞" where the formula has no finite value; the slider
  range stays. Machines `13` gets the correct limit. The two TeX errors come from an exponent; that is corrected.
- Routh: a zero in the first column counts as a small positive ε. The test marked `todo` becomes a normal test.
- Check: the browser test passes; compare screenshots of ten pages before and after at 1200 px.

### 4. Tests of the equations
Files: `tests/control-systems/tf.test.ts`, `tests/digital-electronics/qm.test.ts`,
`tests/strength-of-materials/section.test.ts`, `tests/thermodynamics/steam.test.ts`,
`tests/robotics-lab/{math,quat,ik,jacobian}.test.ts`, `tests/shared/numeric.test.ts`.
- Written by the `test-writer` from the equations: for example, a first-order step reaches 63.2 % after one time
  constant; `T·T⁻¹ = I`; inverse kinematics put back into forward kinematics; the Jacobian against small differences;
  I = bh³/12 for a rectangle; saturation at 100 °C and 1.013 bar.
- Steam properties are fitted approximations, so the tolerance is the accuracy the page states, not zero.
- Imports without a file ending (`./math`) do not load in Node. They get `.ts`, as in `shared/src/courseText.ts`.
- A wrong equation found here is corrected in the course and named in the pull request.

### 5. Rules
Files: `tests/project/lab-tests.test.ts`, `tests/browser/affected.test.ts`.
- `standard: 1` needs a tested function behind the lab; proven on a right and a wrong example.
- `affected`: one course, several, `shared/`, the build, the test itself, only documents, a deleted course.

### 6. CI
Files: `.github/workflows/ci.yml`.
- `test-and-build` stays as it is. A job `courses` works out the courses; `browser` runs them in up to 4 parallel jobs
  and is skipped when there are none. A final job gives one result, whether or not `browser` was skipped.
- File names from a pull request are passed as data and never placed in a shell command.
- Check: the script that chooses the courses, run here on real commits: #4 (all) and a made-up change to one course.

### 7. Documents
Files: `CLAUDE.md`, `.claude/commands/build-feature.md`, `.claude/agents/test-writer.md`, `.claude/spec/README.md`.
- The commands; stage 4 uses the browser test; stage 3 loses the road map step; the test-writer learns where physics
  tests go and how expected values are found. The status of spec 07 becomes "merged" in the pull request itself.

### 8. Full check
- Typecheck, tests, lint, format check and build, side by side. The browser test for all courses, three times in a
  row; one course alone, with its time.

## Main risk
A browser test that fails now and then without a cause, because people stop believing it. It therefore waits for
frames rather than for a fixed time, every wait has a limit that names the page, and it must pass three times in a row.
The second risk is Linux: CI draws 3D without a graphics card and is slower, and the billing lock on GitHub prevents
a trial. The limits are generous for that reason, but the first run after the lock is cleared may need a correction.
