# Plan 13: Engineering Mechanics

Spec: `.claude/spec/13-engineering-mechanics.md`. Built and committed one group at a time.

| Step | Files | Checked by |
|---|---|---|
| 1. Statics equations | `src/lib/statics.ts`, `tests/engineering-mechanics/statics.test.ts` | unit tests |
| 2. Statics labs (07, 01, 16, 06, 02, 09, 08; keep 04 and 10) | `src/labs/` | typecheck, browser test, screenshots |
| 3. Statics lessons (9), page 16 added | `src/content/`, `src/lessons.ts` | lesson checker, 400 px formula check |
| 4. Particle dynamics: equations, labs (03, 11, 17, 12, 18), 5 lessons | `src/lib/particle.ts` and the same places | as above |
| 5. Rigid bodies: equations, labs (19, 14, 20, 21; keep 13 and 15), 6 lessons | `src/lib/rigid.ts` and the same places | as above |
| 6. Quiz (3 or more questions per lesson), overview, `README.md`, `COURSES.md` | `src/labs/L05Quiz.tsx`, `src/content/home.0.html` | project tests |
| 7. Tests from the spec, full test run, reviews, pull request | `tests/engineering-mechanics/` | `npm test`, typecheck, build, browser test |

Main risk: a derivation that reads well and is wrong. Each one ends with a check on a case with a known
answer, worked numbers are recomputed by script, and the quality review is a second reading.
