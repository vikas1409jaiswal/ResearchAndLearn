# 16 · Fluid Mechanics

Branch: `feature/course-fluid-mechanics`

## Overview
The course has 22 pages besides the overview and quiz, with 40 short derivations and no 3D labs. This spec brings every lesson to the standard, adds 4 missing topics and gives 21 of the 26 pages a 3D lab.

Reference: White, Fluid Mechanics.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Engineering Mechanics](13-engineering-mechanics.md), [Engineering Mathematics I: Calculus, Linear Algebra & Differential Equations](11-engineering-mathematics-1.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. An existing 2D lab stays beside its new 3D view when it still teaches something; otherwise it is replaced.
5. The quiz grows to at least three questions per lesson, and the overview page gives the road map and the key results.
6. Page ids do not change. New pages take the next free id.

## Lessons

### A · Fluids at rest

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `01` | Properties & viscosity | Newton's law of viscosity; Couette profile | 3D: sheared fluid between plates |
| `22` | Surface tension & capillarity | Young–Laplace equation; capillary rise | 3D: meniscus in a tube |
| `02` | Fluid statics | Pascal's law; centre of pressure | 3D: gate with its pressure prism |
| `23` | Curved-surface forces | horizontal and vertical components | 3D: radial gate |
| `03` | Buoyancy & stability | Archimedes from Gauss's theorem; metacentric height GM = I/V − BG | 3D: rolling hull with its metacentre |
| new | Rigid-body motion of fluids | free surface under acceleration; paraboloid under rotation | 3D: spinning bucket |

### B · Equations of motion

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `04` | Kinematics & potential flow | material derivative; strain rate and vorticity; circulation | 3D: fluid element that translates, spins and deforms |
| new | Reynolds transport theorem | full proof; continuity in integral and differential form | 3D: system and control volume overlapping in time |
| `05` | Bernoulli & energy | from Euler's equation along a streamline; conditions of use | 3D: Venturi meter with streamlines |
| `06` | Momentum equation | force on vanes; Pelton wheel optimum speed | 3D: Pelton bucket and jet |
| new | Navier–Stokes equations | from Cauchy's momentum equation and the Newtonian stress tensor | 3D: stresses on a fluid element |
| `15` | Exact Navier–Stokes solutions | Couette–Poiseuille; Hagen–Poiseuille; Stokes' first problem | 3D: pipe with its velocity paraboloid |
| `16` | Stream function & superposition | Cauchy–Riemann link; Rankine oval; doublet | 2D: streamline composer |
| `14` | Dimensional analysis & similarity | Buckingham pi theorem, with proof from matrix rank | 2D: model and prototype scaling |

### C · Viscous flow

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `07` | Pipe flow & losses | Darcy–Weisbach; log law; Colebrook equation (an empirical fit, stated) | 3D: laminar and turbulent profile in a pipe |
| `19` | Parallel pipes | Hardy Cross correction as Newton's method | 2D: pipe network solver |
| `09` | Boundary layer | Prandtl's equations by order of magnitude; Blasius; von Kármán integral | 3D: growing layer on a plate |
| new | Turbulence | Reynolds averaging; closure problem; mixing length | 3D: fluctuating velocity field and its mean |
| `10` | Drag on a sphere | Stokes drag 6πμaU; drag crisis | 3D: flow past a sphere |
| `11` | Airfoil lift | Kutta–Joukowski theorem; Joukowski map | 3D: wing with bound and trailing vortices |

### D · Compressible flow, channels and machines

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `12` | Compressible nozzle | area–Mach relation; normal-shock relations | 3D: nozzle with a moving shock |
| `20` | Oblique shocks | θ–β–M relation; Prandtl–Meyer expansion | 2D: wedge and shock polar |
| `21` | Uniform channel flow (Manning) | Chézy and Manning; best hydraulic section | 3D: channel of variable section |
| `13` | Open channel & hydraulic jump | specific energy; conjugate depths | 3D: jump in a flume |
| `17` | Turbomachinery: Euler head | Euler's turbine equation; velocity triangles | 3D: impeller with velocity triangles |
| `18` | Pump & system curves | affinity laws; NPSH | 2D: operating point |

## Files to change or create
- `fluid-mechanics/src/`: `lessons.ts`, `content/`, `labs/`, `lib/`
- The catalogue entry, `README.md`, `COURSES.md`
- `tests/fluid-mechanics/`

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
- [ ] All 26 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 21 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
