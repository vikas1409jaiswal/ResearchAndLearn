# 43 · Programming & Data Structures

Branch: `feature/course-programming-data-structures`

## Overview
A new course for Computer Science: 13 lessons in 3 groups, 11 of them with a 3D lab. It is needed by: Design & Analysis of Algorithms, Operating Systems, Database Management Systems, Computer Networks, Computer Graphics, Software Engineering.

Reference: Kernighan & Ritchie, The C Programming Language; Goodrich, Tamassia & Goldwasser, Data Structures and Algorithms in Java.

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

### A · Programming

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Values, memory and pointers | address arithmetic; stack and heap | 3D: memory cells with pointers |
| new | Functions and recursion | recursion solved by induction; tail calls | 3D: growing call stack |
| new | Program correctness | loop invariants; Hoare rules | 2D: invariant checker |

### B · Linear structures

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Arrays and dynamic arrays | amortised O(1) append by the potential method | 3D: array growth and copy |
| new | Linked lists | reversal and cycle detection (Floyd), with proof | 3D: node chain |
| new | Stacks and queues | expression evaluation; queue from two stacks | 2D: evaluator |
| new | Hash tables | expected chain length; universal hashing; open addressing | 3D: buckets under load |

### C · Trees and graphs

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Binary search trees | expected height of a random tree | 3D: tree with animated search |
| new | Balanced trees | AVL height bound 1.44 log₂n; red–black rules | 3D: rotations |
| new | Heaps | bottom-up build in O(n), with proof | 3D: heap as a tree and as an array |
| new | B-trees and tries | height bound; node split | 3D: disk-page tree |
| new | Graphs and traversal | BFS gives shortest hop counts; DFS parenthesis theorem | 3D: graph walk |
| new | Disjoint sets | union by rank with path compression | 3D: forest that flattens |

## Files to change or create
- `programming-data-structures/` made with `npm run new`: `src/lessons.ts`, `src/content/`, `src/labs/`, `src/lib/`
- The catalogue entry, `package.json` (workspace), `README.md`, `COURSES.md`
- `tests/programming-data-structures/`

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
- [ ] All 13 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 11 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
