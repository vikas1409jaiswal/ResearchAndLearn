# 29 · Power Systems

Branch: `feature/course-power-systems`

## Overview
The course has 12 pages besides the overview and quiz, with 11 short derivations and no 3D labs. This spec brings every lesson to the standard, adds 3 missing topics and gives 7 of the 15 pages a 3D lab.

Reference: Glover, Sarma & Overbye, Power System Analysis and Design.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Electrical Machines](28-electrical-machines.md), [Basic Electrical Circuits](26-basic-electrical-circuits.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. An existing 2D lab stays beside its new 3D view when it still teaches something; otherwise it is replaced.
5. The quiz grows to at least three questions per lesson, and the overview page gives the road map and the key results.
6. Page ids do not change. New pages take the next free id.

## Lessons

### A · Components

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `06` | Per-unit system | why transformer ratios vanish | 2D: base converter |
| `12` | Transformer | efficiency; tap changing; phase shift | 2D: loss and efficiency |
| new | Line parameters | L and C of a line from field theory; GMD, GMR and bundling | 3D: tower with conductors and field |
| `01` | Transmission line | long-line equations; ABCD; Ferranti effect | 3D: voltage along the line in time |
| `13` | SIL & compensation | surge impedance; loadability; series and shunt compensation | 2D: voltage profile |
| `03` | Power-factor correction | capacitor size; most economic power factor | 2D: phasor and cost |

### B · Steady-state operation

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Load flow | bus admittance matrix; Gauss–Seidel; Newton–Raphson Jacobian | 3D: network map with voltages as heights |
| `09` | PV curve | nose point; Jacobian singular at collapse | 3D: P–Q–V surface |
| `10` | Economic dispatch | equal incremental cost from Lagrange multipliers; loss penalty factors | 3D: cost surface with constraint |
| `11` | Load–frequency control | droop; area control error; steady-state deviation | 2D: two-area response |

### C · Faults and stability

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `05` | Short-circuit faults | subtransient, transient and steady current; bus impedance matrix | 2D: fault current with DC offset |
| `07` | Symmetrical components | invertible transform; sequence networks decouple | 3D: three sequence sets that sum to the phasors |
| `08` | Unsymmetrical faults | network connections for LG, LL and LLG | 2D: fault explorer |
| `02` | Transient stability | swing equation; equal-area criterion, with proof; critical clearing angle | 3D: rolling-ball energy picture |
| new | Renewable integration and HVDC | converter equations; inertia and frequency drop | 2D: frequency after a loss of generation |

## Files to change or create
- `power-systems/src/`: `lessons.ts`, `content/`, `labs/`, `lib/`
- The catalogue entry, `README.md`, `COURSES.md`
- `tests/power-systems/`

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
- [ ] All 15 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 7 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
