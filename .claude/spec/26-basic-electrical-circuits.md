# 26 · Basic Electrical Circuits

Branch: `feature/course-basic-electrical-circuits`

## Overview
The course has 19 pages besides the overview and quiz, with 31 short derivations and no 3D labs. This spec brings every lesson to the standard, adds 1 missing topic and gives 11 of the 20 pages a 3D lab.

Reference: Alexander & Sadiku, Fundamentals of Electric Circuits.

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

### A · Resistive circuits

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `01` | Ohm & Kirchhoff | KCL and KVL from charge conservation and a conservative field; limits of the lumped model | 3D: potential drawn as height round a circuit |
| `12` | Wheatstone bridge & Δ–Y | Δ–Y equations; balance condition | 2D: bridge with sensitivity |
| `02` | Nodal analysis | conductance matrix; independence of node equations | 3D: node voltages as heights |
| `10` | Mesh analysis | mesh matrix; supermesh; duality with nodal analysis | 2D: mesh solver |
| `11` | Superposition & source transformation | superposition from linearity; Tellegen's theorem and reciprocity | 2D: source by source |
| `03` | Thevenin & max power | existence of the equivalent; maximum-power condition, also for AC | 2D: load sweep |
| `07` | Op-amp circuits | ideal rules as a limit of large gain | 2D: amplifier with saturation |

### B · Transients

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `13` | Capacitors & inductors | stored energy; continuity of v and i | 3D: field inside a capacitor and a coil |
| `04` | RC & RL transients | first-order solution; energy lost in charging | 2D: time-constant lab |
| `05` | Second-order RLC | three damping cases; pole locations | 3D: \|H(s)\| surface over the s-plane |

### C · Sinusoidal steady state

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `06` | AC, phasors & resonance | phasor method from the forced response; Q and bandwidth | 3D: rotating phasors projected on time |
| `14` | AC power | P, Q and S; conservation of complex power | 3D: instantaneous power surface |
| `09` | Three-phase systems | constant total power; two-wattmeter method | 3D: three phasors in rotation |
| `15` | Coupled circuits & transformer | M ≤ √(L₁L₂) from stored energy | 3D: coupled coils with flux |

### D · Transform methods

| Page | Lesson | Derive or prove | Lab |
|---|---|---|---|
| `16` | Frequency response & filters | Bode asymptotes; filter forms | 2D: Bode builder |
| `17` | Laplace analysis | element models with initial conditions | 3D: poles and zeros as a surface |
| `18` | Fourier series | orthogonality; Parseval's theorem | 3D: harmonics stacked in time and frequency |
| `19` | Fourier transform | as a limit of the series | 2D: pulse and spectrum |
| `20` | Two-port networks | z, y, h and ABCD; reciprocity conditions | 2D: cascaded two-ports |
| new | Network topology | tree, cut-set and tie-set matrices; b − n + 1 independent loops | 3D: graph with tree and links |

## Files to change or create
- `basic-electrical-circuits/src/`: `lessons.ts`, `content/`, `labs/`, `lib/`
- The catalogue entry, `README.md`, `COURSES.md`
- `tests/basic-electrical-circuits/`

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
- [ ] All 20 pages are present in the order above, and the lesson checker passes for each that is not exempt
- [ ] Every item under "Derive or prove" is present, step by step, and was checked by a second reading
- [ ] 11 pages have a working 3D lab
- [ ] Lab functions are tested, including one limiting case each
- [ ] The browser test passes for this course: sliders at both ends, no console errors, no `NaN`
- [ ] Worked examples and practice answers were recomputed independently
- [ ] Typecheck, all tests and the build pass
