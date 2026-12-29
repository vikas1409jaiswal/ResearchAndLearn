# 44 · Discrete Mathematics

Branch: `feature/course-discrete-mathematics`

## Overview
A new course for Computer Science: 12 lessons in 3 groups, 8 of them with a 3D lab. It is needed by: Design & Analysis of Algorithms, Database Management Systems, Theory of Computation, Cryptography & Information Security.

Reference: Rosen, Discrete Mathematics and Its Applications.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): none.

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. Controls and readouts are set in the plan.
5. The course ends with a concept quiz of at least three questions per lesson, and the overview page gives the road map and the key results.

## Lessons

### A · Logic and proof

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Propositional and predicate logic | equivalences; resolution is sound and refutation-complete | 2D: truth-table and proof lab |
| new | Methods of proof and induction | weak, strong and structural induction are equivalent | 3D: domino chain with a proof template |
| new | Sets, relations and functions | equivalence classes and partitions; Cantor's theorem | 2D: relation matrix |
| new | Orders and lattices | Dilworth's theorem; Knaster–Tarski theorem | 3D: Hasse diagram |

### B · Counting and number theory

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Counting | binomial theorem; inclusion–exclusion; pigeonhole principle | 3D: lattice paths |
| new | Recurrences and generating functions | characteristic roots; Catalan numbers | 2D: sequence explorer |
| new | Number theory | Euclid; Chinese remainder theorem; Fermat and Euler theorems | 3D: residues on a torus |
| new | Groups, rings and fields | Lagrange's theorem; finite fields | 3D: symmetry group of a cube |

### C · Graph theory

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Paths and circuits | Euler's circuit theorem; Dirac's condition for Hamilton circuits | 3D: walk on polyhedra |
| new | Trees | equivalent definitions; Cayley's formula | 3D: spanning trees |
| new | Planarity and colouring | Euler's formula V − E + F = 2; five-colour theorem | 3D: polyhedron unfolded to a plane graph |
| new | Matching | Hall's marriage theorem | 2D: bipartite matching |

## Files to change or create
- `discrete-mathematics/` made with `npm run new`: `src/lessons.ts`, `src/content/`, `src/labs/`, `src/lib/`
- The catalogue entry, `package.json` (workspace), `README.md`, `COURSES.md`
- `tests/discrete-mathematics/`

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
- [ ] All 12 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 8 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
