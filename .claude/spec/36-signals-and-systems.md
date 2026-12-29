# 36 · Signals & Systems

Branch: `feature/course-signals-and-systems`

## Overview
The course has 12 pages besides the overview and quiz, with 19 short derivations and no 3D labs. This spec brings every lesson to the standard, adds 2 missing topics and gives 7 of the 14 pages a 3D lab.

Reference: Oppenheim & Willsky, Signals and Systems.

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

### A · Signals and LTI systems

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `06` | Time-variable transforms | order of shift and scale; energy and power | 2D: transform lab |
| `02` | Convolution | convolution from linearity and time invariance; BIBO stability | 3D: overlap area as a sliding solid |
| `12` | Difference equations | homogeneous and particular solution; recursion | 2D: recursive filter |

### B · Fourier analysis

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `01` | Fourier series | orthogonality; least-squares property; Gibbs overshoot 8.95 % | 3D: rotating phasors that sum to a waveform |
| `07` | Fourier transform pairs | properties; Parseval; uncertainty product | 2D: pair explorer |
| `08` | Frequency response | complex exponentials as eigenfunctions; group delay | 3D: complex response as a space curve |
| `13` | Ideal filters & windows | why an ideal filter is non-causal; Paley–Wiener condition | 2D: window comparison |
| `09` | Amplitude modulation | frequency-shift theorem | 2D: spectrum |
| `03` | Sampling & aliasing | sampling theorem, with proof; sinc reconstruction | 3D: helix sampled by a strobe |
| `05` | DFT & windowing | DFT as sampled DTFT; circular convolution; leakage | 2D: window lab |

### C · Transform analysis

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `10` | Laplace & the s-plane | region of convergence; initial- and final-value theorems | 3D: \|H(s)\| surface cut along jω |
| `11` | Z-transform & unit circle | region of convergence; stability | 3D: \|H(z)\| surface over the unit circle |
| new | State-space description | solution by matrix exponential; similarity transforms | 3D: state trajectory |
| new | Random signals | autocorrelation; Wiener–Khinchin theorem; matched filter | 2D: noise through a filter |

## Files to change or create
- `signals-and-systems/src/`: `lessons.ts`, `content/`, `labs/`, `lib/`
- The catalogue entry, `README.md`, `COURSES.md`
- `tests/signals-and-systems/`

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
- [ ] All 14 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 7 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
