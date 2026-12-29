# 52 · Machine Learning

Branch: `feature/course-machine-learning`

## Overview
A new course for Computer Science: 13 lessons in 4 groups, 12 of them with a 3D lab.

Reference: Bishop, Pattern Recognition and Machine Learning; Hastie, Tibshirani & Friedman, The Elements of Statistical Learning.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Engineering Mathematics I: Calculus, Linear Algebra & Differential Equations](11-engineering-mathematics-1.md), [Engineering Mathematics II: Complex Analysis, Probability & Numerical Methods](12-engineering-mathematics-2.md).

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
| new | Learning and generalisation | bias–variance decomposition; Hoeffding bound; VC dimension | 2D: fit against capacity |
| new | Linear regression | normal equations as projection; Gauss–Markov theorem; ridge as MAP | 3D: plane fit and projection |
| new | Classification | logistic regression is convex; naive Bayes; LDA | 3D: probability surface |
| new | Optimisation | gradient-descent rate for smooth convex functions; momentum; SGD | 3D: descent on loss surfaces |

### B · Models

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Support vector machines | margin; dual problem; kernels and Mercer's condition | 3D: data lifted by a kernel |
| new | Trees and ensembles | impurity; bagging variance; AdaBoost training bound | 3D: partitioned space |
| new | Clustering and mixtures | k-means convergence; EM never lowers the likelihood | 3D: Gaussian clouds |
| new | Dimensionality reduction | PCA by variance and by error; link to SVD | 3D: cloud with principal axes |

### C · Neural networks

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Backpropagation | derivation in matrix form; vanishing gradients | 3D: network with live activations |
| new | Convolutional networks | translation equivariance; receptive field | 3D: feature-map volumes |
| new | Attention and transformers | scaled dot-product, why √d; complexity | 3D: attention map |
| new | Generative models | VAE bound; GAN optimum; diffusion objective | 3D: samples moving from noise |

### D · Decision making

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| new | Reinforcement learning | Bellman operator is a contraction; Q-learning; policy-gradient theorem | 3D: grid world with a value surface |

## Files to change or create
- `machine-learning/` made with `npm run new`: `src/lessons.ts`, `src/content/`, `src/labs/`, `src/lib/`
- The catalogue entry, `package.json` (workspace), `README.md`, `COURSES.md`
- `tests/machine-learning/`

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
- [ ] All 13 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 12 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
