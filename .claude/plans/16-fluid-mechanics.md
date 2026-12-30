# Plan 16 · Fluid Mechanics

Spec: [16-fluid-mechanics.md](../spec/16-fluid-mechanics.md). One commit per lesson group. The approval stops are
waived for specs 16 to 25.

New page ids: `24` rigid-body motion, `25` Reynolds transport theorem, `26` Navier–Stokes equations, `27` turbulence.

| Step | Files | Checked by |
|---|---|---|
| 1. Group A: 01, 22, 02, 23, 03, 24 | `lib/statics.ts`, `labs/`, `content/` | hand-worked tests, lesson checker, screenshots |
| 2. Group B: 04, 25, 05, 06, 26, 15, 16, 14 | `lib/motion.ts`, `labs/`, `content/` | the same |
| 3. Group C: 07, 19, 09, 27, 10, 11 | `lib/viscous.ts`, `labs/`, `content/` | the same |
| 4. Group D: 12, 20, 21, 13, 17, 18 | `lib/flow.ts`, `labs/`, `content/` | the same |
| 5. Quiz (3 per lesson), overview, README | `labs/L08Quiz.tsx`, `content/home.0.html`, `README.md` | project tests |
| 6. Spec tests, browser test, review, pull request | `tests/fluid-mechanics/` | test-writer, test-runner, reviewers |

3D labs (21): an existing 2D plot stays beside the 3D view (`LabSplit`) where it still teaches something.

## Main risk
Wrong physics that still draws: a lab whose picture does not match its numbers. Each lab's equations are plain
functions in `lib/` with hand-worked tests, and each page is looked at in the browser.
