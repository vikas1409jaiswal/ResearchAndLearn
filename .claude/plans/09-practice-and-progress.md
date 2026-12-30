# Plan 09 · Practice problems, tests and progress

Spec: `.claude/spec/09-practice-and-progress.md`

## Steps

The plain functions come first, so that every rule is tested before there is a screen for it.

| # | Step | Files | Checked by |
|---|---|---|---|
| 1 | **Units.** Read "number unit", convert to SI, name the dimension. Everything after `/` is the denominator (`W/m²·K`). An absolute temperature converts °C with its offset; a temperature difference does not. | `shared/src/practice/units.ts` | unit tests: prefixes, ways of writing one unit, wrong and missing units |
| 2 | **Questions and marking.** Types for the four question kinds; draw values with a given random source; mark an answer; match known mistakes; GATE marks. | `shared/src/practice/{types,marking}.ts` | unit tests of each kind and of the marks |
| 3 | **Stored data.** Attempts, lab used, revision dates and the running test, all with a version. Per-lesson summary. Export and import with a field-by-field check. | `shared/src/progress.ts` | unit tests with a fake storage and a fixed clock, broken data included |
| 4 | **Screens.** Question card for the four kinds; practice block; course test (set up, run, review); revision; progress; formula sheet with print styles. | `shared/src/practice/*.tsx`, `shared/src/styles.css` | step 8 |
| 5 | **Joining the app.** New pages get no number; a lesson records "lab used" and shows its practice block; the quiz records its answers; home mastery includes new results. | `shared/src/{course,visits}.ts`, `quiz.tsx`, `components/Lesson.tsx` | existing tests, unit tests |
| 6 | **Heat Transfer content.** 20 numeric problems, 6 several-choice and 3 step-order questions, lesson tags on the 26 quiz questions, key results marked, four new pages placed before the quiz (the quiz stays last). | `heat-transfer/src/{practice.ts,lessons.ts,labs/,content/}` | range tests, one hand-worked value per problem, `npm run lessons -- heat-transfer` |
| 7 | **Export and import on the home page.** | `home/src/` | unit tests of step 3, then in the browser |
| 8 | **Whole-app checks.** Browser test answers a question and runs a short test; look at every new page at full width and 400 px, by keyboard, and in print view. | `tests/browser/visit.ts`, `.claude/spec/LESSON-STANDARD.md` | `npm run typecheck`, `npm test`, `npm run build`, `npm run test:browser` |

## Main risk
A problem whose solving function is wrong would mark right answers wrong. The range test cannot see this, because it
compares a function with itself. So each of the 20 problems also gets one value worked out by hand in its test, and
where a lab already has the equation in `heat-transfer/src/lib/`, the problem uses or is compared with it.

## Other risks
- **Old data lost.** Old score keys are only read and appended to in their present form; no migration rewrites them.
- **Import damaging data.** The whole file is checked before anything is written.
- **Unit typing.** Students write units in many ways; the tests list the common ones, and an unreadable unit is
  reported instead of being marked wrong.
