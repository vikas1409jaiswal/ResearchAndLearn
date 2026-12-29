# 23 · Materials Science

Branch: `feature/course-materials-science`

## Overview
A new course for Mechanical Engineering: 12 lessons in 3 groups, 9 of them with a 3D lab.

Reference: Callister & Rethwisch, Materials Science and Engineering.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Engineering Mathematics I: Calculus, Linear Algebra & Differential Equations](11-engineering-mathematics-1.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. Controls and readouts are set in the plan.
5. The course ends with a concept quiz of at least three questions per lesson, and the overview page gives the road map and the key results.

## Lessons

### A · Structure

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Bonding and crystal lattices | equilibrium spacing from the bond potential; packing factors | 3D: SC, BCC, FCC and HCP cells |
| new | Planes, directions and diffraction | Miller indices; Bragg's law; structure-factor rules | 3D: planes cut through a cell |
| new | Point defects and diffusion | vacancy fraction from minimum free energy; Fick's second law and erf solution | 3D: atoms hopping by vacancies |
| new | Dislocations and slip | Schmid's law; Taylor and Hall–Petch relations; theoretical shear strength | 3D: edge and screw dislocation glide |

### B · Phases

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Phase diagrams | phase rule; lever rule, with proof; common-tangent construction | 3D: ternary diagram as a prism |
| new | Iron–carbon system | microstructure fractions on slow cooling | 2D: cooling path with microstructure |
| new | Phase transformations | critical nucleus; Avrami equation; TTT diagram | 3D: nucleating and growing grains |
| new | Heat treatment and strengthening | hardenability; precipitation; four strengthening mechanisms | 2D: cooling curve on a CCT diagram |

### C · Behaviour

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Creep and high-temperature failure | power-law creep; Larson–Miller parameter | 2D: creep curve and life |
| new | Polymers and viscoelasticity | Maxwell and Kelvin–Voigt models; time–temperature shift | 3D: chain conformations under load |
| new | Composites | Voigt and Reuss bounds, with proof; critical fibre length | 3D: fibre composite cell |
| new | Corrosion | Nernst equation; mixed-potential theory | 3D: galvanic cell |

## Files to change or create
- `materials-science/` made with `npm run new`: `src/lessons.ts`, `src/content/`, `src/labs/`, `src/lib/`
- The catalogue entry, `package.json` (workspace), `README.md`, `COURSES.md`
- `tests/materials-science/`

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
- [ ] 9 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
