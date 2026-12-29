# 20 · Manufacturing Processes

Branch: `feature/course-manufacturing-processes`

## Overview
The course has 11 pages besides the overview and quiz, with 12 short derivations and no 3D labs. This spec brings every lesson to the standard, adds 7 missing topics and gives 16 of the 18 pages a 3D lab.

Reference: Groover, Fundamentals of Modern Manufacturing.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Strength of Materials](14-strength-of-materials.md), [Heat Transfer](17-heat-transfer.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. An existing 2D lab stays beside its new 3D view when it still teaches something; otherwise it is replaced.
5. The quiz grows to at least three questions per lesson, and the overview page gives the road map and the key results.
6. Page ids do not change. New pages take the next free id.

## Lessons

### A · Casting and moulding

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `03` | Solidification | Chvorinov's rule from one-dimensional conduction; riser design | 3D: casting with a moving solid front |
| new | Gating and pouring | sprue taper from continuity and Bernoulli; fill time | 3D: mould with metal flow |
| `10` | Injection moulding | cooling time from the slab solution; clamp force | 3D: mould cavity filling |

### B · Metal forming

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `08` | Forging | friction hill by the slab method | 3D: upset billet with its pressure hill |
| `06` | Flat rolling | maximum draft μ²R; von Kármán's equation; neutral point | 3D: roll gap with pressure |
| `07` | Wire drawing | Sachs' equation; largest reduction per pass | 3D: wire through a die |
| new | Extrusion | ideal work and slab analysis; redundant work | 3D: direct and indirect extrusion |
| `05` | Deep drawing | punch force; limiting draw ratio; anisotropy | 3D: cup drawn from a blank |
| new | Bending and springback | bend allowance; springback equation | 3D: sheet bending |

### C · Machining

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `01` | Metal cutting | Merchant's circle; minimum-energy shear angle | 3D: chip formation with forces |
| `02` | Tool life & economics | Taylor's equation; speeds for minimum cost and maximum rate | 2D: cost against speed |
| `11` | Milling | chip thickness; removal rate; power | 3D: milling cutter path |
| new | Grinding and finishing | undeformed chip thickness; specific energy; theoretical roughness | 3D: grain and surface profile |
| new | Unconventional machining | EDM, ECM (Faraday's law) and ultrasonic removal rates | 3D: EDM gap with sparks |

### D · Joining, additive and quality

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `09` | Weld heat input | Rosenthal's moving-source solution; cooling rate | 3D: temperature field of a moving arc |
| new | Additive manufacturing | build time; stair-step error; melt-pool energy density | 3D: layer-by-layer slicer |
| `12` | Process capability | Cp and Cpk; control-chart limits | 2D: drifting process |
| new | Tolerances and metrology | fits; worst-case and statistical stacks; sine bar | 3D: shaft and hole fit |

## Files to change or create
- `manufacturing-processes/src/`: `lessons.ts`, `content/`, `labs/`, `lib/`
- The catalogue entry, `README.md`, `COURSES.md`
- `tests/manufacturing-processes/`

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
- [ ] All 18 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 16 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
