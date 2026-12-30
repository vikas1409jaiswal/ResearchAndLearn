# 12 · Engineering Mathematics II: Complex Analysis, Probability & Numerical Methods

Branch: `feature/course-engineering-mathematics-2`

## Overview
A new course for all four branches: 13 lessons in 3 groups, 10 of them with a 3D lab. It is needed by: Finite Element Method, Industrial Engineering & Operations Research, Communication Systems, Machine Learning, Artificial Intelligence.

Reference: Kreyszig, Advanced Engineering Mathematics; Ross, Introduction to Probability and Statistics for Engineers and Scientists.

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

### A · Complex analysis

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Analytic functions | Cauchy–Riemann equations; harmonic conjugates | 3D: \|f(z)\| coloured by phase |
| new | Contour integration | Cauchy's theorem and integral formula; residue theorem | 3D: contour round poles |
| new | Conformal mapping | angle preservation; bilinear maps | 3D: Riemann sphere |

### B · Probability and statistics

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Probability and Bayes' theorem | axioms; conditional probability | 2D: Bayes lab |
| new | Random variables | expectation, variance and transforms of variables | 3D: joint density surface |
| new | Limit theorems | Chebyshev; law of large numbers; central limit theorem by characteristic functions | 3D: Galton board |
| new | Estimation and testing | maximum likelihood; Cramér–Rao bound; t, χ² and F tests | 2D: confidence intervals |
| new | Regression and random processes | least squares; Markov chains; Poisson process | 3D: Markov chain walk |

### C · Numerical methods

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Roots of equations | convergence order of bisection, secant and Newton's methods | 3D: Newton basins in the complex plane |
| new | Interpolation and quadrature | interpolation error; Simpson and Gauss rules | 2D: Runge's phenomenon |
| new | Numerical linear algebra | condition number; Jacobi and Gauss–Seidel convergence | 3D: iterates approaching the solution |
| new | Numerical differential equations | Runge–Kutta order conditions; stability regions; stiffness | 3D: stability region surface |
| new | Finite differences for PDEs | von Neumann analysis; CFL condition | 3D: solution surface that blows up |

## Files to change or create
- `engineering-mathematics-2/` made with `npm run new`: `src/lessons.ts`, `src/content/`, `src/labs/`, `src/lib/`
- The catalogue entry, `package.json` (workspace), `README.md`, `COURSES.md`
- `tests/engineering-mathematics-2/`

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
- [x] 10 pages have a working 3D lab
- [x] Lab functions are tested, including one limiting case each
- [x] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [x] Worked examples and practice answers were recomputed independently
- [x] Typecheck, all tests and the build pass
