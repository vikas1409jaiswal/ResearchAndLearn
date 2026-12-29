# 54 · Computer Graphics

Branch: `feature/course-computer-graphics`

## Overview
A new course for Computer Science: 11 lessons in 3 groups, 10 of them with a 3D lab.

Reference: Hughes et al., Computer Graphics: Principles and Practice; Marschner & Shirley, Fundamentals of Computer Graphics.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Programming & Data Structures](43-programming-data-structures.md), [Engineering Mathematics I: Calculus, Linear Algebra & Differential Equations](11-engineering-mathematics-1.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. Controls and readouts are set in the plan.
5. The course ends with a concept quiz of at least three questions per lesson, and the overview page gives the road map and the key results.

## Lessons

### A · Geometry

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Raster algorithms | Bresenham's line and circle, with derivation; antialiasing | 2D: pixel grid |
| new | Transformations | homogeneous coordinates; normals use the inverse transpose, with proof | 3D: transform stack |
| new | Viewing and projection | perspective matrix; depth precision | 3D: movable camera frustum |
| new | Clipping and visibility | Cohen–Sutherland; Sutherland–Hodgman; z-buffer and BSP | 3D: clipped scene |
| new | Curves and surfaces | Bézier and de Casteljau; B-spline continuity; NURBS | 3D: editable surface patch |

### B · Appearance

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Lighting and shading | Lambert and Blinn–Phong; microfacet BRDF | 3D: material sphere |
| new | Texture and shadows | perspective-correct interpolation; shadow maps | 3D: shadow-map viewer |
| new | Ray tracing | ray–object intersection; bounding-volume hierarchies | 3D: ray and hierarchy viewer |
| new | Global illumination | rendering equation; Monte-Carlo estimator is unbiased; importance sampling | 3D: small path tracer |

### C · Motion

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Animation | keyframes; quaternion slerp; skinning | 3D: skinned limb |
| new | Physical simulation | explicit, semi-implicit and implicit stability | 3D: cloth |

## Files to change or create
- `computer-graphics/` made with `npm run new`: `src/lessons.ts`, `src/content/`, `src/labs/`, `src/lib/`
- The catalogue entry, `package.json` (workspace), `README.md`, `COURSES.md`
- `tests/computer-graphics/`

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
- [ ] All 11 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 10 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
