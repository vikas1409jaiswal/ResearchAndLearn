# 27 · Electromagnetic Fields

Branch: `feature/course-electromagnetics`

## Overview
The course has 13 pages besides the overview and quiz, with 14 short derivations and no 3D labs. This spec brings every lesson to the standard, adds 4 missing topics and gives 17 of the 17 pages a 3D lab.

Reference: Hayt & Buck, Engineering Electromagnetics.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Engineering Mathematics I: Calculus, Linear Algebra & Differential Equations](11-engineering-mathematics-1.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. An existing 2D lab stays beside its new 3D view when it still teaches something; otherwise it is replaced.
5. The quiz grows to at least three questions per lesson, and the overview page gives the road map and the key results.
6. Page ids do not change. New pages take the next free id.

## Lessons

### A · Electrostatics

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Vector fields | gradient, divergence and curl; divergence and Stokes theorems, with proof | 3D: field with a movable flux box and loop |
| `01` | Point charges | field, potential and dipole expansion | 3D: charges in space with field lines |
| `05` | Gauss’s law | from Coulomb's law; sphere, line and sheet | 3D: movable Gaussian surface |
| `06` | Layered dielectrics | polarisation; boundary conditions; energy density | 3D: capacitor with layers |
| `07` | Laplace’s equation | uniqueness theorem; mean-value property; method of images | 3D: potential surface relaxing on a grid |

### B · Magnetostatics and induction

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `08` | Biot–Savart | loop and solenoid; vector potential; Ampère's law | 3D: coils with field lines |
| new | Magnetic force and torque | Lorentz force; torque on a loop; cyclotron motion | 3D: charged particle in E and B |
| `09` | Magnetic circuit | reluctance; boundary conditions; energy and force | 3D: core with an air gap |
| `10` | Faraday’s law | transformer and motional emf | 3D: coil rotating in a field |
| new | Maxwell's equations | displacement current; continuity; Poynting's theorem | 3D: charging capacitor with E, B and S |

### C · Waves

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `11` | Plane waves | wave equation; intrinsic impedance; polarisation | 3D: E and H travelling, linear to circular |
| `03` | Skin effect | δ = √(2/ωμσ) for a good conductor | 3D: current density in a round wire |
| `12` | Reflection | Fresnel's equations; Brewster and critical angles | 3D: wave at an interface |

### D · Guided waves and radiation

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `02` | Transmission line | telegrapher's equations; VSWR; Smith chart | 3D: voltage wave on a line |
| `13` | Waveguide | TE and TM modes; cutoff; v_p v_g = c² | 3D: mode fields in a rectangular guide |
| `14` | Antennas | Hertzian dipole fields; radiation resistance; Friis | 3D: radiation pattern |
| new | Antenna arrays | array factor; steering; grating lobes | 3D: steered pattern of an N-element array |

## Files to change or create
- `electromagnetics/src/`: `lessons.ts`, `content/`, `labs/`, `lib/`
- The catalogue entry, `README.md`, `COURSES.md`
- `tests/electromagnetics/`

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
- [ ] 17 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
