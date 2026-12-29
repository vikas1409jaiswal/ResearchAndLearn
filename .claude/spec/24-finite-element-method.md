# 24 · Finite Element Method

Branch: `feature/course-finite-element-method`

## Overview
A new course for Mechanical Engineering: 12 lessons in 3 groups, 9 of them with a 3D lab.

Reference: Reddy, An Introduction to the Finite Element Method; Logan, A First Course in the Finite Element Method.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Strength of Materials](14-strength-of-materials.md), [Engineering Mathematics II: Complex Analysis, Probability & Numerical Methods](12-engineering-mathematics-2.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. Controls and readouts are set in the plan.
5. The course ends with a concept quiz of at least three questions per lesson, and the overview page gives the road map and the key results.

## Lessons

### A · Foundations

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Springs, bars and assembly | direct stiffness; K is singular until rigid motion is removed | 3D: spring network |
| new | Weak form | strong and weak forms are equivalent; minimum potential energy | 2D: trial functions against the exact solution |
| new | Galerkin's method | best approximation in the energy norm (Céa's lemma) | 2D: residual and error |
| new | Shape functions | partition of unity; completeness; Lagrange and Hermite families | 3D: shape functions as surfaces |

### B · Elements

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Truss and frame elements | rotation of stiffness to global axes | 3D: solve a user-built space frame |
| new | Beam elements | Hermite cubics; exact nodal values for constant EI | 3D: deflected beam mesh |
| new | Plane stress and strain | constant-strain triangle; B matrix | 3D: plate with a hole, mesh refinement |
| new | Isoparametric elements | Jacobian mapping; Gauss quadrature exactness, with proof | 3D: distorted element and its Jacobian |

### C · Analysis

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Heat conduction | conductance and capacitance matrices; θ-method stability | 3D: temperature on a meshed part |
| new | Vibration modes | consistent and lumped mass; Rayleigh quotient bound | 3D: animated plate modes |
| new | Convergence and error | order of convergence; patch test; shear locking | 2D: log–log error plot |
| new | Nonlinear problems | Newton–Raphson and its quadratic convergence; arc length | 3D: snap-through of an arch |

## Files to change or create
- `finite-element-method/` made with `npm run new`: `src/lessons.ts`, `src/content/`, `src/labs/`, `src/lib/`
- The catalogue entry, `package.json` (workspace), `README.md`, `COURSES.md`
- `tests/finite-element-method/`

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
