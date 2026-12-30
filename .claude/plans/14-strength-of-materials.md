# Plan 14 · Strength of Materials

Spec: `.claude/spec/14-strength-of-materials.md`. Built group by group, one commit each.

New page ids: `14` stress at a point, `15` generalised Hooke's law, `16` curved beams, `17` plastic bending.

| Step | Files | Check |
|---|---|---|
| 1 · Group A equations | `lib/stress.ts`, `tests/strength-of-materials/stress.test.ts` | hand-worked values, one limiting case each |
| 2 · Group A labs and lessons (06, 14, 01, 15, 07) | `labs/`, `content/`, `lessons.ts` | typecheck, lesson checker, browser test, commit |
| 3 · Group B equations | `lib/members.ts` and its test | as step 1 |
| 4 · Group B labs and lessons (08, 09, 10, 02, 16) | as step 2 | as step 2 |
| 5 · Group C equations | `lib/failure.ts` and its test | as step 1 |
| 6 · Group C labs and lessons (11, 05, 13, 12, 03, 17) | as step 2 | as step 2 |
| 7 · Quiz (3 or more per lesson), overview, README, COURSES | `labs/L04Quiz.tsx`, `content/home.0.html` | tests |
| 8 · Tests from the spec, full checks, screenshots at 1200 and 400 px, review, pull request | | Definition of done |

3D labs (13): 06, 14, 01, 15, 08, 09, 10, 02 (exists), 16, 11, 05, 03, 17. 2D labs: 07, 13, 12.

Main risk: a wrong sign or factor in a derivation. Each lab's equations are tested against hand values, and the
quality review reads every derivation a second time.
