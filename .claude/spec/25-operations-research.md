# 25 · Industrial Engineering & Operations Research

Branch: `feature/course-operations-research`

## Overview
A new course for Mechanical Engineering: 10 lessons in 2 groups, 5 of them with a 3D lab.

Reference: Hillier & Lieberman, Introduction to Operations Research.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Engineering Mathematics II: Complex Analysis, Probability & Numerical Methods](12-engineering-mathematics-2.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. Controls and readouts are set in the plan.
5. The course ends with a concept quiz of at least three questions per lesson, and the overview page gives the road map and the key results.

## Lessons

### A · Optimisation

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Linear programming | an optimum lies at a vertex, with proof | 3D: feasible polytope with a moving objective plane |
| new | Simplex method | optimality test; degeneracy and Bland's rule | 3D: path along polytope edges |
| new | Duality and sensitivity | weak and strong duality; complementary slackness; shadow prices | 2D: primal and dual side by side |
| new | Transportation and assignment | integrality of the solution; Hungarian method correctness | 2D: tableau solver |
| new | Network models | max-flow min-cut; critical path and PERT | 3D: flow through a network |
| new | Integer and dynamic programming | branch-and-bound; Bellman's principle | 3D: search tree |

### B · Stochastic models

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Queues | M/M/1 and M/M/c steady state; Little's law, with proof | 3D: animated queue |
| new | Inventory | EOQ; EPQ; newsvendor critical ratio | 2D: stock against time |
| new | Forecasting and scheduling | exponential smoothing; Johnson's rule and SPT optimality | 2D: Gantt chart |
| new | Reliability and quality control | series, parallel and k-out-of-n systems; sampling plans | 2D: operating-characteristic curve |

## Files to change or create
- `operations-research/` made with `npm run new`: `src/lessons.ts`, `src/content/`, `src/labs/`, `src/lib/`
- The catalogue entry, `package.json` (workspace), `README.md`, `COURSES.md`
- `tests/operations-research/`

## New dependencies
None.

## Rules
- Build and commit one group at a time; typecheck and tests pass at each commit.
- Equations go in `src/lib/` with tests whose expected values are worked by hand.
- A part that a second course needs moves to `shared/`; no course imports another.
- Original text and figures only; books are cited by chapter.

## Out of scope
- Topics not in the tables. Suggestions go in the pull request as a possible later spec.
- Randomised numeric problems, until spec 09 is merged.

## Definition of done
- [ ] All 10 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 5 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
