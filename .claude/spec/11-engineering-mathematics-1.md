# 11 · Engineering Mathematics I: Calculus, Linear Algebra & Differential Equations

Branch: `feature/course-engineering-mathematics-1`

## Overview
A new course for all four branches: 13 lessons in 3 groups, 12 of them with a 3D lab. It is needed by: Engineering Mathematics II: Complex Analysis, Probability & Numerical Methods, Engineering Mechanics, Thermodynamics, Fluid Mechanics, Materials Science, Basic Electrical Circuits, Electromagnetic Fields, Control Systems, Signals & Systems, Semiconductor Devices, Machine Learning, Computer Graphics.

Reference: Kreyszig, Advanced Engineering Mathematics; Strang, Introduction to Linear Algebra.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): none.

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. Controls and readouts are set in the plan.
5. The course ends with a concept quiz of at least three questions per lesson, and the overview page gives the road map and the key results.

## Lessons

### A · Calculus

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Limits, series and Taylor's theorem | mean-value theorem; Taylor remainder; convergence tests | 2D: Taylor polynomials |
| new | Multivariable calculus | gradient; Hessian test; Lagrange multipliers | 3D: surface with tangent plane and constraint |
| new | Multiple integrals | change of variables and the Jacobian | 3D: volume cells in curvilinear coordinates |
| new | Vector calculus | Green's, Stokes' and Gauss's theorems, with proof | 3D: flux and circulation over movable surfaces |

### B · Linear algebra

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Linear systems | elimination and LU; rank–nullity theorem | 3D: three planes meeting |
| new | Eigenvalues and diagonalisation | spectral theorem; Cayley–Hamilton theorem | 3D: linear map acting on a sphere |
| new | Singular value decomposition | existence proof; best low-rank approximation | 3D: sphere to ellipsoid |

### C · Differential equations

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | First- and second-order equations | existence and uniqueness (Picard); Wronskian | 3D: slope field and solution surface |
| new | Systems and phase plane | matrix exponential; classification of equilibria | 3D: phase portrait |
| new | Laplace transform | operational rules, with proof; convolution theorem | 3D: \|F(s)\| surface |
| new | Fourier series and transform | convergence; Parseval | 3D: epicycles |
| new | Partial differential equations | heat, wave and Laplace equations by separation; d'Alembert solution | 3D: vibrating membrane |
| new | Special functions | Bessel and Legendre by series; orthogonality | 3D: spherical harmonics |

## Files to change or create
- `engineering-mathematics-1/` made with `npm run new`: `src/lessons.ts`, `src/content/`, `src/labs/`, `src/lib/`
- The catalogue entry, `package.json` (workspace), `README.md`, `COURSES.md`
- `tests/engineering-mathematics-1/`

## New dependencies
None.

## Rules
- Build and commit one group at a time; typecheck and tests pass at each commit.
- Equations go in `src/lib/` with tests whose expected values are worked by hand.
- A part that a second course needs moves to `shared/`; no course imports another.
- Original text and figures only; books are cited by chapter.

## Out of scope
- Topics not in the tables. Suggestions go in the pull request as a possible later spec.
- Randomised numeric problems, the course test and the revision pages of spec 09. A later spec can add them.

## Definition of done
- [x] All 13 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [x] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [x] 12 pages have a working 3D lab
- [x] Lab functions are tested, including one limiting case each
- [x] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [x] Worked examples and practice answers were recomputed independently
- [x] Typecheck, all tests and the build pass
