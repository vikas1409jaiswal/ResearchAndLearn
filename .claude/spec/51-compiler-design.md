# 51 · Compiler Design

Branch: `feature/course-compiler-design`

## Overview
A new course for Computer Science: 11 lessons in 3 groups, 7 of them with a 3D lab.

Reference: Aho, Lam, Sethi & Ullman, Compilers: Principles, Techniques, and Tools.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Theory of Computation](50-theory-of-computation.md), [Computer Organisation & Architecture](46-computer-architecture.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. Controls and readouts are set in the plan.
5. The course ends with a concept quiz of at least three questions per lesson, and the overview page gives the road map and the key results.

## Lessons

### A · Front end

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Lexical analysis | direct expression-to-DFA construction; longest match | 2D: scanner generator |
| new | Top-down parsing | FIRST and FOLLOW; LL(1) condition, with proof | 3D: tree built from the root |
| new | Bottom-up parsing | viable prefixes; LR(0), SLR, LALR and LR(1) | 3D: item-set automaton |
| new | Semantic analysis | attribute grammars; type rules and unification | 3D: annotated syntax tree |

### B · Middle end

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Intermediate code | three-address code; back-patching; SSA form | 2D: source to code |
| new | Control-flow graphs | dominators; natural loops | 3D: flow graph with dominators |
| new | Data-flow analysis | lattice framework; fixed-point termination, with proof | 2D: iteration to a fixed point |
| new | Optimisation | constant propagation; redundancy elimination; loop transforms | 3D: iteration-space polyhedron |

### C · Back end

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Register allocation | graph colouring; spill choice; SSA graphs are chordal | 3D: interference graph |
| new | Instruction selection and scheduling | tree tiling by dynamic programming; list scheduling | 2D: schedule |
| new | Runtime and garbage collection | activation records; tri-colour invariant, with proof | 3D: heap being collected |

## Files to change or create
- `compiler-design/` made with `npm run new`: `src/lessons.ts`, `src/content/`, `src/labs/`, `src/lib/`
- The catalogue entry, `package.json` (workspace), `README.md`, `COURSES.md`
- `tests/compiler-design/`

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
- [ ] All 11 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 7 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
