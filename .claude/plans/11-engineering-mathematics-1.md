# Plan 11 · Engineering Mathematics I

Spec: `../spec/11-engineering-mathematics-1.md`. One commit per group.

## Page ids
| Id | Lesson | Lab | Lib |
|---|---|---|---|
| 01 | Limits, series and Taylor's theorem | 2D: Taylor polynomials and remainder bound | `series.ts` |
| 02 | Multivariable calculus | 3D: surface, tangent plane, gradient, constraint circle | `surfaces.ts` |
| 03 | Multiple integrals | 3D: cells of a region in cylindrical and spherical coordinates | `coordinates.ts` |
| 04 | Vector calculus | 3D: flux through a sphere and circulation round a disc | `vectorCalculus.ts` |
| 05 | Linear systems | 3D: three planes, elimination and rank | `linear.ts` |
| 06 | Eigenvalues and diagonalisation | 3D: unit sphere and its image under a matrix | `eigen.ts` |
| 07 | Singular value decomposition | 3D: sphere to ellipsoid, rank-k approximation | `svd.ts` |
| 08 | First- and second-order equations | 3D: slope field and the surface of solutions | `ode.ts` |
| 09 | Systems and phase plane | 3D: phase portrait | `phase.ts` |
| 10 | Laplace transform | 3D: surface of \|F(s)\| with poles | `laplace.ts` |
| 11 | Fourier series and transform | 3D: epicycles drawn along time | `fourier.ts` |
| 12 | Partial differential equations | 3D: vibrating membrane | `membrane.ts`, `bessel.ts` |
| 13 | Special functions | 3D: spherical harmonics | `special.ts` |
| 14 | Concept quiz (three or more questions per lesson) | | |

## Steps
1. `npm run new -- engineering-mathematics-1`, `npm install`; `lessons.ts`, home page. Check: course builds.
2. Group A (01–04): lib and tests, lessons, labs, quiz questions. Check: `npm run lessons`, `npm test`, typecheck. Commit.
3. Group B (05–07): the same. Commit.
4. Group C (08–13), quiz page, `COURSES.md`, `README.md`. Commit.
5. test-writer, then the browser test and a look at every page at 1200 px and 400 px.
6. Reviews, fixes, pull request.

## How each page is checked
- The lesson checker passes; each worked example and practice answer is computed again in a test.
- Lab functions have hand-worked expected values and one limiting case.

## Main risk
A wrong step or number in thirteen lessons of mathematics. Numbers are recomputed by tests; the quality review reads
every derivation a second time.
