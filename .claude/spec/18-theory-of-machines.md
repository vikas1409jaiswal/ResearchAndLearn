# 18 · Theory of Machines

Branch: `feature/course-theory-of-machines`

## Overview
The course has 13 pages besides the overview and quiz, with 16 short derivations and no 3D labs. This spec brings every lesson to the standard, adds 4 missing topics and gives 13 of the 17 pages a 3D lab.

Reference: Uicker, Pennock & Shigley, Theory of Machines and Mechanisms.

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

### A · Kinematics

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Links, pairs and mobility | Kutzbach–Gruebler criterion and its exceptions | 3D: gallery of joints and their freedoms |
| `02` | Four-bar linkage | Grashof's theorem, with proof; Freudenstein's equation; coupler curves | 3D: linkage and its coupler curve |
| `01` | Slider-crank | exact and approximate piston motion | 3D: engine crank train |
| `08` | Four-bar velocity | instant centres; Kennedy's theorem, with proof | 2D: velocity ratio and instant centres |
| new | Acceleration and synthesis | acceleration polygon with Coriolis term; three-position synthesis | 2D: synthesis by precision points |

### B · Cams and gears

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `06` | Cam and follower | profile as an envelope; pressure angle | 3D: rotating cam and follower |
| `09` | Cam motion programs | cycloidal, harmonic and polynomial rise; jerk | 2D: s, v, a, j diagrams |
| `07` | Involute gears | fundamental law of gearing; contact ratio; undercut limit | 3D: meshing pair with its line of action |
| `03` | Epicyclic gear trains | Willis equation; torque balance | 3D: planetary set with a selectable fixed member |

### C · Dynamics of machines

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `10` | Flywheel | energy fluctuation and required inertia | 3D: flywheel and turning-moment diagram |
| `11` | Balancing | two-plane balancing; primary and secondary forces of inline engines | 3D: rotor with correction masses |
| `12` | Governors | Watt, Porter and Hartnell; sensitivity and isochronism | 3D: spinning governor |
| `13` | Gyroscopic couple | C = Iωω_p from angular momentum | 3D: precessing rotor with vectors |

### D · Vibration

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `04` | Single-DOF vibration | damped response; logarithmic decrement | 3D: mass, spring and damper |
| `14` | Vibration isolation | transmissibility; crossover at r = √2 | 2D: transmissibility curve |
| new | Two-DOF systems and absorbers | mode orthogonality, with proof; tuned absorber | 3D: coupled masses and mode shapes |
| new | Whirling of shafts | critical speed; self-centring above it; Rayleigh and Dunkerley bounds | 3D: whirling rotor |

## Files to change or create
- `theory-of-machines/src/`: `lessons.ts`, `content/`, `labs/`, `lib/`
- The catalogue entry, `README.md`, `COURSES.md`
- `tests/theory-of-machines/`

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
- [ ] 13 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
