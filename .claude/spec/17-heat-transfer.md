# 17 · Heat Transfer

Branch: `feature/course-heat-transfer`

## Overview
The course has 13 pages besides the overview and quiz, with 17 short derivations and no 3D labs. This spec brings every lesson to the standard, adds 4 missing topics and gives 15 of the 17 pages a 3D lab.

Reference: Incropera & DeWitt, Fundamentals of Heat and Mass Transfer.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Thermodynamics](15-thermodynamics.md), [Fluid Mechanics](16-fluid-mechanics.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. An existing 2D lab stays beside its new 3D view when it still teaches something; otherwise it is replaced.
5. The quiz grows to at least three questions per lesson, and the overview page gives the road map and the key results.
6. Page ids do not change. New pages take the next free id.

## Lessons

### A · Conduction

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Heat diffusion equation | from an energy balance and Fourier's law, in three coordinate systems; uniqueness of the solution | 3D: conducting block with heat-flux vectors |
| `01` | Composite wall | resistance network; contact resistance | 3D: layered wall coloured by temperature |
| `07` | Radial conduction | critical radius, with the second-derivative test | 3D: insulated pipe |
| `08` | Internal generation | plane wall and rod profiles | 3D: heated rod in cross-section |
| `02` | Fins | fin equation for four tip conditions; efficiency; optimum profile | 3D: fin array coloured by temperature |
| new | Two-dimensional conduction | separation of variables; shape factors; finite-difference nodes | 3D: temperature as a surface over a plate |
| `03` | Transient cooling | lumped model and why Bi < 0.1; one-term series solution | 3D: cooling sphere cut open |
| `13` | Semi-infinite solid | similarity solution to erf; Duhamel's theorem | 2D: penetration depth |

### B · Convection

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `09` | Boundary layer | thermal boundary-layer equation; Pohlhausen; Reynolds–Colburn analogy | 3D: velocity and thermal layers on a plate |
| `10` | Internal flow | Nu = 48/11 and 3.66 for laminar pipes; mean temperature | 3D: developing temperature in a tube |
| `11` | Natural convection | Boussinesq equations; Grashof number; integral solution | 3D: plume from a hot plate |
| `14` | Boiling curve | Zuber's critical heat flux from instability theory; Nusselt film condensation | 3D: bubbles at each boiling regime |

### C · Radiation

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Blackbody radiation | Wien's and Stefan–Boltzmann laws from Planck's law; Kirchhoff's law | 2D: spectrum against temperature |
| `12` | View factors | double-area integral; reciprocity; crossed strings | 3D: two movable surfaces with traced rays |
| `06` | Radiation & shields | radiosity network; n shields | 3D: enclosure with shields |

### D · Exchangers and mass transfer

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `04` | Heat exchangers | LMTD; ε–NTU for counter and parallel flow | 3D: shell-and-tube exchanger |
| new | Mass transfer | Fick's law; Stefan flow; heat–mass analogy | 3D: diffusing particles |

## Files to change or create
- `heat-transfer/src/`: `lessons.ts`, `content/`, `labs/`, `lib/`
- The catalogue entry, `README.md`, `COURSES.md`
- `tests/heat-transfer/`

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
- [ ] All 17 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 15 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
