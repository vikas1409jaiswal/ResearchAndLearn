# 31 · Control Systems

Branch: `feature/course-control-systems`

## Overview
The course has 19 pages besides the overview and quiz, with 37 short derivations and no 3D labs. This spec brings every lesson to the standard, adds 2 missing topics and gives 12 of the 21 pages a 3D lab.

Reference: Ogata, Modern Control Engineering.

## Depends on
- To build: specs 01 to 07.
- For the student (listed in the catalogue, not needed to build): [Signals & Systems](36-signals-and-systems.md), [Engineering Mathematics I: Calculus, Linear Algebra & Differential Equations](11-engineering-mathematics-1.md).

## Requirements
1. The lessons are exactly those below, in this order and in these groups.
2. Every lesson meets [LESSON-STANDARD.md](LESSON-STANDARD.md) and is marked `standard: 1`. Rows that say "no derivation" are exempt.
3. "Derive or prove" is the minimum. Items marked "stated" or "outlined" need the idea and a citation, not a full proof.
4. The lab column gives the type and subject. An existing 2D lab stays beside its new 3D view when it still teaches something; otherwise it is replaced.
5. The quiz grows to at least three questions per lesson, and the overview page gives the road map and the key results.
6. Page ids do not change. New pages take the next free id.

## Lessons

### A · Modelling

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `14` | Modelling mechanical & motor systems | transfer functions; force–voltage analogy | 3D: motor with a load |
| `13` | Block diagrams & Mason | reduction rules; Mason's gain formula, with proof by Cramer's rule | 2D: diagram reducer |
| `15` | Linearisation | Taylor expansion; Lyapunov's indirect method | 3D: pendulum and its linear model |

### B · Time response

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `01` | Second-order response | overshoot, peak and settling time | 2D: step response |
| `08` | Pole–zero explorer | dominant poles; undershoot from a right-half-plane zero | 3D: \|G(s)\| surface over the s-plane |
| `10` | Steady-state error | system type; error constants; internal model principle | 2D: tracking error |
| `03` | Routh stability | Routh–Hurwitz criterion, with proof | 2D: array calculator |

### C · Frequency and root-locus design

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `04` | Root locus | angle and magnitude conditions; asymptote and breakaway rules, with proof | 3D: locus on the gain surface |
| `05` | Bode & Nyquist | Nyquist criterion from the argument principle; margins; delay | 3D: Nyquist curve with frequency as height |
| `11` | Sensitivity S & T | S + T = 1; Bode sensitivity integral | 2D: waterbed effect |
| `09` | Lead & lag compensators | maximum lead angle; design procedure | 2D: Bode design |
| `02` | PID control | role of each term; anti-windup | 3D: ball-and-beam rig |
| `16` | Ziegler–Nichols tuning | both rules and where they fail | 2D: tuning lab |

### D · State space

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `06` | State space | matrix exponential; Cayley–Hamilton; pole placement | 3D: three-state trajectory |
| `17` | Controllability & observability | rank tests, with proof; Kalman decomposition | 3D: reachable set |
| `18` | Observers & separation | separation principle, with proof; reduced-order observer | 2D: estimate convergence |
| `19` | LQR | Riccati equation from dynamic programming; guaranteed margins | 3D: inverted pendulum on a cart |
| `20` | Lyapunov stability | direct method; LaSalle's theorem | 3D: trajectory descending a Lyapunov bowl |

### E · Digital and robust control

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `12` | Digital control | zero-order hold; stability in the unit disc; Jury test | 2D: sample-rate lab |
| new | Kalman filter | optimal gain; duality with LQR | 3D: covariance ellipsoid shrinking |
| new | Nonlinear control | describing function; feedback linearisation; sliding mode | 3D: phase portrait with limit cycle |

## Files to change or create
- `control-systems/src/`: `lessons.ts`, `content/`, `labs/`, `lib/`
- The catalogue entry, `README.md`, `COURSES.md`
- `tests/control-systems/`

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
- [ ] All 21 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 12 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
