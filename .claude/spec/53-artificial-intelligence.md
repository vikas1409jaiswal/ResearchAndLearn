# 53 · Artificial Intelligence

Branch: `feature/course-artificial-intelligence`

## Overview
A new course for Computer Science: 10 lessons in 3 groups, 9 of them with a 3D lab.

Reference: Russell & Norvig, Artificial Intelligence: A Modern Approach.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Design & Analysis of Algorithms](45-algorithms.md), [Engineering Mathematics II: Complex Analysis, Probability & Numerical Methods](12-engineering-mathematics-2.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. Controls and readouts are set in the plan.
5. The course ends with a concept quiz of at least three questions per lesson, and the overview page gives the road map and the key results.

## Lessons

### A · Search

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Uninformed search | completeness, optimality and cost | 3D: search frontier |
| new | Heuristic search | A* is optimal for admissible heuristics, with proof; consistency | 3D: terrain path |
| new | Local search | annealing and genetic algorithms | 3D: landscape explorer |
| new | Games | minimax; alpha–beta visits about b^(d/2) nodes at best, with proof; MCTS | 3D: game tree |
| new | Constraint satisfaction | arc consistency; tree-structured problems in linear time | 2D: map and Sudoku solver |

### B · Knowledge and planning

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Logical inference | unification; forward and backward chaining; resolution | 3D: proof tree |
| new | Planning | STRIPS; heuristics from relaxed problems | 3D: blocks world |

### C · Uncertainty

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Bayesian networks | d-separation; variable elimination | 3D: network with beliefs |
| new | Hidden Markov models | forward–backward and Viterbi, with proof | 3D: trellis |
| new | Decisions under uncertainty | value iteration; POMDP belief states | 3D: value surface |

## Files to change or create
- `artificial-intelligence/` made with `npm run new`: `src/lessons.ts`, `src/content/`, `src/labs/`, `src/lib/`
- The catalogue entry, `package.json` (workspace), `README.md`, `COURSES.md`
- `tests/artificial-intelligence/`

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
- [ ] 9 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
