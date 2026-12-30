# 14 · Strength of Materials

Branch: `feature/course-strength-of-materials`

## Overview
The course has 12 pages besides the overview and quiz, with 19 short derivations and no 3D labs. This spec brings every lesson to the standard, adds 4 missing topics and gives 13 of the 16 pages a 3D lab.

Reference: Beer & Johnston, Mechanics of Materials.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Engineering Mechanics](13-engineering-mechanics.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. An existing 2D lab stays beside its new 3D view when it still teaches something; otherwise it is replaced.
5. The quiz grows to at least three questions per lesson, and the overview page gives the road map and the key results.
6. Page ids do not change. New pages take the next free id.

## Lessons

### A · Stress and strain

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `06` | Tensile test | true and engineering stress; necking at dσ/dε = σ (Considère) | 3D: necking specimen beside its stress–strain curve |
| new | Stress at a point in space | Cauchy's relation t = σn; symmetry of the stress tensor; principal stresses as eigenvalues | 3D: stress cube cut by a rotating plane |
| `01` | Mohr's circle | circle from the transformation equations; three-circle form | 3D: rotating element linked to its Mohr circles |
| new | Generalised Hooke's law | G = E/2(1+ν) and K = E/3(1−2ν); bounds on ν from positive strain energy | 3D: cube deformed by three stresses |
| `07` | Indeterminate bars | compatibility method; thermal stress | 2D: bar between walls |

### B · Torsion and bending

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `08` | Torsion of shafts | τ = Tr/J and its assumptions; thin closed tubes (Bredt–Batho) | 3D: twisting shaft with a deforming grid |
| `09` | Bending stress & sections | flexure formula from plane sections; unsymmetric bending | 3D: beam with its stress block and neutral axis |
| `10` | Shear in beams | τ = VQ/It; shear flow; shear centre of a channel | 3D: channel section, load moved through the shear centre |
| `02` | Beam bending | EI y″ = M; superposition; Macaulay's method | 3D: deflected beam with adjustable supports |
| new | Curved beams | Winkler–Bach stress and the neutral-axis shift | 3D: crane hook section |

### C · Failure and energy

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `11` | Combined loading | superposition; kern of a section | 3D: bracket under axial load, bending and torsion |
| `05` | Pressure vessels | thin-wall formulas; Lamé's equations for thick cylinders | 3D: cut-away cylinder with radial and hoop stress |
| `13` | Stress concentration | Kirsch solution for a hole in a plate, including the factor of 3 | 2D: stress field round a hole |
| `12` | Energy methods & impact | Castigliano's theorems; Maxwell–Betti reciprocity; impact factor | 2D: frame deflection and falling weight |
| `03` | Column buckling | Euler load as an eigenvalue for four end conditions; secant formula | 3D: buckled mode shapes |
| new | Plastic bending | shape factor; plastic hinge; upper and lower bound theorems | 3D: spreading plastic zone in a beam |

## Files to change or create
- `strength-of-materials/src/`: `lessons.ts`, `content/`, `labs/`, `lib/`
- The catalogue entry, `README.md`, `COURSES.md`
- `tests/strength-of-materials/`

## New dependencies
None.

## Rules
- Build and commit one group at a time; typecheck and tests pass at each commit.
- Equations go in `src/lib/` with tests whose expected values are worked by hand.
- A part that a second course needs moves to `shared/`; no course imports another.
- Original text and figures only; books are cited by chapter.

## Out of scope
- Topics not in the tables. Suggestions go in the pull request as a possible later spec.
- Randomised numeric problems, the course test and the revision pages of spec 09, beyond what the course already has.

## Definition of done
- [ ] All 16 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 13 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
