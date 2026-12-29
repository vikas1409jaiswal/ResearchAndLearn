# 46 · Computer Organisation & Architecture

Branch: `feature/course-computer-architecture`

## Overview
A new course for Computer Science: 12 lessons in 4 groups, 10 of them with a 3D lab. It is needed by: Operating Systems, Compiler Design.

Reference: Patterson & Hennessy, Computer Organization and Design: RISC-V Edition; Hennessy & Patterson, Computer Architecture: A Quantitative Approach.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Digital Electronics](35-digital-electronics.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. Controls and readouts are set in the plan.
5. The course ends with a concept quiz of at least three questions per lesson, and the overview page gives the road map and the key results.

## Lessons

### A · Foundations

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Performance | CPU time equation; Amdahl's and Gustafson's laws | 3D: speed-up surface |
| new | Instruction sets (RISC-V) | encoding; addressing; calling convention | 2D: encoder and stepper |
| new | Integer and floating-point arithmetic | Booth's algorithm; IEEE 754 rounding error bound | 3D: number spacing |

### B · The processor

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Single-cycle datapath | control truth table; critical path | 3D: datapath with moving signals |
| new | Pipelining | speed-up limit; hazards; forwarding conditions | 3D: pipeline flow |
| new | Branch prediction | two-bit counters; mispredict cost | 2D: predictor race |
| new | Out-of-order execution | Tomasulo's algorithm removes false dependences | 3D: reservation stations and reorder buffer |

### C · Memory

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Caches | average access time; three Cs; LRU stack property, with proof | 3D: cache sets with moving blocks |
| new | Virtual memory | page-table size; TLB reach | 3D: multi-level page walk |
| new | Storage and I/O | disk access time; RAID reliability | 3D: disk and RAID stripes |

### D · Parallel machines

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Coherence and consistency | MESI invariants; sequential consistency | 3D: cores exchanging lines |
| new | GPUs and vector units | SIMT; roofline model | 3D: roofline and lanes |

## Files to change or create
- `computer-architecture/` made with `npm run new`: `src/lessons.ts`, `src/content/`, `src/labs/`, `src/lib/`
- The catalogue entry, `package.json` (workspace), `README.md`, `COURSES.md`
- `tests/computer-architecture/`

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
- [ ] 10 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
