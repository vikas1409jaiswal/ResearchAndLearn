# 13 · Engineering Mechanics

Branch: `feature/course-engineering-mechanics`

## Overview
The course has 14 pages besides the overview and quiz, with 18 short derivations and no 3D labs. This spec brings every lesson to the standard, adds 6 missing topics and gives 16 of the 20 pages a 3D lab.

Reference: Meriam & Kraige, Engineering Mechanics: Statics; Dynamics.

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

### A · Statics

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `07` | Resultant of forces | Varignon's theorem; any force system reduces to a wrench | 3D: force system in space with its resultant, couple and wrench axis |
| `01` | Equilibrium of a particle | Lami's theorem from the sine rule; three-force body theorem | 3D: weight held by three cables, tensions from the 3×3 system |
| new | Rigid-body equilibrium in space | six scalar equations; when supports are statically determinate | 3D: plate on ball joint, hinge and cable with live reactions |
| `06` | Truss analysis | method of joints and of sections; m + r = 2j as a necessary, not sufficient, condition | 3D: space truss coloured by tension and compression |
| `04` | Beams | dV/dx = −w and dM/dx = V from an element | 2D: load, shear and moment diagrams |
| `02` | Friction | friction cone; tip or slip condition; wedge and screw self-locking | 3D: block on an incline with its friction cone |
| `09` | Belt friction | T₁/T₂ = e^(μβ) from a belt element; V-belt form | 3D: rope wrapped round a drum, tension shown along it |
| `08` | Centroid & inertia | Pappus–Guldinus theorems; parallel-axis theorem; principal axes as an eigenproblem | 3D: composite solid with centroid and inertia ellipsoid |
| `10` | Virtual work | principle of virtual work; stability from the second derivative of potential energy | 2D: scissor lift with energy curve |

### B · Particle dynamics

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `03` | Projectile motion | range and envelope parabola; motion with quadratic drag, solved numerically | 3D: trajectories with wind and drag |
| `11` | Curvilinear motion | normal–tangential, polar and spherical acceleration from rotating unit vectors | 3D: space curve with moving Frenet triad |
| new | Work, energy and conservative forces | work–energy theorem; F = −∇V if and only if work is path independent | 3D: bead on a potential surface |
| `12` | Impact & restitution | impulse–momentum; energy loss in terms of e | 3D: oblique impact of two spheres |
| new | Central-force motion | Kepler's three laws from Newton's law of gravitation | 3D: orbit with swept equal areas |

### C · Rigid-body dynamics

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `13` | Slider–crank | relative velocity and acceleration; instantaneous centre | 2D: mechanism with velocity polygon |
| new | Rotating frames and Coriolis | five-term acceleration equation from the transport theorem | 3D: Foucault pendulum and particle on a turntable |
| `14` | Rolling vs sliding | rolling condition; friction needed for rolling; race of rolling shapes | 3D: sphere, cylinder and hoop on an incline |
| new | Three-dimensional rotation | Euler's equations; intermediate-axis (tennis racket) instability | 3D: free rotation of a box with its angular momentum vector |
| `15` | Vibration | free and forced response of one degree of freedom | 2D: response and resonance curve |
| new | Lagrange's equations | from D'Alembert's principle; ignorable coordinates and conserved momenta | 3D: double and spherical pendulum |

## Files to change or create
- `engineering-mechanics/src/`: `lessons.ts`, `content/`, `labs/`, `lib/`
- The catalogue entry, `README.md`, `COURSES.md`
- `tests/engineering-mechanics/`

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
- [ ] All 20 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 16 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
