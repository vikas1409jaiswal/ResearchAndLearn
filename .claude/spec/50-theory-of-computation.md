# 50 · Theory of Computation

Branch: `feature/course-theory-of-computation`

## Overview
A new course for Computer Science: 12 lessons in 4 groups, 8 of them with a 3D lab. It is needed by: Compiler Design.

Reference: Sipser, Introduction to the Theory of Computation; Hopcroft, Motwani & Ullman, Introduction to Automata Theory.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Discrete Mathematics](44-discrete-mathematics.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. Controls and readouts are set in the plan.
5. The course ends with a concept quiz of at least three questions per lesson, and the overview page gives the road map and the key results.

## Lessons

### A · Regular languages

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Finite automata | DFA and NFA equivalence by subset construction | 3D: automaton stepping through input |
| new | Regular expressions | Kleene's theorem | 2D: expression to automaton |
| new | Minimisation | Myhill–Nerode theorem | 3D: states merging |
| new | Non-regular languages | pumping lemma, with proof | 2D: pumping game |

### B · Context-free languages

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Grammars and parse trees | ambiguity; Chomsky normal form | 3D: parse tree |
| new | Pushdown automata | equivalence with grammars | 3D: automaton with its stack |
| new | Limits of context-free languages | pumping lemma; closure; CYK algorithm | 2D: CYK table |

### C · Computability

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Turing machines | variants are equivalent; universal machine | 3D: machine on a tape |
| new | Undecidability | halting problem by diagonalisation; Rice's theorem | 3D: diagonal table |
| new | Reductions | mapping reductions; Post correspondence problem | 2D: reduction map |

### D · Complexity

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | P, NP and completeness | Cook–Levin theorem | 3D: computation tableau |
| new | Space complexity | Savitch's theorem; PSPACE-completeness of TQBF | 3D: nested complexity classes |

## Files to change or create
- `theory-of-computation/` made with `npm run new`: `src/lessons.ts`, `src/content/`, `src/labs/`, `src/lib/`
- The catalogue entry, `package.json` (workspace), `README.md`, `COURSES.md`
- `tests/theory-of-computation/`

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
