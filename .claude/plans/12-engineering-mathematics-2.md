# Plan 12 · Engineering Mathematics II

Spec: `../spec/12-engineering-mathematics-2.md`. One commit per group.

## Page ids
| Id | Lesson | Lab | Lib |
|---|---|---|---|
| 01 | Analytic functions | 3D: \|f(z)\| coloured by phase | `complex.ts` |
| 02 | Contour integration | 3D: circle round poles, integral against residues | `complex.ts` |
| 03 | Conformal mapping | 3D: circle and its image on the Riemann sphere | `complex.ts` |
| 04 | Probability and Bayes' theorem | 2D: areas of the four outcomes | `probability.ts` |
| 05 | Random variables | 3D: bivariate normal density with a slice | `probability.ts` |
| 06 | Limit theorems | 3D: Galton board | `probability.ts` |
| 07 | Estimation and testing | 2D: confidence intervals of repeated samples | `statistics.ts` |
| 08 | Regression and random processes | 3D: walk of a three-state Markov chain | `statistics.ts`, `markov.ts` |
| 09 | Roots of equations | 3D: Newton basins | `roots.ts` |
| 10 | Interpolation and quadrature | 2D: Runge's phenomenon | `interpolation.ts` |
| 11 | Numerical linear algebra | 3D: Jacobi and Gauss–Seidel iterates | `iterative.ts` |
| 12 | Numerical differential equations | 3D: \|R(z)\| surface over the plane | `integrators.ts` |
| 13 | Finite differences for PDEs | 3D: solution over space and time, stable or not | `pde.ts` |
| 14 | Concept quiz (three or more questions per lesson) | | |

## Steps
1. `npm run new -- engineering-mathematics-2`, `npm install`; `lessons.ts`, home page. Check: course builds.
2. Group A (01–03): lib and tests, lessons, labs, quiz questions. Check: `npm run lessons`, `npm test`, typecheck. Commit.
3. Group B (04–08): the same. Commit.
4. Group C (09–13), quiz page, `COURSES.md`, `README.md`. Commit.
5. test-writer, then the browser test and a look at the pages at 1200 px and 400 px.
6. Reviews, fixes, pull request.

## How each page is checked
- The lesson checker passes; each worked example and practice answer is computed again in a test where it is a number.
- Lab functions have hand-worked expected values and one limiting case.
- Simulations use a seeded generator, so a test and the page give the same run every time.

## Main risk
A wrong step or number in thirteen lessons of mathematics. Numbers are recomputed by tests; the quality review reads
every derivation a second time.
