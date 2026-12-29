# 45 · Design & Analysis of Algorithms

Branch: `feature/course-algorithms`

## Overview
A new course for Computer Science: 14 lessons in 4 groups, 12 of them with a 3D lab. It is needed by: Artificial Intelligence.

Reference: Cormen, Leiserson, Rivest & Stein, Introduction to Algorithms.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Programming & Data Structures](43-programming-data-structures.md), [Discrete Mathematics](44-discrete-mathematics.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. Controls and readouts are set in the plan.
5. The course ends with a concept quiz of at least three questions per lesson, and the overview page gives the road map and the key results.

## Lessons

### A · Analysis

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Asymptotic analysis | formal definitions; growth hierarchy | 3D: cost surface over two inputs |
| new | Recurrences | master theorem, with proof; Akra–Bazzi stated | 3D: recursion tree |
| new | Sorting | Ω(n log n) comparison bound; quicksort expected cost | 3D: animated bars |

### B · Paradigms

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Divide and conquer | Strassen; closest pair; linear-time selection | 3D: matrix split |
| new | Greedy algorithms | exchange argument; Huffman optimality; matroids | 3D: Huffman tree |
| new | Dynamic programming | optimal substructure; knapsack; edit distance; matrix chain | 3D: table filling as terrain |
| new | Amortised and randomised analysis | aggregate, accounting and potential methods; Chernoff bound | 2D: distribution of running time |

### C · Graph algorithms

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Minimum spanning trees | cut property; Kruskal and Prim correctness | 3D: growing tree |
| new | Shortest paths | correctness of Dijkstra, Bellman–Ford and Floyd–Warshall | 3D: wavefront on a weighted graph |
| new | Maximum flow | max-flow min-cut theorem; Edmonds–Karp bound | 3D: flow network |
| new | String matching | KMP failure function; Rabin–Karp; suffix arrays | 2D: aligned scan |

### D · Hardness

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | NP-completeness | reductions; outline of the Cook–Levin proof | 3D: map of reductions |
| new | Approximation algorithms | vertex cover (2) and metric TSP (3/2) ratios | 3D: tour with its lower bound |
| new | Computational geometry | convex hull bound; Voronoi–Delaunay duality | 3D: hull and lifting map |

## Files to change or create
- `algorithms/` made with `npm run new`: `src/lessons.ts`, `src/content/`, `src/labs/`, `src/lib/`
- The catalogue entry, `package.json` (workspace), `README.md`, `COURSES.md`
- `tests/algorithms/`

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
- [ ] All 14 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 12 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
