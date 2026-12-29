# 41 · VLSI Design

Branch: `feature/course-vlsi-design`

## Overview
A new course for Electronics Engineering: 12 lessons in 3 groups, 8 of them with a 3D lab.

Reference: Weste & Harris, CMOS VLSI Design.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Digital Electronics](35-digital-electronics.md), [Semiconductor Devices](39-semiconductor-devices.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. Controls and readouts are set in the plan.
5. The course ends with a concept quiz of at least three questions per lesson, and the overview page gives the road map and the key results.

## Lessons

### A · Process and layout

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | CMOS fabrication | oxidation (Deal–Grove) and diffusion profiles; lithography resolution | 3D: chip built layer by layer |
| new | Layout and design rules | stick diagrams; Euler-path ordering | 3D: layout raised into layers |

### B · Circuits

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | CMOS inverter | switching threshold; noise margins; delay | 2D: transfer and transient curves |
| new | Logical effort | minimum path delay when stage efforts are equal, with proof | 2D: path sizing |
| new | Interconnect | Elmore delay, with derivation; repeater insertion | 3D: wire stack with coupling |
| new | Power | switching, short-circuit and leakage power; voltage scaling | 3D: energy–delay surface |
| new | Dynamic and pass-transistor logic | charge sharing; domino monotonicity | 2D: charge-sharing lab |

### C · Systems

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Sequencing and clocking | max- and min-delay constraints; time borrowing; clock tree | 3D: H-tree skew |
| new | SRAM and DRAM | read and write stability; sense amplifier | 3D: cell array |
| new | Datapath | prefix adders; Booth–Wallace multiplier | 3D: Wallace tree |
| new | Verilog and synthesis | blocking and non-blocking semantics; static timing | 2D: code to gates |
| new | Test and yield | stuck-at faults; D-algorithm; Poisson yield model | 3D: wafer map with defects |

## Files to change or create
- `vlsi-design/` made with `npm run new`: `src/lessons.ts`, `src/content/`, `src/labs/`, `src/lib/`
- The catalogue entry, `package.json` (workspace), `README.md`, `COURSES.md`
- `tests/vlsi-design/`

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
